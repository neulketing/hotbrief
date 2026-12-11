// This field's classification: categories, the tag vocabulary, the company (subject) directory, and the identity
// lexicon that keeps the model from crediting news to the wrong company.
// The model tags items from these lists, topic pages (topics.json) group by tag, and the filter bar groups by category.
// When you switch fields: a category key appears in URLs (/all?category=…), so don't change it once you're live.
// Tags and the directory can grow or shrink any time.
// HotBrief US English edition (l10n/en-US). Original: industry/taxonomy.ts (AIHOT, MIT).

/**
 * Categories on the site (filter bar, card badges, per-category RSS). The key is the identity in URLs and the API; don't change it once live.
 * section is the heading in the daily briefing (several categories can share one, in this order). guide tells the structure model what
 * belongs here and where the line with neighboring categories is (the general rules are in prompts/structure.md).
 * commentary marks commentary categories (tutorials, opinion): when a story the briefing already covered gets a commentary follow-up,
 * it takes a one-line brief only (unless enough sources report it).
 * Items without a category go into the section of the first category whose key is industry (or the last section if there is none).
 * tagColor is the color of this category's small tag after the headline on Feishu push cards (a Feishu text_tag color name).
 * feedLabel is the name in per-category RSS titles (label if omitted). To publish one category inside another in the public API,
 * RSS and MCP, use PUBLIC_CATEGORIES in site/site.ts.
 */
export const CATEGORIES = [
  { key: "ai-models", tagColor: "indigo", label: "Models", feedLabel: "AI Models", section: "Model releases and updates", guide: "Releases of models themselves: new versions, open weights, changes in capability or price, and model results on existing leaderboards. Publishing a benchmark score once is not a new benchmark, and it is not a tutorial." },
  { key: "ai-products", tagColor: "turquoise", label: "Products", feedLabel: "AI Products", section: "Product launches and updates", guide: "Launches and updates of AI products people can use: features, apps, tools, APIs, platforms and engineering components. Inference frameworks, kernel libraries and hardware support released by a model company are still products; don't file them under models because of the company's name." },
  { key: "industry", tagColor: "orange", label: "Industry", feedLabel: "Industry News", section: "Industry news", guide: "Things that have happened: company operations, funding and M&A, people moves, partnerships, lawsuits, policy, real security incidents and the progress of investigations. News posted by the party involved, with an attitude, does not become opinion because of that." },
  { key: "paper", tagColor: "violet", label: "Research", feedLabel: "Research", section: "Papers and research", guide: "Papers, technical reports, new benchmarks or research datasets whose core is a new method, experimental design or finding. Systematic red-team experiments are research; results on existing leaderboards go to models, and news investigations of real incidents go to industry." },
  { key: "tip", tagColor: "green", label: "How-to", section: "Tips and opinion", guide: "Methods, prompts, tool usage, engineering retrospectives and technical explainers readers can follow and reuse. The point is a reusable practice; a tool launch alone is a product, and attitude or predictions without a method are opinion.", commentary: true },
  { key: "opinion", tagColor: "purple", label: "Opinion", section: "Tips and opinion", guide: "The core is the author's interpretation, judgment, argument, prediction, commentary or interview views. Discussing the market does not make it industry by default, and a famous author does not make it opinion by default.", commentary: true },
] as const satisfies ReadonlyArray<{ key: string; tagColor: string; label: string; feedLabel?: string; section: string; guide: string; commentary?: true }>;

/**
 * The kind of release this field watches most (for AI: new models): the "N new models" on the daily briefing's masthead, and
 * revising published briefings after a category correction, count by it. category and tag must both match; unit follows the number.
 * Set it to null for a field without one, and the masthead leaves the number out.
 */
export const RELEASE: { category: string; tag: string; unit: string } | null = { category: "ai-models", tag: "Model release", unit: " new models" };

/** Common terms of the field (lowercase) that weekly and monthly overviews may use without a source. The site name is added automatically. */
export const PLAIN_TERMS: readonly string[] = ["ai", "api", "llm", "gpu", "agi", "ceo", "ipo"];

/**
 * The "content type" the content-understanding step gives every item (written in prompts/content-understanding.md; change that prompt with it).
 * The scoring prompt (prompts/selection-score.md) weights its five dimensions differently per type.
 */
export const ITEM_TYPES = ["model_release", "product_launch", "tool_or_prompt", "research_paper", "industry_event", "opinion_analysis", "tutorial_explainer"] as const;

// ── Tag vocabulary ──────────────────────────────────────────────────────────────────────

/** Every item's first tag must be one of these category tags. */
export const CATEGORY_TAGS = [
  "Product update", "Model release", "Paper/Research", "Open source/Repo", "Tutorial/Practice", "Trend", "Expert view", "Eval/Benchmark", "Safety/Alignment", "Industry news", "Policy/Regulation",
  "Non-AI/General tool", "Other",
] as const;

/** Optional topic tags. */
export const TOPIC_TAGS = [
  "Agents", "Coding", "Reasoning", "Multimodal", "Voice", "Video", "Image generation", "RAG", "On-device", "Data/Training", "Search", "Deployment/Engineering", "Open-source ecosystem", "Embodied AI", "MCP/Tool use",
] as const;

/** Optional entity tags (companies, institutions, platforms). */
export const ENTITY_TAGS = ["OpenAI", "Anthropic", "DeepSeek", "DeepMind", "Google", "Meta", "Microsoft", "xAI", "Hugging Face", "GitHub", "arXiv", "NVIDIA", "Amazon", "Apple"] as const;

/** Near-synonyms models often write, mapped to the vocabulary's spelling (matched as written, then lowercased). */
export const TAG_SYNONYMS: Readonly<Record<string, string>> = {
  tutorial: "Tutorial/Practice", tutorials: "Tutorial/Practice", "how-to": "Tutorial/Practice", guide: "Tutorial/Practice", tips: "Tutorial/Practice", "best practices": "Tutorial/Practice", practice: "Tutorial/Practice",
  partnership: "Industry news", partnerships: "Industry news", ecosystem: "Industry news", funding: "Industry news", acquisition: "Industry news", "m&a": "Industry news", investment: "Industry news", "company news": "Industry news", industry: "Industry news", news: "Industry news",
  policy: "Policy/Regulation", regulation: "Policy/Regulation", law: "Policy/Regulation", legislation: "Policy/Regulation", safety: "Safety/Alignment", security: "Safety/Alignment", alignment: "Safety/Alignment",
  paper: "Paper/Research", papers: "Paper/Research", research: "Paper/Research",
  "open-source": "Open source/Repo", "open source": "Open source/Repo", repo: "Open source/Repo", repository: "Open source/Repo",
  product: "Product update", "product launch": "Product update", update: "Product update", release: "Model release", model: "Model release", "model launch": "Model release",
  trends: "Trend", phenomenon: "Trend", opinion: "Expert view", "expert opinion": "Expert view", commentary: "Expert view",
  benchmark: "Eval/Benchmark", benchmarks: "Eval/Benchmark", evaluation: "Eval/Benchmark", eval: "Eval/Benchmark",
  agent: "Agents", "ai agents": "Agents", "video generation": "Video", robotics: "Embodied AI", robots: "Embodied AI", "physical ai": "Embodied AI",
  "non-ai": "Non-AI/General tool", "general tool": "Non-AI/General tool", "dev tools": "Non-AI/General tool", devops: "Non-AI/General tool", "security scanning": "Non-AI/General tool",
  // Accept the original Chinese tags from a model that answers with them.
  产品更新: "Product update", 模型发布: "Model release", "论文/研究": "Paper/Research", "开源/仓库": "Open source/Repo", "教程/实践": "Tutorial/Practice", "现象/趋势": "Trend",
  大佬观点: "Expert view", "评测/基准": "Eval/Benchmark", "安全/对齐": "Safety/Alignment", 行业动态: "Industry news", "政策/监管": "Policy/Regulation", "非AI/通用工具": "Non-AI/General tool", 其他: "Other",
};

/** Reader-facing tag labels. Slash forms become a short phrase; null hides the tag from readers (storage, the API and admin keep the original tag). */
export const TAG_DISPLAY: Readonly<Record<string, string | null>> = {
  "Paper/Research": "Paper",
  "Open source/Repo": "Open source",
  "Tutorial/Practice": "Tutorial",
  "Eval/Benchmark": "Eval",
  "Safety/Alignment": "Safety",
  "Policy/Regulation": "Policy",
  "Data/Training": "Data and training",
  "Deployment/Engineering": "Engineering deployment",
  "MCP/Tool use": "MCP and tool use",
  "Non-AI/General tool": null,
};

// ── Companies and subjects ──────────────────────────────────────────────────────────────

/**
 * Company topics: id → display name, the tag shown on cards (null: grouped by entity:<id> only), aliases.
 * aliases are for the structure model; orgNames are the organization names the company opens its posts with (company, lab, team),
 * which can be left out on its own topic page because readers know who is meant; otherNames are the company's other names
 * (official account names, sub-brands); ownerOnly marks a company used only to recognize a source's official identity and subject
 * names, kept out of the structure prompt (so the prompt hash and the subjects vocabulary don't change). All of these names are
 * used to recognize which company is meant, e.g. when matching
 * a fact's subject to the publisher.
 */
export const ENTITIES: Record<string, { name: string; displayTag: string | null; aliases: string[]; orgNames?: string[]; otherNames?: string[]; ownerOnly?: true }> = {
  "world-labs": { name: "World Labs", displayTag: null, aliases: ["World Labs"] },
  "thinking-machines": { name: "Thinking Machines Lab", displayTag: null, aliases: ["Thinking Machines"], orgNames: ["Thinking Machines Lab", "Thinking Machines"] },
  amd: { name: "AMD", displayTag: null, aliases: ["AMD", "Advanced Micro Devices"] },
  openai: { name: "OpenAI", displayTag: "OpenAI", aliases: ["OpenAI", "ChatGPT", "Sora", "Codex", "GPT"], orgNames: ["OpenAI"], otherNames: ["OpenAI Developers"] },
  anthropic: { name: "Anthropic", displayTag: "Anthropic", aliases: ["Anthropic", "Claude"], orgNames: ["Anthropic"], otherNames: ["Claude Code", "Claude Devs"] },
  google: { name: "Google", displayTag: "Google", aliases: ["Google", "DeepMind", "Gemini"], orgNames: ["Google DeepMind", "Google Research", "Google", "DeepMind"], otherNames: ["Google AI", "Google AI DEV", "Google Labs", "Google Cloud", "Google Gemini", "Google Antigravity", "Gemini Notebook"] },
  deepseek: { name: "DeepSeek", displayTag: "DeepSeek", aliases: ["DeepSeek"], orgNames: ["DeepSeek"] },
  qwen: { name: "Alibaba Qwen", displayTag: null, aliases: ["Qwen", "Tongyi", "Alibaba"], orgNames: ["Qwen Team", "Qwen", "Alibaba"], otherNames: ["Alibaba Cloud", "Alibaba_Qwen", "HappyWan", "千问", "千问APP", "千问APP（阿里）", "千问创作", "通义万相"] },
  kimi: { name: "Moonshot AI / Kimi", displayTag: null, aliases: ["Kimi", "Moonshot", "Kimi / Moonshot AI"], orgNames: ["Moonshot AI", "Kimi"] },
  minimax: { name: "MiniMax", displayTag: null, aliases: ["MiniMax", "Hailuo"], orgNames: ["MiniMax"], otherNames: ["Hailuo_AI", "Hailuo AI", "MiniMax Design", "MiniMax Design (H3)"] },
  zhipu: { name: "Zhipu GLM", displayTag: null, aliases: ["Zhipu", "GLM", "Z.ai"], orgNames: ["Zhipu AI", "Z.ai"], otherNames: ["Zhipu"] },
  xai: { name: "xAI", displayTag: "xAI", aliases: ["xAI", "Grok"], orgNames: ["SpaceX Super Intelligence", "SpaceXAI", "SpaceXSI", "xAI"], otherNames: ["Grok Bot"] },
  meta: { name: "Meta", displayTag: "Meta", aliases: ["Meta", "Llama"], orgNames: ["Meta Superintelligence Labs", "Meta AI", "Meta"], otherNames: ["AI at Meta", "Muse"] },
  microsoft: { name: "Microsoft", displayTag: "Microsoft", aliases: ["Microsoft", "Copilot"], orgNames: ["Microsoft Research", "Microsoft AI", "Microsoft"] },
  nvidia: { name: "NVIDIA", displayTag: "NVIDIA", aliases: ["NVIDIA"], orgNames: ["NVIDIA"] },
  "hugging-face": { name: "Hugging Face", displayTag: "Hugging Face", aliases: ["Hugging Face"], orgNames: ["Hugging Face", "HuggingFace"] },
  cursor: { name: "Cursor", displayTag: null, aliases: ["Cursor", "Anysphere"], orgNames: ["Cursor"] },
  openrouter: { name: "OpenRouter", displayTag: null, aliases: ["OpenRouter"], orgNames: ["OpenRouter"] },
  amazon: { name: "Amazon / AWS", displayTag: "Amazon", aliases: ["Amazon", "AWS", "Bedrock", "Alexa"], orgNames: ["Amazon", "AWS", "Amazon Web Services"], otherNames: ["Amazon Web Services", "AWS Machine Learning"] },
  apple: { name: "Apple", displayTag: "Apple", aliases: ["Apple", "Apple Intelligence", "Siri"], orgNames: ["Apple"] },
  mistral: { name: "Mistral AI", displayTag: null, aliases: ["Mistral", "Le Chat"], orgNames: ["Mistral AI", "Mistral"], otherNames: ["Mistral AI"] },
  "ant-group": { name: "Ant Group / Ling", displayTag: null, ownerOnly: true, aliases: ["Ant Group", "Ant Ling", "inclusionAI"], orgNames: ["Ant Group", "Ant Ling", "inclusionAI", "蚂蚁集团", "蚂蚁百灵"], otherNames: ["Ant Ling (蚂蚁百灵)", "Robbyant"] },
  tencent: { name: "Tencent Hunyuan", displayTag: null, ownerOnly: true, aliases: ["Tencent", "Hunyuan"], orgNames: ["Tencent", "Tencent Hunyuan", "Tencent-Hunyuan", "腾讯", "腾讯混元"], otherNames: ["Yuanbao", "WorkBuddy", "Tencent WorkBuddy"] },
  bytedance: { name: "ByteDance / Doubao", displayTag: null, ownerOnly: true, aliases: ["ByteDance", "Doubao"], orgNames: ["ByteDance", "ByteDance Seed", "字节跳动", "字节 Seed"], otherNames: ["Volcengine", "TRAE"] },
  baidu: { name: "Baidu ERNIE", displayTag: null, ownerOnly: true, aliases: ["Baidu", "ERNIE"], orgNames: ["Baidu", "Baidu Inc.", "百度"], otherNames: ["Baidu AI Cloud", "Apollo Go"] },
  stepfun: { name: "StepFun", displayTag: null, ownerOnly: true, aliases: ["StepFun"], orgNames: ["StepFun", "阶跃星辰"], otherNames: ["阶跃星辰 (StepFun)"] },
  openbmb: { name: "ModelBest / OpenBMB", displayTag: null, ownerOnly: true, aliases: ["OpenBMB", "MiniCPM", "ModelBest"], orgNames: ["OpenBMB", "ModelBest", "面壁智能"] },
  xiaomi: { name: "Xiaomi MiMo", displayTag: null, ownerOnly: true, aliases: ["Xiaomi", "MiMo"], orgNames: ["Xiaomi", "Xiaomi MiMo", "小米"] },
  kling: { name: "Kling AI", displayTag: null, ownerOnly: true, aliases: ["Kling AI", "Kuaishou"], orgNames: ["Kling AI", "Kling", "Kuaishou", "可灵AI", "快手"] },
  meituan: { name: "Meituan LongCat", displayTag: null, ownerOnly: true, aliases: ["Meituan", "LongCat"], orgNames: ["Meituan", "Meituan LongCat", "美团"] },
  sensetime: { name: "SenseTime", displayTag: null, ownerOnly: true, aliases: ["SenseTime"], orgNames: ["SenseTime", "商汤科技"] },
  shengshu: { name: "Shengshu / Vidu", displayTag: null, ownerOnly: true, aliases: ["Shengshu", "Vidu"], orgNames: ["Shengshu", "生数科技"] },
  kunlun: { name: "Kunlun Tech / Skywork", displayTag: null, ownerOnly: true, aliases: ["Kunlun", "Skywork"], orgNames: ["Kunlun", "Kunlun Tech", "Skywork", "昆仑万维"], otherNames: ["SkyProduction"] },
  xiaohongshu: { name: "Xiaohongshu REDtech", displayTag: null, ownerOnly: true, aliases: ["Xiaohongshu", "REDtech", "RedNote"], orgNames: ["REDtech", "Xiaohongshu", "小红书"] },
  jingdong: { name: "JD.com JoyAI", displayTag: null, ownerOnly: true, aliases: ["JD.com", "JoyAI"], orgNames: ["JD.com", "JoyAI", "京东"] },
  cohere: { name: "Cohere", displayTag: null, ownerOnly: true, aliases: ["Cohere", "Cohere Labs"], orgNames: ["Cohere", "Cohere Labs"] },
  perplexity: { name: "Perplexity", displayTag: null, ownerOnly: true, aliases: ["Perplexity"], orgNames: ["Perplexity", "Perplexity AI"] },
  elevenlabs: { name: "ElevenLabs", displayTag: null, ownerOnly: true, aliases: ["ElevenLabs"], orgNames: ["ElevenLabs"] },
  suno: { name: "Suno", displayTag: null, ownerOnly: true, aliases: ["Suno"], orgNames: ["Suno", "Suno AI"] },
  midjourney: { name: "Midjourney", displayTag: null, ownerOnly: true, aliases: ["Midjourney"], orgNames: ["Midjourney"] },
  cognition: { name: "Cognition", displayTag: null, ownerOnly: true, aliases: ["Cognition", "Devin"], orgNames: ["Cognition", "Cognition AI", "Cognition Labs"] },
  "luma-ai": { name: "Luma AI", displayTag: null, ownerOnly: true, aliases: ["Luma AI", "Luma Labs"], orgNames: ["Luma AI", "Luma Labs"] },
  pixverse: { name: "PixVerse", displayTag: null, ownerOnly: true, aliases: ["PixVerse"], orgNames: ["PixVerse"] },
  manus: { name: "Manus", displayTag: null, ownerOnly: true, aliases: ["Manus"], orgNames: ["Manus", "Manus AI"] },
  "figure-ai": { name: "Figure AI", displayTag: null, ownerOnly: true, aliases: ["Figure AI"], orgNames: ["Figure AI"] },
  "physical-intelligence": { name: "Physical Intelligence", displayTag: null, ownerOnly: true, aliases: ["Physical Intelligence"], orgNames: ["Physical Intelligence"] },
  unitree: { name: "Unitree", displayTag: null, ownerOnly: true, aliases: ["Unitree"], orgNames: ["Unitree", "Unitree Robotics", "宇树科技"] },
  "safe-superintelligence": { name: "Safe Superintelligence", displayTag: null, ownerOnly: true, aliases: ["Safe Superintelligence"], orgNames: ["Safe Superintelligence"] },
  waymo: { name: "Waymo", displayTag: null, ownerOnly: true, aliases: ["Waymo"], orgNames: ["Waymo"] },
};

/**
 * Identity lexicon: a company that appears in a summary or headline must also appear in the original, or the original headline
 * comes back and the summary is dropped (so the model can't put a company the source never mentioned into a headline).
 * A field without this problem can leave the list empty.
 */
export const IDENTITY_LEXICON: ReadonlyArray<{ id: string; name: string; patterns: RegExp[] }> = [
  { id: "openai", name: "OpenAI", patterns: [/openai|chatgpt|\bgpt-?[o\d]|\bsora\b|\bcodex\b/i] },
  { id: "anthropic", name: "Anthropic", patterns: [/anthropic|\bclaude\b/i, /\b(?:opus|sonnet|haiku)\s*\d+(?:[.\-]\d+)*\b/i, /\bfable\s*\d+(?:[.\-]\d+)*\b|\bmythos\b/i] },
  { id: "google", name: "Google / Gemini", patterns: [/google|deepmind|\bgemini\b|notebooklm|\bveo\s?\d|\bAlphaFold\b|\bAMIE\b/i] },
  { id: "deepseek", name: "DeepSeek", patterns: [/deepseek/i] },
  { id: "xai", name: "xAI / Grok", patterns: [/\bxai\b|\bgrok\b/i] },
  { id: "meta", name: "Meta / Llama", patterns: [/\bMeta\b/, /\bmeta\s?ai\b|\bllama\b/i] },
  { id: "microsoft", name: "Microsoft / Copilot", patterns: [/microsoft|copilot/i] },
  { id: "nvidia", name: "NVIDIA", patterns: [/nvidia|\bnemotron\b|\bnemo\b|\bblackwell\b|\brubin(?:\s+ultra)?\b|\bcuda\b/i] },
  { id: "qwen", name: "Qwen", patterns: [/\bqwen|tongyi/i] },
  { id: "hugging-face", name: "Hugging Face", patterns: [/hugging\s?face/i] },
  { id: "cursor", name: "Cursor", patterns: [/\bCursor\b/] },
  { id: "kimi", name: "Moonshot AI / Kimi", patterns: [/\bkimi\b|\bmoonshot\s?ai\b/i] },
  { id: "openrouter", name: "OpenRouter", patterns: [/openrouter/i] },
  { id: "minimax", name: "MiniMax", patterns: [/minimax/i] },
  { id: "zhipu", name: "Zhipu GLM", patterns: [/zhipu|\bglm-?[4-9]/i] },
  { id: "hunyuan", name: "Tencent Hunyuan", patterns: [/hunyuan/i] },
  { id: "doubao", name: "ByteDance Doubao", patterns: [/doubao|bytedance/i] },
  { id: "mistral", name: "Mistral", patterns: [/mistral/i] },
  { id: "perplexity", name: "Perplexity", patterns: [/\bPerplexity\b/] },
  { id: "runway", name: "Runway", patterns: [/\brunway\b/i] },
  { id: "suno", name: "Suno", patterns: [/\bsuno\b/i] },
  { id: "midjourney", name: "Midjourney", patterns: [/midjourney/i] },
  { id: "stability-ai", name: "Stability AI", patterns: [/stability\s?ai/i] },
  { id: "elevenlabs", name: "ElevenLabs", patterns: [/eleven\s?labs/i] },
  { id: "vllm", name: "vLLM", patterns: [/\bvllm\b/i] },
  { id: "ollama", name: "Ollama", patterns: [/\bollama\b/i] },
  { id: "windsurf", name: "Windsurf", patterns: [/windsurf/i] },
  { id: "devin", name: "Devin", patterns: [/\bdevin\b/i] },
  { id: "manus", name: "Manus", patterns: [/\bmanus\b/i] },
  { id: "apple", name: "Apple AI", patterns: [/\bapple\s?(intelligence|silicon|ai)\b/i] },
  { id: "amazon", name: "Amazon / AWS", patterns: [/amazon|\baws\b/i] },
  { id: "baidu", name: "Baidu ERNIE", patterns: [/baidu|\bernie\s?bot\b/i] },
];

/** Articles on these domains are published by the matching company (hosting platforms such as GitHub and arXiv don't count). */
export const PUBLISHER_DOMAINS: ReadonlyArray<{ entityId: string; domains: readonly string[] }> = [
  { entityId: "openai", domains: ["openai.com"] },
  { entityId: "anthropic", domains: ["anthropic.com", "claude.com"] },
  { entityId: "google", domains: ["deepmind.google", "ai.google", "blog.google", "research.google"] },
  { entityId: "deepseek", domains: ["deepseek.com"] },
  { entityId: "xai", domains: ["x.ai"] },
  { entityId: "meta", domains: ["ai.meta.com"] },
  { entityId: "microsoft", domains: ["microsoft.com"] },
  { entityId: "nvidia", domains: ["nvidia.com"] },
  { entityId: "qwen", domains: ["qwen.ai"] },
  { entityId: "cursor", domains: ["cursor.com"] },
  { entityId: "openrouter", domains: ["openrouter.ai"] },
  { entityId: "amazon", domains: ["aws.amazon.com", "amazon.science"] },
  { entityId: "apple", domains: ["machinelearning.apple.com"] },
  { entityId: "mistral", domains: ["mistral.ai"] },
];

/** These spellings in the original also count as mentioning the company. */
export const IDENTITY_CONTEXT_ALIASES: ReadonlyArray<{ entityId: string; pattern: RegExp }> = [
  { entityId: "meta", pattern: /@AIatMeta\b/i },
  { entityId: "zhipu", pattern: /\bZhipu(?:\s+AI\b|['’]s\b)/i },
];

/**
 * This field's event-clustering vocabulary (injected into the shared engine packages/backend/src/events/signature.ts).
 * No reverse dependency on @aihot/* (@aihot/contracts depends on @aihot/industry); to switch fields, change only this config.
 * The patterns are kept as in the original so names in Chinese- and English-language sources are still recognized.
 */
export const GROUPING_PACK = {
  entities: [
    { id: "openai", pattern: /openai|chatgpt|\bgpt[- ]?[o\d]|\bsora\b|\bcodex\b|\baltman\b|奥尔?特曼|\bastra\b|\bsol\b(?![-_](?:h\d|pi|exec|bench)|\s+bench\b)/i },
    { id: "anthropic", pattern: /anthropic|\bclaude\b|\b(?:opus|sonnet|haiku)\s*\d|\bfable\b|\bmythos\b|\bamodei\b|阿莫迪/i },
    { id: "google", pattern: /google|deepmind|\bgemini\b|谷歌|notebooklm|\bveo\s?\d|alphafold|nano\s*banana|antigravity|\bargon\b|\bneon\b|\bcarbon\b(?=\s*(?:成本|定价|推理|发布|上线|版|模型))/i },
    { id: "deepseek", pattern: /deepseek|深度求索/i },
    { id: "qwen", pattern: /\bqwen|通义|千问|alibaba|阿里云|阿里巴巴|阿里/i },
    { id: "kimi", pattern: /\bkimi\b|月之暗面|\bmoonshot\b/i },
    { id: "minimax", pattern: /minimax|海螺|hailuo|稀宇科技/i },
    { id: "zhipu", pattern: /智谱|\bglm[- ]?[3-9]|\bz\.ai\b|zhipu/i },
    { id: "xai", pattern: /\bxai\b|\bgrok\b/i },
    { id: "meta", pattern: /\bmeta\b|\bllama\b|扎克伯格|zuckerberg|\bmuse\b/i },
    { id: "microsoft", pattern: /microsoft|copilot|微软/i },
    { id: "nvidia", pattern: /nvidia|英伟达|nemotron|blackwell|rubin|\bcuda\b|黄仁勋|jensen\s+huang/i },
    { id: "hugging-face", pattern: /hugging\s?face/i },
    { id: "cursor", pattern: /\bcursor\b|anysphere/i },
    { id: "openrouter", pattern: /openrouter/i },
    { id: "ant-group", pattern: /蚂蚁|inclusionai|百灵|ant\s*(?:group|ling)/i },
    { id: "tencent", pattern: /腾讯|tencent|混元|hunyuan|元宝|workbuddy/i },
    { id: "bytedance", pattern: /字节跳动|豆包|bytedance|doubao|火山引擎|volcengine|\btrae\b|seedance/i },
    { id: "baidu", pattern: /百度|baidu|文心|\bernie\b/i },
    { id: "stepfun", pattern: /阶跃星辰|stepfun|\bstep[- ]?[2-9]\b/i },
    { id: "openbmb", pattern: /面壁智能|openbmb|minicpm/i },
    { id: "xiaomi", pattern: /小米|xiaomi|\bmimo\b/i },
    { id: "kling", pattern: /可灵|\bkling\b|快手|kuaishou/i },
    { id: "meituan", pattern: /美团|meituan|longcat|龙猫/i },
    { id: "mistral", pattern: /mistral/i },
    { id: "perplexity", pattern: /perplexity/i },
    { id: "apple", pattern: /\bapple\b|苹果/i },
    { id: "amazon", pattern: /\bamazon\b|\baws\b|亚马逊/i },
    { id: "huawei", pattern: /华为|huawei|昇腾|ascend/i },
    { id: "ibm", pattern: /\bibm\b|granite/i },
    { id: "tesla", pattern: /\btesla\b|特斯拉/i },
    { id: "spacex", pattern: /\bspacex\b|马斯克|musk/i },
    { id: "pixverse", pattern: /pixverse/i },
    { id: "openclaw", pattern: /openclaw/i },
    { id: "unitree", pattern: /宇树|unitree/i },
    { id: "vercel", pattern: /vercel/i },
    { id: "manus", pattern: /\bmanus\b/i },
    { id: "ollama", pattern: /\bollama\b/i },
    { id: "vllm", pattern: /\bvllm\b/i },
    { id: "sglang", pattern: /\bsglang\b/i },
    { id: "goodfire", pattern: /\bgoodfire\b/i },
    { id: "nsa", pattern: /\bnsa\b|国家安全局/i },
    { id: "coreweave", pattern: /\bcoreweave\b/i },
    { id: "artificial-analysis", pattern: /artificial\s*analysis/i },
    { id: "amd", pattern: /\bamd\b/i },
    { id: "cohere", pattern: /\bcohere\b/i },
    { id: "elevenlabs", pattern: /eleven\s?labs/i },
    { id: "suno", pattern: /\bsuno\b/i },
    { id: "midjourney", pattern: /midjourney/i },
    { id: "cognition", pattern: /\bcognition\b|\bdevin\b/i },
    { id: "luma-ai", pattern: /luma\s?ai|luma\s?labs/i },
    { id: "waymo", pattern: /\bwaymo\b/i },
    { id: "world-labs", pattern: /world\s*labs/i },
    { id: "thinking-machines", pattern: /thinking\s*machines/i },
    { id: "together-ai", pattern: /together\s*ai/i },
    { id: "databricks", pattern: /\bdatabricks\b/i },
    { id: "meshy", pattern: /\bmeshy\b/i },
    { id: "tripo", pattern: /\btripo\b/i },
    { id: "higgsfield", pattern: /\bhiggsfield\b/i },
    { id: "sensetime", pattern: /\bsensetime\b|商汤|sensenova/i },
    { id: "ai2", pattern: /\bai2\b|allen\s*ai|\ballenai\b|\bolmo\b/i },
    { id: "arena", pattern: /\blmarena\b|\barena\.ai\b|\barena\b/i },
    { id: "typesafe", pattern: /\btypesafe\b|\bjev\b/i },
  ],
  productFamilies: [
    "gpt",
    "claude(?:\\s+(?:code|opus|sonnet|haiku|fable|mythos))?",
    "opus",
    "sonnet",
    "haiku",
    "fable",
    "mythos",
    "gemini",
    "veo",
    "gemma",
    "medgemma",
    "nano\\s+banana",
    "deepseek(?:-?(?:chat|reasoner|coder|ocr))?",
    "qwen",
    "glm",
    "kimi",
    "minimax",
    "minicpm",
    "longcat(?:-?flash(?:-?thinking)?)?",
    "grok(?:\\s+bot)?",
    "llama",
    "mistral",
    "codex",
    "sora",
    "openclaw",
    "step",
    "mimo",
    "kling",
    "hunyuan",
    "ernie",
    "doubao",
    "pixverse",
    "granite",
    "vidu",
    "seedance",
    "flux",
    "muse(?:\\s+ember)?",
  ],
  familyAliases: {
    opus: "claude-opus",
    sonnet: "claude-sonnet",
    haiku: "claude-haiku",
    fable: "claude-fable",
    mythos: "claude-mythos",
    "deepseek-chat": "deepseek",
    "deepseek-reasoner": "deepseek",
    "longcat-flash": "longcat",
    "longcat-flash-thinking": "longcat",
  },
  ambiguousBareFamilies: ["step"],
  hostSurfaces: [
    /\b(antigravity|robotics|notebooklm|gemini\s+(?:app|mac|tasks|flow)|google\s+(?:search|flow|labs|pics|photos)|claude\s+(?:code|cowork)|chatgpt\s+(?:work|mac|ios)|codex|capture)\b/gi,
  ],
  benchmarks: [
    { id: "code-arena", pattern: /\bcode\s*arena\b|webdev\s*arena/i },
    { id: "design-arena", pattern: /\bdesign\s*arena\b/i },
    { id: "vision-arena", pattern: /\bvision\s*arena\b/i },
    { id: "image-edit-arena", pattern: /image\s*edit(?:ing)?\s*arena|单图编辑|图像编辑榜/i },
    { id: "text-to-image-arena", pattern: /text[- ]to[- ]image\s*arena|文生图榜/i },
    { id: "video-arena", pattern: /\bvideo\s*arena\b/i },
    { id: "search-arena", pattern: /\bsearch\s*arena\b/i },
    { id: "aa-intelligence-index", pattern: /intelligence\s*index|智能指数/i },
    { id: "aa-coding-agent-index", pattern: /coding\s*agent\s*index/i },
    { id: "swe-bench", pattern: /\bswe[- ]?bench\b/i },
    { id: "terminal-bench", pattern: /\bterminal[- ]?bench\b/i },
    { id: "arc-agi", pattern: /\barc[- ]?agi\b/i },
    { id: "livecodebench", pattern: /\blivecodebench\b/i },
    { id: "gpqa", pattern: /\bgpqa\b/i },
  ],
  researchOrgs: ["idc", "counterpoint", "gartner", "canalys", "omdia", "forrester", "trendforce", "信通院", "caict"],
  rollingUrlPrefixes: [
    "https://docs.deepseek.com/updates",
    "https://api-docs.deepseek.com/updates",
    "https://cursor.com/changelog",
    "https://www.cursor.com/changelog",
    "https://docs.anthropic.com/en/release-notes",
    "https://platform.openai.com/docs/changelog",
    "https://ai.google.dev/gemini-api/docs/changelog",
  ],
} as const satisfies {
  readonly entities: ReadonlyArray<{ readonly id: string; readonly pattern: RegExp }>;
  readonly productFamilies: readonly string[];
  readonly familyAliases?: Readonly<Record<string, string>>;
  readonly ambiguousBareFamilies?: readonly string[];
  readonly hostSurfaces: readonly RegExp[];
  readonly benchmarks: ReadonlyArray<{ readonly id: string; readonly pattern: RegExp }>;
  readonly researchOrgs: readonly string[];
  readonly rollingUrlPrefixes: readonly string[];
};
