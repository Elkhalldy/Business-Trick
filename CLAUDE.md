# CLAUDE.md — Business Trick Developer Handoff & Architecture Guide

## 1. Platform Overview
**Business Trick — Management Business Solution** is a full-stack bilingual (Arabic RTL-first / English) executive SaaS consulting, financial modeling, interactive learning, and AI Workforce blueprint platform built around the practical management methodology of **Ahmed Elkhaldy**.

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS v4 (Light-Mode-First with Dark Mode support via `@custom-variant dark`) + Recharts + Lucide Icons.
- **Backend:** Express (`server.ts`) running on port `3000` (dev with Vite middleware, prod serving `/dist`).
- **AI Engine (Current):** Server-side `@google/genai` (`gemini-4-hydrogen` for structured reasoning, multimodal file analysis, and Google Search/URL grounding; `gemini-3.8-flash-lite-tts` for Egyptian Arabic voiceovers).
- **Exports:** Client-side real binary exports in `src/services/exportEngine.ts`:
  - `.xlsx` (`xlsx`) with **live working Excel formulas** (`=SUM`, `=IF`, Reverse ROI, Market Reality Filter, Sales Capacity, CAC/LTV, Full P&L, Break-even, Cash Flow Trap, SPACE Matrix, Google Ads Media Plan, 90-Day Action Plan).
  - `.pptx` (`pptxgenjs`) branded with the Business Trick logo (`/assets/aistudio/LOGO_0a847a0b.jpeg`).
  - `.docx` (`docx`) bidirectional RTL Word execution reports.
  - Print-to-PDF via isolated RTL iframe with `Cairo` & `IBM Plex Sans Arabic`.

---

## 2. Directory Map
- `server.ts` — Express API proxy (`/api/ai/*`), file payload handling, JSON extraction, Google Search Grounding, and TTS audio synthesis.
- `src/config/businessTrickDNA.ts` — Brand config, 5 Context Profiles (`personal`, `micro_retail`, `startup`, `sme_corporate`, `turnaround`), core `DEFAULT_BUSINESS_TRICK_DNA`, and tone rules.
- `src/data/knowledgeBase.ts` — Pre-loaded Academy guides (`SWOT/TOWS/SPACE/KPIs`, `Corporate Budgeting`), 24 categorized Glossary terms, 18 Global Frameworks catalog, default case studies, and default Partner/Tax Invoice configs.
- `src/types/aiAgents.ts` — Strict TypeScript contracts for `BusinessContext`, `ConsultationResult`, `AgentBlueprint`, `AgentCapability`, `AutomationWebhook`, `AIWorkforcePlan`, `BudgetInputs`, `SwotState`, `ExportPayload`.
- `src/services/aiOrchestrator.ts` — Typed frontend client for all 12 `/api/ai/*` endpoints.
- `src/services/exportEngine.ts` — `.xlsx`, `.pptx`, `.docx`, and RTL PDF export engine.
- `src/services/paymentAdapter.ts` — Modular `PaymentAdapter` interface (`Paymob`, `Kashier`, `Tap`, `Paddle`) + electronic Tax Invoice PDF generator with Commercial Register & Tax Card.
- `src/context/AppContext.tsx` — Centralized state & `localStorage` persistence for Context Profiler, DNA, Academy Guides, Glossary, Objections Log, Bookings, and Automation Leads.

---

## 3. Migrating to Production (Claude API + Python/FastAPI + Database)
1. **API Layer (`server.ts` → Python FastAPI):**
   - Port each `/api/ai/*` endpoint in `server.ts` to a FastAPI router (`routers/ai_consultant.py`).
   - Keep the exact JSON response schemas documented in `server.ts` so `src/services/aiOrchestrator.ts` works with zero frontend changes.
   - To swap Gemini for **Anthropic Claude**, replace `ai.models.generateContent` calls with `anthropic.messages.create(model="claude-sonnet-4-...", system=system_instruction, messages=...)` and wire a web-search tool (Tavily/Brave/Perplexity) when `context.useLiveSearch` is `true`.
2. **Persistence (`localStorage` → PostgreSQL / Supabase / Firestore):**
   - Replace `localStorage` keys in `src/context/AppContext.tsx` (`bt_dna_prompt`, `bt_academy_guides`, `bt_glossary_terms`, `bt_objection_logs`, `bt_bookings`, `bt_auto_leads`) with REST/GraphQL endpoints backed by a relational DB.
3. **Production Payment Gateway (`src/services/paymentAdapter.ts`):**
   - Implement server-side checkout session initiation and HMAC webhook verification for Paymob / Kashier / Tap / Paddle inside `createPaymentAdapter`.
4. **Live AI Agent Wiring (`src/types/aiAgents.ts`):**
   - `AgentBlueprint.triggers` (`AutomationWebhook`) defines exact event triggers, source systems, payload fields, and target endpoints (`/api/webhooks/agents/*`) ready to bind to n8n, Make, Zapier, or LangGraph/CrewAI workers.

---

## 4. Non-Negotiable Product & Methodology Rules
- **NEVER mention "LinkedIn"** anywhere in the Glossary / Business Language Decoder UI or prompts.
- **Smart Academy Alert Banner:** Only display the Academy banner when `hasAcademyGuideForTool(toolName)` matches an active guide in `guides`. Otherwise recommend external books/articles/videos.
- **No Closed Tool Lists:** The AI Consultant and Free-Tool Launcher must always stay open to recommending/running any global management framework.
- **Light-Mode-First + Full Arabic RTL:** Keep Light Mode and Arabic RTL as defaults with instant Dark Mode and EN toggles.
