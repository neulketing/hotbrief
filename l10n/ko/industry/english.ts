// 영어판에서 쓰는 업계 용어: 분류, 태그, 주제와 회사의 영어 이름. 키는 taxonomy.ts, topics.json 의 한국어 표기나 key 입니다.
// HotBrief ko: l10n/ko/industry/english.ts — the engine's English words, keyed by this edition's Korean tags and topics.
import type { CATEGORIES } from "./taxonomy.ts";

type CategoryKey = (typeof CATEGORIES)[number]["key"];

/** 类别：筛选标签、分类 RSS 标题、日报栏目。 */
export const CATEGORY_EN: Record<CategoryKey, { label: string; feedLabel: string; section: string }> = {
  "ai-models": { label: "Models", feedLabel: "AI Models", section: "Model releases & updates" },
  "ai-products": { label: "Products", feedLabel: "AI Products", section: "Product launches & updates" },
  industry: { label: "Industry", feedLabel: "Industry News", section: "Industry news" },
  paper: { label: "Papers", feedLabel: "Papers", section: "Research papers" },
  tip: { label: "Tutorials", feedLabel: "Tutorials", section: "Tips & opinions" },
  opinion: { label: "Opinion", feedLabel: "Opinion", section: "Tips & opinions" },
};

/** 标签（含 TAG_DISPLAY 里给读者看的短词）。 */
export const TAG_EN: Record<string, string> = {
  "제품 업데이트": "Product updates", "모델 출시": "Model releases", "논문/연구": "Research", 논문: "Papers", "오픈소스/저장소": "Open source", 오픈소스: "Open source",
  "튜토리얼/실전": "Tutorials", 튜토리얼: "Tutorials", "현상/트렌드": "Trends", 트렌드: "Trends", "주요 인물 의견": "Opinion", "평가/벤치마크": "Benchmarks", 평가: "Benchmarks",
  "안전/정렬": "Safety", 안전: "Safety", "업계 동향": "Industry", "정책/규제": "Policy", 정책: "Policy", "비AI/범용 도구": "General tools", 기타: "Other",
  에이전트: "Agents", 코딩: "Coding", 추론: "Reasoning", 멀티모달: "Multimodal", 음성: "Voice", 영상: "Video", "이미지 생성": "Image generation", RAG: "RAG",
  온디바이스: "On-device", "데이터/학습": "Data & training", "데이터와 학습": "Data & training", 검색: "Search", "배포/엔지니어링": "Engineering", "엔지니어링 배포": "Engineering",
  "오픈소스 생태계": "Open source", "로봇/피지컬 AI": "Physical AI", "피지컬 AI": "Physical AI", "MCP/도구 호출": "MCP & tool use", "MCP와 도구 호출": "MCP & tool use",
};

/** 主题（topics.json 的 slug）：名字和一句话介绍。 */
export const TOPIC_EN: Record<string, { name: string; definition: string }> = {
  naver: { name: "NAVER / HyperCLOVA X", definition: "NAVER's AI news: HyperCLOVA X models, AI in search and services, and NAVER Cloud's AI infrastructure." },
  kakao: { name: "Kakao / Kanana", definition: "Kakao's AI news: Kanana models, AI features in KakaoTalk, partnerships and service changes." },
  "lg-ai": { name: "LG AI Research / EXAONE", definition: "LG AI Research's EXAONE models: open weights, reasoning models and industry use." },
  upstage: { name: "Upstage / Solar", definition: "Upstage's Solar models and document AI: releases, API and enterprise adoption." },
  samsung: { name: "Samsung AI", definition: "Samsung's AI news: Gauss models, Galaxy AI features, AI chips and HBM." },
  openai: { name: "OpenAI / ChatGPT", definition: "The latest on GPT models, ChatGPT and Sora, plus OpenAI's strategy and people." },
  anthropic: { name: "Anthropic / Claude", definition: "Claude models, Claude Code and Anthropic's products, research and company news." },
  google: { name: "Google / Gemini", definition: "Gemini models and apps, Google DeepMind research and Google's AI products." },
  deepseek: { name: "DeepSeek", definition: "DeepSeek's model releases, papers, open weights and API changes." },
  qwen: { name: "Qwen", definition: "Alibaba's Qwen models, the Qwen app and Alibaba Cloud's AI news." },
  kimi: { name: "Moonshot AI / Kimi", definition: "Kimi models and apps from Moonshot AI, and the company's news." },
  minimax: { name: "MiniMax", definition: "MiniMax's models for text, speech, video and images, and its products." },
  zhipu: { name: "Zhipu GLM", definition: "Zhipu AI's GLM models, Z.ai products and company news." },
  xai: { name: "xAI / Grok", definition: "Grok models and apps from xAI, and the company's news." },
  meta: { name: "Meta / Llama", definition: "Meta's AI models, Llama, Meta AI products and its superintelligence lab." },
  microsoft: { name: "Microsoft / Copilot", definition: "Copilot, Microsoft's own models and its AI platform and research." },
  nvidia: { name: "NVIDIA", definition: "NVIDIA's AI chips, systems, software and models, and company news." },
  "hugging-face": { name: "Hugging Face", definition: "Hugging Face's platform, open-source libraries, models and datasets." },
  cursor: { name: "Cursor", definition: "The Cursor AI code editor: releases, models and company news." },
  openrouter: { name: "OpenRouter", definition: "OpenRouter's model marketplace, rankings and API changes." },
  agent: { name: "Agents", definition: "AI agents that plan and act: products, frameworks, research and real-world use." },
  coding: { name: "AI Coding", definition: "AI for writing software: coding models, coding agents, IDEs and how developers use them." },
  reasoning: { name: "Reasoning", definition: "How models reason: reasoning models, test-time compute and the research behind them." },
  multimodal: { name: "Multimodal", definition: "Models that see, hear and read together, and what they're used for." },
  "image-gen": { name: "Image Generation", definition: "Image generation and editing models and products." },
  video: { name: "AI Video", definition: "Video generation models, tools and how they're used." },
  voice: { name: "Voice & Audio", definition: "Speech recognition, voice synthesis, voice agents and music generation." },
  embodied: { name: "Embodied AI", definition: "Robots and AI in the physical world: models, hardware and research." },
  "on-device": { name: "On-device AI", definition: "Small models and AI running on phones, laptops and other devices." },
  "open-source": { name: "Open Source", definition: "Open-weight models, open-source AI projects and the community around them." },
  engineering: { name: "Engineering", definition: "Serving, deploying and building with AI models in production." },
  "data-training": { name: "Data & Training", definition: "Training data, training methods and the infrastructure behind new models." },
  safety: { name: "Safety & Alignment", definition: "AI safety, alignment, security and misuse: research and incidents." },
  mcp: { name: "MCP & Tool Use", definition: "The Model Context Protocol and how models call tools." },
  "model-releases": { name: "Model Releases", definition: "New models and model updates from every lab." },
  "product-updates": { name: "Product Updates", definition: "New AI products and features, and changes to existing ones." },
  papers: { name: "Research Papers", definition: "Papers, technical reports, benchmarks and datasets." },
  benchmarks: { name: "Benchmarks", definition: "New benchmarks, leaderboards and how models score on them." },
  tutorials: { name: "Tutorials", definition: "How-tos, prompts, workflows and hands-on lessons you can reuse." },
  opinions: { name: "Opinion", definition: "What leading people in AI think: essays, interviews and predictions." },
  trends: { name: "Trends", definition: "Patterns across the AI world: adoption, markets and how things are changing." },
  industry: { name: "Industry News", definition: "Funding, deals, people, partnerships, lawsuits and other company news." },
  policy: { name: "Policy & Regulation", definition: "AI laws, regulation, government policy and their effects." },
};

/** 主题分组（topics.json 的 groups）。 */
export const TOPIC_GROUP_EN: Record<string, { name: string; blurb: string }> = {
  company: { name: "Companies & Models", blurb: "Follow the key companies: model releases, product changes and moves" },
  field: { name: "Research Areas", blurb: "Go deep by area: agents, multimodal, embodied AI…" },
  genre: { name: "Content Types", blurb: "Browse by kind: new models, papers, tutorials, opinion…" },
};

/** 日报报头“N 个新模型”。 */
export const RELEASE_UNIT_EN = { one: "new model", many: "new models" };
