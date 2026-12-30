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

BugTriage AI uses a controlled LangGraph