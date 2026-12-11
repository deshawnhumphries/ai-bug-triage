
import "server-only";

import {
  Annotation,
  StateGraph,
  START,
  END,
} from "@langchain/langgraph";

import type { BugReportInput } from "@/lib/validations/bug-report";
import type { AIAnalysisOutput } from "@/lib/validations/ai-analysis";

import { analyzeBugNode } from "@/lib/ai/graph/nodes";

const BugTriageStateAnnotation = Annotation.Root({
  bugReport: Annotation<BugReportInput>(),

  analysis: Annotation<AIAnalysisOutput | null>({
    reducer: (_current, update) => update,
    default: () => null,
  }),

  error: Annotation<string | null>({
    reducer: (_current, update) => update,
    default: () => null,
  }),
});

const workflow = new StateGraph(BugTriageStateAnnotation)
  .addNode("analyzeBug", analyzeBugNode)
  .addEdge(START, "analyzeBug")
  .addEdge("analyzeBug", END);

export const bugTriageGraph = workflow.compile();
