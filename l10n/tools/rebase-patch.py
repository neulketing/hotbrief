#!/usr/bin/env python3
# Rebuilds an l10n patch (l10n/patches/<name>.patch) on a newer upstream when git apply --3way leaves conflicts.
#   python3 l10n/tools/rebase-patch.py <name> <old-base-tree> [--extra l10n/tools/rebase-extra-<lang>.json] [--report out.json]
# Run it from the repo root of a fresh checkout of the new upstream (overlay or not; it touches only apps/ packages/
# tests/). <old-base-tree> is a checkout of the upstream the patch was made on (git worktree add --detach /tmp/old <rev>).
# 1. Learns what the patch translated: each Chinese run (string content, JSX text, template part) of the old upstream
#    and what the patched file has in its place, aligned character by character between the unchanged delimiters.
# 2. Applies the patch with git apply --3way (diff3 markers) and resolves every conflict by taking the new upstream
#    side and putting the learned translations in it; inside t("中文", "English") / L(…) a Chinese run with no learned
#    translation takes the extra dictionary, else (en-US) the English beside it.
# 3. Reports what it could not translate and the conflicts whose old side changed more than words (to read by hand).
# The resolved files stay in the working tree; git add, then git diff --cached is the new patch.
import collections
import difflib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HAN = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]")
COMMENT = re.compile(r"^\s*(//|/?\*)")
BEFORE_FIRST_ARG = re.compile(r"\b[tL]\(\s*$")
ROOTS = ["apps/web/app", "apps/api/src", "apps/worker/src", "packages/backend/src", "packages/contracts/src"]
BEFORE_ZH = re.compile(r"\bzh\(\s*$")


def literals(line: str):
    """(start, end, quote) of each string literal on the line (content = line[start:end]); ok=False when one runs on."""
    out, i, n = [], 0, len(line)
    while i < n:
        c = line[i]
        if c == "/" and line[i + 1 : i + 2] == "/":
            break
        if c in "\"'`":
            j, depth = i + 1, 0
            while j < n:
                d = line[j]
                if d == "\\":
                    j += 2
                    continue
                if c == "`" and d == "$" and line[j + 1 : j + 2] == "{":
                    depth, j = depth + 1, j + 2
                    continue
                if c == "`" and depth and d == "}":
                    depth, j = depth - 1, j + 1
                    continue
                if d == c and not depth:
                    break
                j += 1
            if j >= n:
                return out, False
            out.append((i + 1, j, c))
            i = j + 1
            continue
        i += 1
    return out, True


def text_runs(line: str, lits):
    """(start, end) of the Han runs outside string literals (JSX text), split at < > { }."""
    masked = list(line)
    for s, e, _ in lits:
        for k in range(s - 1, min(e + 1, len(line))):
            masked[k] = "\0"
    out, start = [], 0
    for i, ch in enumerate(masked + ["\n"]):
        if ch in "<>{}\0\n":
            if i > start and HAN.search(line[start:i]):
                out.append((start, i))
            start = i + 1
    return out


def pair_lines(b, t):
    if len(b) == len(t):
        return list(zip(b, t))
    pairs, used = [], set()
    for bl in b:
        if not HAN.search(bl):
            continue
        best_k, score = None, 0.3
        for k, tl in enumerate(t):
            if k in used:
                continue
            r = difflib.SequenceMatcher(None, bl, tl, autojunk=False).ratio()
            if r > score:
                best_k, score = k, r
        if best_k is not None:
            used.add(best_k)
            pairs.append((bl, t[best_k]))
    return pairs


def learn_line(b: str, t: str, table):
    if not HAN.search(b) or COMMENT.match(b):
        return
    table[("line", b.strip())][t.strip()] += 1
    lb, okb = literals(b)
    lt, okt = literals(t)
    sm = difflib.SequenceMatcher(None, b, t, autojunk=False)
    pos = {}
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                pos[i1 + k] = j1 + k
    ordinal = okb and okt and len(lb) == len(lt) and all(
        HAN.search(b[s:e]) or b[s:e] == t[lt[k][0] : lt[k][1]] for k, (s, e, _) in enumerate(lb))
    by_start = {s - 1: (s, e, q) for s, e, q in lt}
    for k, (s, e, q) in enumerate(lb):
        if not HAN.search(b[s:e]):
            continue
        hit = lt[k] if ordinal else by_start.get(pos.get(s - 1, -9))
        if hit and not ordinal and pos.get(e) != hit[1]:
            hit = None
        if hit:
            table[("lit", b[s:e])][(t[hit[0] : hit[1]], hit[2])] += 1
    for s, e in text_runs(b, lb):
        tl = pos.get(s - 1) if s > 0 else -1
        tr = pos.get(e) if e < len(b) else len(t)
        if tl is None or tr is None or tr <= tl:
            continue
        raw_b, raw_t = b[s:e], t[tl + 1 : tr]
        if any(c in "<>{}\"'`" for c in raw_t):
            continue
        table[("run", raw_b.strip())][(raw_b, raw_t)] += 1


def learn(pairs_iter):
    table = collections.defaultdict(collections.Counter)
    for b_lines, t_lines in pairs_iter:
        sm = difflib.SequenceMatcher(None, b_lines, t_lines, autojunk=False)
        for tag, i1, i2, j1, j2 in sm.get_opcodes():
            if tag == "replace":
                for bl, tl in pair_lines(b_lines[i1:i2], t_lines[j1:j2]):
                    learn_line(bl, tl, table)
    return table


def best(table, strict=False):
    out = {}
    for k, c in table.items():
        (v, n), total = c.most_common(1)[0], sum(c.values())
        if not strict or n * 3 >= total * 2:
            out[k] = v
    return out


CALL = re.compile(r"(?<![\w.$])[tL]\(")


def call_args(line: str, open_at: int):
    """Spans of the arguments of the call whose "(" is at open_at, or None when it does not close on the line."""
    args, depth, i, start, n = [], 0, open_at + 1, open_at + 1, len(line)
    while i < n:
        c = line[i]
        if line.startswith("<>", i) and not line[start:i].strip():
            # A JSX fragment argument: its text is not JavaScript (apostrophes, commas); skip to the matching </>.
            k, nest = i + 2, 1
            while k < n and nest:
                if line.startswith("</>", k):
                    nest, k = nest - 1, k + 3
                elif line.startswith("<>", k):
                    nest, k = nest + 1, k + 2
                else:
                    k += 1
            if nest:
                return None
            i = k
            continue
        if c in "\"'`":
            j, d2 = i + 1, 0
            while j < n:
                if line[j] == "\\":
                    j += 2
                    continue
                if c == "`" and line[j] == "$" and line[j + 1 : j + 2] == "{":
                    d2, j = d2 + 1, j + 2
                    continue
                if c == "`" and d2 and line[j] == "}":
                    d2, j = d2 - 1, j + 1
                    continue
                if line[j] == c and not d2:
                    break
                j += 1
            i = j + 1
            continue
        if c in "([{":
            depth += 1
        elif c in ")]}":
            if depth == 0:
                args.append((start, i))
                return args
            depth -= 1
        elif c == "," and depth == 0:
            args.append((start, i))
            start = i + 1
        i += 1
    return None


def english_first(line: str) -> str:
    """en-US: t(中文, English) / L(中文, English) → the English in both places, innermost calls first."""
    for _ in range(8):
        changed = False
        for m in reversed(list(CALL.finditer(line))):
            args = call_args(line, m.end() - 1)
            if not args or len(args) < 2:
                continue
            (a1, a2), (b1, b2) = args[0], args[1]
            if HAN.search(line[a1:a2]) and not HAN.search(line[b1:b2]) and line[b1:b2].strip():
                lead = line[a1:a2][: len(line[a1:a2]) - len(line[a1:a2].lstrip())]
                line = line[:a1] + lead + line[b1:b2].strip() + line[a2:]
                changed = True
                break
        if not changed:
            return line
    return line


def ws(raw, core):
    return raw[: len(raw) - len(raw.lstrip())] + core + raw[len(raw.rstrip()) :]


class Translator:
    def __init__(self, maps, extra, lang):
        self.maps, self.extra, self.lang = maps, extra, lang
        self.unknown = collections.Counter()

    def lit(self, content):
        if content in self.extra:
            return self.extra[content], None
        for m in self.maps:
            if ("lit", content) in m:
                return m[("lit", content)]
        return None

    def run(self, raw):
        key = raw.strip()
        if key in self.extra:
            return ws(raw, self.extra[key])
        for m in self.maps:
            if ("run", key) in m:
                raw_b, raw_t = m[("run", key)]
                return raw_t if raw == raw_b else ws(raw, raw_t.strip())
        return None

    def whole(self, line):
        key = line.strip()
        for m in self.maps:
            if ("line", key) in m:
                return ws(line.rstrip("\n"), m[("line", key)]) + ("\n" if line.endswith("\n") else "")
        return None

    def line(self, line: str, where: str) -> str:
        if not HAN.search(line) or COMMENT.match(line):
            return line
        got = self.whole(line)
        if got is not None:
            return got
        lits, _ = literals(line)
        edits = []  # (start, end, text) on the line, quotes included for literals
        for k, (s, e, q) in enumerate(lits):
            content = line[s:e]
            if not HAN.search(content) or BEFORE_ZH.search(line[: s - 1]):
                continue
            got = self.lit(content)
            if got is None and self.lang == "en-US" and BEFORE_FIRST_ARG.search(line[: s - 1]) and k + 1 < len(lits):
                s2, e2, q2 = lits[k + 1]
                if not HAN.search(line[s2:e2]) and line[e + 1 : s2 - 1].strip() == ",":
                    got = (line[s2:e2], q2)
            if got is None:
                self.unknown[(content, where)] += 1
                continue
            text, q2 = got
            q2 = q2 or q
            if q2 != q and q == "`" and "${" in content and "${" not in text:
                q2 = q
            edits.append((s - 1, e + 1, q2 + text + q2))
        run_edits = []
        for s, e in text_runs(line, lits):
            got = self.run(line[s:e])
            if got is None:
                self.unknown[(line.strip(), where)] += 1
                run_edits = []
                break
            run_edits.append((s, e, got))
        edits += run_edits
        for s, e, text in sorted(edits, reverse=True):
            line = line[:s] + text + line[e:]
        return line

    def text(self, lines, where):
        return [self.line(l, where) for l in lines]

    def first_args(self, lines, where, hints):
        """Only the first argument of t(…) / L(…): reader-facing text by the engine's own rule, safe in any file."""
        out, prev = [], ""
        for line in lines:
            if self.lang == "en-US" and HAN.search(line) and not COMMENT.match(line):
                line = english_first(line)
            if HAN.search(line) and not COMMENT.match(line):
                lits, _ = literals(line)
                edits = []
                for k, (s, e, q) in enumerate(lits):
                    content = line[s:e]
                    head = line[: s - 1]
                    first = BEFORE_FIRST_ARG.search(head) or (k == 0 and not head.strip() and re.search(r"\b[tL]\(\s*$", prev))
                    if not first or not HAN.search(content):
                        continue
                    nxt = lits[k + 1] if k + 1 < len(lits) and line[e + 1 : lits[k + 1][0] - 1].strip() == "," else None
                    got = self.lit(content)
                    if got is None and nxt and self.lang == "en-US" and not HAN.search(line[nxt[0] : nxt[1]]):
                        got = (line[nxt[0] : nxt[1]], nxt[2])
                    if got is None:
                        self.unknown[(content, where)] += 1
                        if nxt:
                            hints[content] = line[nxt[0] : nxt[1]]
                        continue
                    text, q2 = got
                    q2 = q2 or q
                    edits.append((s - 1, e + 1, q2 + text + q2))
                for s, e, text in sorted(edits, reverse=True):
                    line = line[:s] + text + line[e:]
            out.append(line)
            if line.strip():
                prev = line
        return out


def parse_conflicts(text: str):
    """Pieces of a diff3-conflicted file: str (plain) or dict(ours, base, theirs) of line lists."""
    pieces, cur, state, block = [], [], None, None
    for line in text.splitlines(keepends=True):
        if line.startswith("<<<<<<< "):
            pieces.append("".join(cur))
            cur, state, block = [], "ours", {"ours": [], "base": [], "theirs": []}
        elif state == "ours" and line.startswith("||||||| "):
            state = "base"
        elif state in ("ours", "base") and line.rstrip("\n") == "=======":
            state = "theirs"
        elif state == "theirs" and line.startswith(">>>>>>> "):
            pieces.append(block)
            state, block = None, None
        elif state:
            block[state].append(line)
        else:
            cur.append(line)
    pieces.append("".join(cur))
    return pieces


def git(*args, cwd=None, check=True):
    return subprocess.run(["git", *args], cwd=cwd, check=check, capture_output=True, text=True).stdout


def main():
    name, old = sys.argv[1], Path(sys.argv[2])
    lang = "ko" if name.startswith("ko") else "en-US"
    extra_path = sys.argv[sys.argv.index("--extra") + 1] if "--extra" in sys.argv else None
    report_path = sys.argv[sys.argv.index("--report") + 1] if "--report" in sys.argv else None
    extra = json.loads(Path(extra_path).read_text()) if extra_path and Path(extra_path).exists() else {}
    patch = Path(f"l10n/patches/{name}.patch").resolve()
    files = re.findall(r"^diff --git a/(\S+) b/", patch.read_text(), re.M)

    # 1. What the patch translated, on the upstream it was made on.
    subprocess.run(["git", "checkout", "-q", "HEAD", "--", "."], cwd=old, check=True)
    subprocess.run(["git", "apply", "--whitespace=nowarn", str(patch)], cwd=old, check=True)
    per_file, pairs = {}, []
    for f in files:
        bl = git("show", f"HEAD:{f}", cwd=old, check=False).splitlines(keepends=True)
        tp = old / f
        tl = tp.read_text().splitlines(keepends=True) if tp.exists() else []
        pairs.append((bl, tl))
        per_file[f] = best(learn([(bl, tl)]))
    subprocess.run(["git", "checkout", "-q", "HEAD", "--", "."], cwd=old, check=True)
    global_map = best(learn(pairs), strict=True)

    # 2. Apply on the new upstream, a file at a time where it no longer exists there.
    present = [f for f in files if Path(f).exists()]
    gone = [f for f in files if not Path(f).exists()]
    if gone:
        parts = re.split(r"(?m)^(?=diff --git )", patch.read_text())
        keep = [p for p in parts if not any(p.startswith(f"diff --git a/{g} ") for g in gone)]
        patch_text = "".join(keep)
    else:
        patch_text = patch.read_text()
    res = subprocess.run(
        ["git", "-c", "merge.conflictStyle=diff3", "apply", "--3way", "--whitespace=nowarn", "-"],
        input=patch_text, capture_output=True, text=True, env={**os.environ, "LANG": "C"},
    )
    conflicted = git("diff", "--name-only", "--diff-filter=U").split()

    manual, stats = [], collections.Counter()
    tr_all = Translator([], extra, lang)
    for f in conflicted:
        tr = Translator([per_file.get(f, {}), global_map], extra, lang)
        pieces = parse_conflicts(Path(f).read_text())
        out = []
        for n, p in enumerate(pieces):
            if isinstance(p, str):
                out.append(p)
                continue
            stats["conflicts"] += 1
            local = best(learn([(p["base"], p["theirs"])]))
            tr_local = Translator([local, per_file.get(f, {}), global_map], extra, lang)
            pure = "".join(tr_local.text(p["base"], f)) == "".join(p["theirs"])
            if not pure:
                stats["manual"] += 1
                manual.append({"file": f, "n": n, "ours": "".join(p["ours"]), "base": "".join(p["base"]), "theirs": "".join(p["theirs"])})
            tr_local.unknown.clear()
            resolved = tr_local.text(p["ours"], f)
            for k, v in tr_local.unknown.items():
                tr_all.unknown[k] += v
            out.append("".join(resolved))
        Path(f).write_text("".join(out))
    git("add", "--", *conflicted) if conflicted else None
    git("reset", "-q", "--", "apps", "packages", "tests")

    # 3. New reader-facing text elsewhere: the first argument of t(…) / L(…) in every engine file.
    hints = {}
    for root in ROOTS:
        for path in sorted(Path(root).rglob("*.ts*")):
            if "node_modules" in path.parts or path.suffix not in (".ts", ".tsx"):
                continue
            f = str(path)
            before = path.read_text()
            if not HAN.search(before):
                continue
            tr = Translator([per_file.get(f, {}), global_map], extra, lang)
            after = "".join(tr.first_args(before.splitlines(keepends=True), f, hints))
            for k, v in tr.unknown.items():
                tr_all.unknown[k] += v
            if after != before:
                path.write_text(after)
                stats["first-arg files"] += 1

    unknown = sorted({k for k in tr_all.unknown})
    print(f"{name}: files {len(files)} (gone upstream: {', '.join(gone) or 'none'}), conflicted {len(conflicted)}, "
          f"conflicts {stats['conflicts']}, not word-for-word {stats['manual']}, files with t() text translated {stats['first-arg files']}, "
          f"untranslated {len(unknown)}")
    if report_path:
        Path(report_path).write_text(json.dumps({
            "gone": gone, "conflicted": conflicted, "manual": manual,
            "unknown": [{"text": k[0], "file": k[1], "en": hints.get(k[0])} for k in unknown],
        }, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
