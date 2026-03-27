#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

import {
  getPeerFeedbackSchema,
  getPeerFeedback,
} from "./tools/get-peer-feedback.js";
import { getMyReportsSchema, getMyReports } from "./tools/get-my-reports.js";
import {
  getSelfReflectionSchema,
  getSelfReflection,
} from "./tools/get-self-reflection.js";
import {
  getImpactReviewSchema,
  getImpactReview,
} from "./tools/get-impact-review.js";

const server = new McpServer({
  name: "mastery-mcp",
  version: "0.1.0",
});

server.tool(
  "get_my_reports",
  "List your direct reports with their employee IDs and links to peer feedback, self-reflections, and impact reviews for the current mastery cycle. Call this first to discover employee IDs for other tools.",
  getMyReportsSchema.shape,
  async () => {
    try {
      const result = await getMyReports();
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${(error as Error).message}` }],
        isError: true,
      };
    }
  },
);

server.tool(
  "get_peer_feedback",
  "Get aggregated peer feedback for a report. Returns all reviewer responses organized by question, including free-text answers and likert ratings. Use the employee_id from get_my_reports.",
  getPeerFeedbackSchema.shape,
  async (params) => {
    try {
      const result = await getPeerFeedback(
        getPeerFeedbackSchema.parse(params),
      );
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${(error as Error).message}` }],
        isError: true,
      };
    }
  },
);

server.tool(
  "get_self_reflection",
  "Get a report's self-reflection for the current mastery cycle. Returns their spotlights (what they did, impact, AI contribution). Use the self_reflection_id from get_my_reports.",
  getSelfReflectionSchema.shape,
  async (params) => {
    try {
      const result = await getSelfReflection(
        getSelfReflectionSchema.parse(params),
      );
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${(error as Error).message}` }],
        isError: true,
      };
    }
  },
);

server.tool(
  "get_impact_review",
  "Get the manager impact review form for a report, including AI-generated insights from peer feedback and self-reflections, and the review questions. Use the impact_review_id from get_my_reports.",
  getImpactReviewSchema.shape,
  async (params) => {
    try {
      const result = await getImpactReview(
        getImpactReviewSchema.parse(params),
      );
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (error) {
      return {
        content: [{ type: "text", text: `Error: ${(error as Error).message}` }],
        isError: true,
      };
    }
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mastery-mcp server started");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
