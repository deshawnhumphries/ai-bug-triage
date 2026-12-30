# BugTriage AI

**AI-Powered Bug Report Triage and Ticket Management**

BugTriage AI is a full-stack, AI-native application that transforms incomplete software bug reports into structured, prioritized, developer-ready tickets.

It combines AI-assisted analysis with human review, helping engineering teams improve bug report quality and streamline their triage workflow.

[**Launch the BugTriage AI Live Demo →**](https://bugtriage-ai.vercel.app)

## Application Preview

![BugTriage AI Dashboard](public/images/dashboard.png)

## Key Features

- **Bug Report Submission:** Capture bug descriptions, expected and actual behavior, reproduction steps, environment details, and error messages.
- **AI-Powered Triage:** Analyze reports and recommend severity levels and bug categories.
- **Missing Information Detection:** Identify information that would help developers investigate and reproduce issues.
- **AI-Generated Suggestions:** Generate structured ticket titles, descriptions, and suggested reproduction steps based on supplied information.
- **Human-in-the-Loop Review:** Review and edit AI-generated recommendations before approving tickets.
- **Ticket Management:** Track tickets through New, Triaged, In Progress, Resolved, and Closed statuses.
- **Operational Dashboard:** View ticket metrics, severity distribution, category breakdowns, and recent activity.
- **Provider Abstraction:** Switch between a deterministic demo provider and an optional OpenAI provider.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, Next.js, TypeScript |
| Styling | Tailwind CSS, shadcn/ui |
| Backend | Next.js App Router, Route Handlers |
| AI Integration | LangChain.js, OpenAI |
| Workflow Orchestration | LangGraph.js |
| Database | PostgreSQL, Neon |
| ORM | Prisma |
| Validation | Zod |
| Testing | Vitest |
| Deployment | Vercel |

## AI Architecture

BugTriage AI uses LangGraph.js to orchestrate a controlled bug-analysis workflow.

The workflow consists of a single analysis node that:

1. Receives a submitted bug report.
2. Retrieves the configured AI provider.
3. Analyzes the report and generates triage recommendations.
4. Validates the result against a Zod schema.
5. Returns the structured analysis or captures an error.

The workflow uses a shared state containing the original bug report, analysis result, and any execution error.

### AI Provider Architecture

The application uses a provider abstraction to separate AI orchestration from the underlying model implementation.

Both providers implement the same `AIProvider` interface and return the same structured analysis type.

- **Demo Provider:** Deterministic, rule-based analysis that works without an external AI API key. Used by the public demo.
- **OpenAI Provider:** Uses LangChain.js and `gpt-4o-mini` to generate structured bug-triage recommendations.

The provider is selected through the `AI_PROVIDER` environment variable. This allows the application to switch between providers without changing the LangGraph workflow.

### Structured AI Analysis

The OpenAI integration uses LangChain's structured-output capabilities with a Zod schema.

The analysis includes recommendations such as:

- Bug severity and category
- Explanations for triage decisions
- Missing information
- Suggested ticket title and description
- Recommended reproduction steps
- Confidence information when available

The prompt is designed to minimize unsupported assumptions by instructing the model to distinguish missing information from known facts and avoid inventing technical details.

### Human-in-the-Loop Review

AI-generated recommendations are not automatically treated as final decisions.

Users can review and edit the analysis before approving it and creating a ticket. This keeps developers in control of the final triage outcome.

## Getting Started

### Prerequisites

- Node.js 24 or a compatible supported version
- npm
- PostgreSQL database (Neon recommended)
- OpenAI API key (optional; only needed for OpenAI mode)

### Installation

Clone the repository:

```bash
git clone https://github.com/deshawnhumphries/ai-bug-triage.git
cd ai-bug-triage
npm install
```

Create a local environment file:

```bash
cp .env.example .env
```

Configure your database connection strings in `.env`.

The default AI provider is `demo`, so an OpenAI API key is not required to run the application in demo mode.

### AI Provider Configuration

**Demo mode (default):**

```env
AI_PROVIDER="demo"
```

**OpenAI mode:**

```env
AI_PROVIDER="openai"
OPENAI_API_KEY="your-openai-api-key"
```

When using OpenAI mode, configure your API key in the server environment. Never expose it in client-side code or commit it to source control.

### Run Locally

```bash
npx prisma generate
npx prisma migrate deploy
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Engineering Highlights

- Provider abstraction for interchangeable AI implementations.
- LangGraph.js workflow orchestration.
- Structured LLM output with Zod validation.
- Human review and approval of AI-generated recommendations.
- Persistent PostgreSQL data with Prisma ORM.
- Server-side AI execution and API key handling.
- Automated tests with Vitest.
- Production deployment with Vercel and Neon PostgreSQL.

## Future Improvements

- Expand workflow orchestration with additional analysis and verification stages.
- Add evaluation datasets for measuring AI triage quality.
- Improve observability and AI execution metrics.
- Support additional AI providers.