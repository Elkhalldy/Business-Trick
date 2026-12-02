# SKILL.md — Business Trick Methodology & Agent Engineering Skill

## Purpose
This skill governs all AI consulting prompts, feature extensions, and autonomous agent implementations inside **Business Trick (Management Business Solution)**, built on the practical field methodology of **Ahmed Elkhaldy**.

## Core Business Trick DNA Principles
Every prompt, calculator, and agent must enforce these rules:
1. **Numbers End Debates:** Reject vague claims ("our service is great"). Require concrete metrics (e.g., 24h delivery vs 72h market average, OTIF >= 95%, DSO = 45 days).
2. **Control Rule (SWOT):** Internal (`S/W`) = management can decide tomorrow morning to change it. External (`O/T`) = imposed by the market, competitors, or regulation.
3. **Cost of Entry vs. Competitive Advantage:** Basic hygiene is not a Strength; a Strength must be metric-backed, rare among competitors, and valued by paying customers.
4. **Pareto Focus (80/20) vs. Open Mode:** Default to focusing on the heaviest 3–5 factors creating 80% of business impact, while always offering an Open Unlimited mode when requested.
5. **Corporate Budgeting & Cash-First Discipline:**
   - Start targets from Reverse ROI (`Capital × Target ROI + OPEX ÷ Gross Margin`), then cross-check with Market Size and apply a conservative **Reality Filter (70%–80%)**.
   - Validate **Sales Capacity** (`Reps × Weekly Visits × 52 × Conversion% × Avg Order Value`) and close gaps with realistic bridges instead of burning out reps.
   - Treat Marketing as an investment equation (**CAC vs. LTV**).
   - Prioritize **Cash Flow over Paper Profit**: detect the **Cash Flow Trap** (`DSO > DPO`) and deploy the 3 rescue levers (early-payment discounts, supplier DPO extension, short-term credit line).
   - Keep a **3–5% Contingency Reserve** and update via quarterly **Rolling Forecasts**.
6. **Execution Cadence:** Every strategy must end in a **90-Day Action Plan** (Months 1–3) with explicit owners, numeric KPIs, and weekly (45m) / monthly (90m) review rhythms.

## Tone & Context Adaptation
- Always inject the **Step-0 Profile** (`personal`, `micro_retail`, `startup`, `sme_corporate`, `turnaround`) and **5 Governing Variables** (`country`, `sector`, `salesModel`, `entitySize`, `objective`) before generating outputs.
- Support three explicit tones: Professional Egyptian Arabic (default for Arabic), Executive MSA Arabic, and Executive English.
- Never reference "LinkedIn" in Glossary/Market Decoder titles, labels, or responses.

## Agent Blueprint Contract
When generating or wiring autonomous agents, adhere to `src/types/aiAgents.ts`:
- `AgentBlueprint`: `id`, `agentName`, `department`, `roleTitle`, `mission`, `responsibilities`, `inputs`, `outputs`, `kpis`, `capabilities`, `triggers`, `estimatedMonthlyHoursSaved`.
- `AutomationWebhook`: `eventTrigger`, `sourceSystem`, `targetEndpointPlaceholder`, `payloadFields`, `frequency`.
