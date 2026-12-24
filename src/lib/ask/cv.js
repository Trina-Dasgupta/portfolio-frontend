// The CV's text, as passages the assistant can quote. Update this when a new CV
// is uploaded. The phone number and email are left out on purpose, so the
// assistant can't hand them out; it points people to the contact page instead.
export const cvPassages = [
  {
    title: "Summary",
    core: true,
    text: "AI/ML Engineer with 4+ years building production AI systems: real-time voice agents, multi-agent workflows and RAG pipelines. Currently at Rezolve AI and previously a Team Lead, with a full-stack background that takes AI from prototype to production.",
  },
  {
    title: "Skills",
    core: true,
    text: `Voice AI: Pipecat, Deepgram (STT), ElevenLabs (TTS), WebRTC, RTVI, WebSocket streaming.
Agentic AI and LLMs: LangGraph, LangChain, CrewAI, MCP (FastMCP), LangSmith, tool calling, Anthropic, OpenAI, Gemini, Ollama, fine-tuning.
RAG and ML: Weaviate, Pinecone, ChromaDB, FAISS, embeddings, Scikit-learn, TensorFlow, NLP.
Backend and data: Python, FastAPI, Django, Node.js, NestJS, PostgreSQL, MongoDB, MySQL.
Frontend and DevOps: React, Next.js, TypeScript, Docker, AWS (S3, EC2), CI/CD, Git.`,
  },
  {
    title: "Rezolve AI",
    core: true,
    text: `AI/ML Engineer at Rezolve AI, March 2026 to present.
Built a real-time AI interview voice agent with Pipecat, Deepgram, ElevenLabs, WebRTC and RTVI, handling natural turn-taking and follow-ups.
Engineered an LLM pipeline that scores resumes against job descriptions, returning structured fit scores with reasoning.
Delivered a food-ordering voice agent covering menu discovery, add-to-cart, confirmation and payment via tool calling.
Built a hotel concierge voice agent with RAG-based FAQs on Weaviate for grounded answers on amenities and policies.
Lead the team's sprint planning, task allocation and code reviews; run client calls for requirements and demos.`,
  },
  {
    title: "Digital Aptech",
    core: true,
    text: `Team Lead and Senior Full Stack Developer at Digital Aptech Pvt Ltd, January 2023 to February 2026.
Promoted to Team Lead in January 2025; delivered 15+ production applications with a 40% team productivity gain.
Built a RAG tax advisory chatbot (LangChain, OpenAI) grounded in the client's proprietary documents.
Built agentic OCR review verification (LangGraph) and AI spam review detection for a business listing platform.
Delivered an events platform hosting 10,000+ events with face-scan entry, WebSockets and five payment gateways.
Employee of the Month, March 2023, for the Isuzu South Africa project.`,
  },
  {
    title: "Freelance",
    text: "Freelance Full Stack Developer, 2020 to 2022. Built an education platform serving 5,000+ CAT/MAT/GMAT students, plus CMS and test-prep sites.",
  },
  {
    title: "AI projects",
    text: `Blog Research Multi-Agent System (LangGraph, OpenAI, Gemini, Tavily): researches the live web and writes cited blog posts autonomously.
MCP Finance Tracker (FastMCP): MCP server with tools, resources and prompts for natural-language finance queries.
RAG Chatbot (LangChain, OpenAI, LangSmith): document Q&A with multi-turn memory and full tracing.
Structured-Output Fine-Tuning: tuned a pretrained model on healthcare and finance data to return a fixed format.`,
  },
  {
    title: "Education",
    text: "Master of Computer Applications (MCA), Indira Gandhi National Open University (IGNOU), 2024. B.Sc. in Physics, Chemistry and Mathematics, Surendranath College, 2019.",
  },
];
