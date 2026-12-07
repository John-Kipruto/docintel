<div align="center">
  <!-- Add the supplied thumbnail to assets/readme/docintel_neon_document_intelligence.png before publishing. -->
  <img src="assets/readme/docintel_neon_document_intelligence.png" alt="DocIntel project concept banner" width="100%" />
  <br /><br />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" />
  <img alt="NestJS" src="https://img.shields.io/badge/NestJS-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" />
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img alt="pgvector" src="https://img.shields.io/badge/pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" />
  <img alt="OpenAI" src="https://img.shields.io/badge/OpenAI-412991?style=for-the-badge&logo=openai&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" />
  <h1>DocIntel | AI Document Intelligence</h1>
  <p>A TypeScript document retrieval application with workspace-scoped vector search, optional LLM generation and human review.</p>
  <p><a href="https://github.com/John-Kipruto">John Kipruto</a> · Software Engineering Portfolio</p>
</div>

## 📋 Table of Contents

1. [Introduction](#introduction)
2. [Tech Stack](#tech-stack)
3. [Features](#features)
4. [Architecture](#architecture)
5. [Quick Start](#quick-start)
6. [Demo Walkthrough](#demo-walkthrough)
7. [Testing](#testing)
8. [Deployment](#deployment)
9. [Project Status](#project-status)
10. [Assets](#assets)
11. [Author](#author)

## ✨ <a id="introduction"></a>Introduction

A TypeScript document retrieval application with workspace-scoped vector search, optional LLM generation and human review.

This project explores practical software engineering decisions using a TypeScript-first stack. It is part of a four-project engineering portfolio covering financial systems, SaaS, applied AI and real-time logistics.

## ⚙️ <a id="tech-stack"></a>Tech Stack

- **Next.js** — React framework for the web interface and routing.
- **NestJS** — Node.js framework for the REST API and application services.
- **TypeScript** — Shared typed language across the application.
- **PostgreSQL** — Relational persistence and transactional integrity.
- **pgvector** — Vector storage and similarity queries.
- **OpenAI** — Optional model-generated embeddings and answers.
- **Docker** — Repeatable local service orchestration with Compose.

## 🔋 <a id="features"></a>Features

- **Document ingestion:** Accept size-limited text and split it into overlapping passages.
- **Vector search:** Persist embeddings in PostgreSQL with pgvector.
- **Local retrieval:** Use hashed-token vectors and extractive responses without API credentials.
- **Optional RAG:** Use provider embeddings and model-generated answers with retrieved context.
- **Source passages:** Inspect the passages associated with each answer.
- **Human review:** Store answer history and review decisions within the workspace.
- **Evaluation and classification:** Use token-recall evaluation and rule-based document classification.

## 🏗️ <a id="architecture"></a>Architecture

```text
Next.js --> NestJS --> Chunking / embeddings --> PostgreSQL + pgvector --> Retrieval --> Optional LLM --> Review.
```

```text
api/          # NestJS API and domain logic
web/          # Next.js web application
examples/     # Sample text documents
db/           # Database initialization SQL
compose.yaml  # Local services
.env.example  # Configuration template
```

## 🤸 <a id="quick-start"></a>Quick Start

**Prerequisites:** [Node.js](https://nodejs.org/) 22+, npm and [Git](https://git-scm.com/). Install [Docker](https://docs.docker.com/get-docker/) with Compose.

Open this project directory after extracting the suite or cloning your repository.

```bash
cp .env.example .env
```

On PowerShell, use `Copy-Item .env.example .env`.

**Environment configuration**

```env
DB_PASSWORD=replace-with-a-strong-url-safe-password
JWT_SECRET=replace-with-at-least-32-random-characters
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
EMBEDDING_MODEL=text-embedding-3-small
```

Replace placeholder credentials before starting. Keep `.env` out of version control. Use a URL-safe database password or encode it correctly in the connection string.

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f api
```

Open [http://localhost:3400](http://localhost:3400).

API base: `http://localhost:3401/api`. Check readiness with `curl http://localhost:3401/api/health`. Register through the web interface. Stop with `docker compose down` (retains database volumes).

## 🎯 <a id="demo-walkthrough"></a>Demo Walkthrough

Register a workspace and ingest the text in `examples/leave-policy.txt`. Ask “How many annual leave days?” Inspect the source passages, search, classify, review and evaluate an answer. Start in local mode before enabling provider calls.

**API reference** (all routes under `/api`; protected routes require a bearer token).

| Method | Path |
| --- | --- |
| GET | `/health` |
| POST | `/register` |
| POST | `/login` |
| GET | `/documents` |
| POST | `/documents` |
| POST | `/search` |
| POST | `/ask` |
| GET | `/answers` |
| POST | `/classify` |
| POST | `/reviews` |
| GET | `/reviews` |
| POST | `/evaluate` |
| GET | `/audit` |

## 🧪 <a id="testing"></a>Testing

```bash
cd api
npm install
npm test
npm run build
```

From the project root, within the original suite, run `node ../scripts/smoke.mjs docintel` after services start. This shared script is not part of an independently extracted project unless copied with it.

## 🚀 <a id="deployment"></a>Deployment

Host the NestJS API and its backing services on a Docker VPS or a compatible managed platform. Keep databases and internal services private; expose only the API behind HTTPS. Configure strong secrets, backups, rate limits and allowed origins.

For Vercel, select `web` as the project root and set `API_INTERNAL_URL` to the public HTTPS API **origin**, without `/api`. The existing Next.js rewrite adds `/api` automatically. Set the backend `CORS_ORIGINS` to the appropriate web origins.

## 🚧 <a id="project-status"></a>Project Status

Text-only synchronous ingestion. PDF/DOCX parsing, OCR, agents, usage accounting and document-level ACLs are not included. Local vectors are lexical, not semantic. Token recall is not factual accuracy. Switching embedding models requires a migration or a fresh disposable database. Never send unauthorized text to external providers.

Full dependency-backed builds and end-to-end deployment were not verified during initial assembly. Run the tests and validate the deployed flows before treating this as a public demo.

## 🖼️ <a id="assets"></a>Assets

The hero image is a conceptual product illustration, not a captured application screenshot. Place the previously generated `docintel_neon_document_intelligence.png` in `assets/readme/` in the repository. Replace it with real screenshots when available.

## 👨‍💻 <a id="author"></a>Author

**John Kipruto** — Software Engineer · [GitHub](https://github.com/John-Kipruto)

README layout inspired by [Recurrly](https://github.com/adrianhajdin/react-native-recurrly).
