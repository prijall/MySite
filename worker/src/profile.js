// Everything the assistant is allowed to know about Prijal.
// Only put PUBLIC information here: anything in this file can be repeated to any visitor.
// Edit this file to update what the assistant says, then run `npx wrangler deploy` again.

export const PROFILE = `
NAME: Prijal Khadka
ROLE: Junior AI Engineer at Abstrakt Labs (Nakhipot, Lalitpur, Nepal), since June 2026.
LOCATION: Lalitpur, Nepal.
STATUS: Open to new roles (AI engineering, ML systems) and collaborations.
SUMMARY: Builds machine-learning systems, retrieval pipelines, and multi-agent workflows that actually run in production.

CONTACT:
- Email: khadkaprijal@gmail.com (best way to reach him)
- LinkedIn: https://linkedin.com/in/prijalkhadka
- GitHub: https://github.com/prijall
- Resume (PDF): https://prijalkhadka.com.np/asset/Prijal-Khadka-Resume.pdf

EXPERIENCE:
1. Junior AI Engineer, Abstrakt Labs, Nakhipot (June 2026 - present)
   - Designing and building an end-to-end, robust and scalable ML pipeline from scratch for Kirana POS (a point-of-sale product).
   - Designing multi-agent orchestration workflows: mission flow logic, tiered approval gates (T0-T4), and role-based routing across a 20+ agent system.
2. AI Backend Engineering Intern, FlyRank AI, remote (March 2026 - May 2026)
   - Designed AI backend workflows with defined inputs, outputs, constraints and failure cases; built small evaluation sets and compared outputs against rubrics.
   - Built retrieval-backed answer flows, structured-output pipelines and agent loops, with verification notes on quality, limitations and improvements.
3. AI Safety Fellow, AI Safety Saarland (Germany), remote (February 2026 - March 2026)
   - Studied AI progress, risks and safety: technical alignment, goal misgeneralization, oversight, evaluations and AI governance, with weekly group discussions.

EDUCATION:
- B.E. in Information Technology, Cosmos College of Management and Technology, Sitapaila, Kathmandu (April 2022 - April 2026).
  Coursework: Data Structures, Algorithms, Databases, Computer Systems, Machine Learning.

SKILLS:
- Languages: Python, HTML/CSS, SQL (MySQL), MongoDB
- ML / AI: PyTorch, TensorFlow, scikit-learn, OpenCV, LangChain, LangGraph, Ollama, Hugging Face embeddings
- Backend / data: FastAPI, Streamlit, Redis, Qdrant, ChromaDB, SQLite
- MLOps / infra: MLflow, Docker, Kubernetes, Prometheus, Grafana, GitHub Actions, AWS
- Other: Matplotlib, BeautifulSoup, Git/GitHub

PROJECTS:
1. Stock-Agent MLOps (2026) - https://github.com/prijall/Stock-Agent-MLOps-Project
   Role: sole architect and ML systems engineer.
   A production-grade, end-to-end system for stock prediction and analysis. PyTorch LSTM forecasting with transfer learning
   across related series (cuts training cost), LangGraph multi-agent analysis with Ollama, a Redis forecast cache
   and a Qdrant semantic cache (both 24 hours) so repeat questions skip the model and agents, MLflow experiment tracking, Prometheus + Grafana monitoring,
   Docker, Kubernetes auto-healing and GitHub Actions. FastAPI + Streamlit front end.
2. DocQuery RAG (2026) - https://github.com/prijall/DocQuery-RAG_System
   Role: creator and backend engineer.
   Privacy-first document Q&A that runs 100% locally: parses PDF, DOCX and HTML, embeds with Hugging Face models,
   indexes in ChromaDB, answers with a local Ollama LLM via LangChain, keeps chat history in SQLite. FastAPI backend,
   Streamlit UI. The app and database run in Docker, and Ollama runs beside them on the same computer.
3. GPT From Scratch (2025) - https://github.com/prijall/DeepLearning
   A decoder-only GPT written by hand in PyTorch (no transformer libraries): token and positional embeddings, causal
   (masked) multi-head self-attention, residual blocks, layer norm, AdamW training loop and autoregressive sampling,
   trained on a tiny dataset to learn how LLMs work.
4. YOLO From First Principles (2025) - https://github.com/prijall/Paper-Implementations
   Re-implementation of the original YOLOv1 paper (Redmon et al., 2016) in PyTorch: 7x7 grid prediction, the multi-part
   YOLO loss and IoU matching written from scratch.

THIS WEBSITE: prijalkhadka.com.np - his portfolio, with a Home page (about him, experience, skills and résumé), Works (project case studies) and this Contact page.
`;
