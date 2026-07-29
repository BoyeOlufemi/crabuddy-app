# KaziCRA Assistant (CRABuddy)

A clinical-operations workflow prototype for Senior Clinical Research Associates (CRAs). It brings visit preparation, site logistics, activity evidence, time tracking, reporting, and bounded AI assistance into one operational workspace.

> **Status:** Internal/demo project. It is not validated for clinical use, is not a system of record, and must not be used to store PHI or production study data.

## The operational problem

CRA work is distributed across visit checklists, site logistics, follow-up actions, timesheets, and performance evidence. CRABuddy explores how those workflows can be expressed as a coherent, reviewable system rather than a collection of disconnected notes.

## Implemented capabilities

- Log professional wins with date, project, category, title, and impact
- Track time by project, activity type, hours, and notes
- Maintain site logistics such as parking, hotels, contacts, and access notes
- Schedule PSV, SIV, IMV, and COV visits
- Update visit checklists, ISF status items, progress, and completion state
- Upload supporting files to a local uploads directory
- Generate date-range performance dossiers in Markdown
- Produce visit-specific AI review prompts with explicit task constraints
- Offer a domain-limited CRABuddy information assistant with an offline fallback
- Store data in SQLite by default, with a PostgreSQL adapter option

## Architecture

- **Runtime:** Node.js and TypeScript
- **API:** Express REST endpoints
- **Validation:** Zod
- **Persistence:** SQLite locally or PostgreSQL via adapter
- **AI:** Google Gemini for visit-review analysis and the bounded product assistant
- **Uploads:** Multer and local filesystem storage
- **Frontend:** Static HTML interfaces served by Express

## Local setup

```bash
npm install
npm run dev
```

Optional environment variables:

```env
PORT=3000
GEMINI_API_KEY=your_key
DB_TYPE=sqlite
```

Use `DB_TYPE=postgres` only after configuring the PostgreSQL connection expected by the adapter. Without `GEMINI_API_KEY`, AI-dependent features return a fallback or unavailable-state response.

## Responsible-use boundaries

- Do not enter PHI, patient data, credentials, or confidential study records.
- The current prototype does not demonstrate HIPAA, GCP, 21 CFR Part 11, SOC 2, or other compliance validation.
- Local file uploads and sensitive logistics require authentication, access control, encryption, retention rules, and audit logging before real-world use.
- AI outputs are decision support only and require qualified human review.
- Generated reports and review suggestions are not monitoring conclusions, source-document verification, or regulatory records.

## Production roadmap

1. Add authenticated organizations, roles, and per-study authorization.
2. Replace local uploads with encrypted object storage and retention controls.
3. Add audit events, approval gates, structured error handling, and observability.
4. Define a strict non-PHI data model and automated input safeguards.
5. Add unit, integration, security, and workflow-acceptance tests.
6. Validate requirements with clinical-operations stakeholders before deployment.

## Why I built it

CRABuddy demonstrates my approach to AI automation: start with the business process, make the workflow and data model explicit, constrain the AI's role, and preserve human accountability at consequential decisions.
