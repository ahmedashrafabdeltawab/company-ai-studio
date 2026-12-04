# 🏛️ Company AI Studio: a private AI workspace that runs inside the company

![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React%2019-20232A?logo=react&logoColor=61DAFB)
![Ollama](https://img.shields.io/badge/Ollama-local%20LLMs-000000?logo=ollama&logoColor=white)
![Models](https://img.shields.io/badge/models-qwen3%20·%20gemma3%20·%20bge--m3-6E56CF)
![Privacy](https://img.shields.io/badge/data-never%20leaves%20the%20office-0A7B61)
![Status](https://img.shields.io/badge/status-delivered%20to%20a%20client-brightgreen)
![Source](https://img.shields.io/badge/source-private%20(commercial)-lightgrey)

An AI workspace a company installs on its own machine or office server. Staff ask questions about the company's documents, drawings and archive in Arabic or English and get answers **with citations**. They can find a drawing by describing it, generate PowerPoint decks and analyse spreadsheets. Every model runs locally, so contracts, drawings and client files never leave the building.

### ▶️ [Open the live demo](https://ahmedashrafabdeltawab.github.io/company-ai-studio/) · 🎬 [Watch the 60-second film](https://ahmedashrafabdeltawab.github.io/company-ai-studio/media/company-ai-studio-teaser-720p.mp4)

> This repository is a **public showcase**. The source code is private because this is a commercial system delivered to a client. The live demo is the **real application interface**, built from the production frontend. Its answers were **recorded from a real local run** (Ollama on a laptop) over a synthetic architecture-firm archive. There is no server behind the demo: nothing you type leaves your browser, and actions that would change data are read-only. A live walkthrough of the full system is available on request.

[![Company AI Studio: search drawings by description](media/04_search_villa.jpg)](https://ahmedashrafabdeltawab.github.io/company-ai-studio/)

---

## What the company gets

| Area | What it does |
|---|---|
| **Chat with a private LLM** | Fast and Smart local models (`qwen3:8b` / `qwen3:14b`) chosen by the administrator. The server refuses any model that is not enabled. |
| **Company Knowledge** | Indexes the company file server (including a UNC share, read-only) and re-scans it on a schedule. Answers are grounded in the files and cite them as `[K1]`, `[K2]`; each citation opens the original at the cited page. |
| **Drawing Finder** | Finds drawings and renders **by description** ("the villa with the pool", "مسقط أفقي الدور الأرضي"). A local vision model (`gemma3:4b`) describes every preview and `bge-m3` embeddings match Arabic and English. |
| **Architecture formats** | AutoCAD **DWG** (text, dimensions, layers, blocks and a preview plot via LibreDWG), **Revit** RVT/RFA, **IFC** (storeys, spaces, materials), Lumion and SketchUp previews, plus PDF, Word, Excel and PowerPoint. |
| **Chat with a file** | Ask about one drawing or a selection of files; the scope is locked server-side and access is re-checked on every request. |
| **Presentations** | Brief → outline → an editable **PowerPoint** deck, in Arabic or English. |
| **Data analysis** | Upload a CSV or Excel file and get profiling, cleaning suggestions and charts. The AI proposes an operation and you approve it before it runs. |
| **AI assistants** | 268 specialist personas (the MIT-licensed *Agency Agents* library) running locally, with recommendations per industry. |
| **Accounts and permissions** | Users and groups with **folder-level access**, **access requests** with a reason and an expiry, approvals, and an audit log of sign-ins, searches, views and downloads. |

## Screens

| | |
|---|---|
| ![Grounded chat about a DWG drawing, with citations](media/11_chat_dwg.jpg) | ![DWG file drawer with extracted layers, text and preview](media/07_dwg_drawer.jpg) |
| **Grounded answer about a DWG drawing, with citations** | **What the system reads inside a DWG file** |
| ![Access requests waiting for an administrator](media/13_admin_requests.jpg) | ![An editable PowerPoint deck built locally](media/t53_pres_built.jpg) |
| **Access requests: approve, deny or let them expire** | **Brief → outline → editable PowerPoint** |

## Architecture

```
 React 19 + Vite · TypeScript · Arabic (RTL) / English · light & dark
                              │  same-origin /api · HttpOnly session cookie · CSRF origin check
 FastAPI ─► auth middleware (every API) ─► routers ─► services
   chat · documents · knowledge (indexer, BM25 + bge-m3 retrieval, vision index)
   presentations (python-pptx) · data (pandas) · research · assistants · admin · audit
                              │
 SQLite (WAL) · local file server / UNC share (read-only) · LibreDWG · Tesseract OCR (ar + en)
                              │
 Ollama: qwen3:8b (Fast) · qwen3:14b (Smart) · gemma3:4b (vision) · bge-m3 (embeddings)
```

**Engineering decisions**

- **Local only, by design.** No cloud AI calls. Every model is served by Ollama on the company's own hardware, and the installer picks a model profile that fits the machine.
- **Security built in from the start.** Every API needs a signed-in account (ASGI middleware), the first admin can only be created from the server itself, passwords use scrypt, session tokens are stored hashed in `HttpOnly; SameSite=Strict` cookies, and there is a lockout and a CSRF origin check. On the office network the app is served only over HTTPS.
- **Permissions are enforced on every retrieval path.** Search, browse, previews, downloads, citations and file chat all check the user's folder grants before a passage leaves the server, so the model never sees text the user is not allowed to open.
- **Honest answers.** When the files don't cover a question the answer says so, and every claim points to a cited passage.
- **Arabic first.** Arabic normalisation, an architecture glossary (واجهة, مسقط, قطاع …) that widens queries across Arabic and English, and real RTL in the interface.

## By the numbers

| | |
|---|---|
| Automated tests | **99 offline tests passing** (security, permissions, access requests, AEC formats, vision, file chat), plus 10 live tests against Ollama and a frontend type-check, build and vitest |
| Formats | DWG, DXF, RVT/RFA, IFC, Lumion and SketchUp previews, PDF, DOCX, XLSX, PPTX, CSV and images |
| Vision | 15 of 15 demo previews described (about 13 s each on a 4 GB laptop GPU); unnamed renders can be found by description in Arabic and English |
| Delivery | One button (`Company AI Studio.bat`) installs Python, pinned packages, Ollama, the models and OCR, verifies the downloads and starts the app. Office-network HTTPS mode, demo mode, and a release zip with no data or secrets |

## Films

- 🎬 [60-second teaser (720p)](https://ahmedashrafabdeltawab.github.io/company-ai-studio/media/company-ai-studio-teaser-720p.mp4)
- 🎞️ [Full film (720p)](https://ahmedashrafabdeltawab.github.io/company-ai-studio/media/company-ai-studio-film-720p.mp4)

## Author

**Ahmed Ashraf AbdelTawab**, AI Engineer
[Portfolio](https://ahmedashrafabdeltawab.github.io) · [LinkedIn](https://www.linkedin.com/in/ahmed-ashraf-ai) · [GitHub](https://github.com/ahmedashrafabdeltawab)

Also see [**Mudir OS**](https://github.com/ahmedashrafabdeltawab/mudir-os-ai-business-platform), an AI business operating system ([live demo](https://ahmedashrafabdeltawab.github.io/mudir-os-ai-business-platform/)).

© 2026 Ahmed Ashraf AbdelTawab. All rights reserved. See [LICENSE](LICENSE).
