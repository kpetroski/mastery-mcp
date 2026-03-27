import { z } from "zod";
import { fetchJson } from "../client.js";

export const getPeerFeedbackSchema = z.object({
  employee_id: z.number().describe("Employee ID from get_my_reports"),
  window_id: z
    .number()
    .default(70)
    .describe("Review window ID (70 = current cycle)"),
});

interface PeerFeedbackResponse {
  cycle: { id: string; name: string; window: string };
  employee: { employee_id: number; name: string };
  questions: Array<{
    question_id: string;
    question_text: string;
    responses: Array<{
      id: number;
      answer_value: number | null;
      answer_text: string | null;
      comment: string | null;
      reviewer: { employee_id: number; name: string };
    }>;
  }>;
}

export async function getPeerFeedback(
  params: z.infer<typeof getPeerFeedbackSchema>,
): Promise<PeerFeedbackResponse> {
  const path = `/review/peer_feedbacks/${params.employee_id}/aggregated.json?question_id=all&reviewer_id=all&window_id=${params.window_id}`;
  return fetchJson<PeerFeedbackResponse>(path);
}
