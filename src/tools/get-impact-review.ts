import { z } from "zod";
import { fetchHtml } from "../client.js";
import { parseImpactReview } from "../parsers/impact-review.js";

export const getImpactReviewSchema = z.object({
  impact_review_id: z
    .number()
    .describe("Impact review ID from get_my_reports"),
});

export async function getImpactReview(
  params: z.infer<typeof getImpactReviewSchema>,
) {
  const html = await fetchHtml(
    `/review/impact_reviews/${params.impact_review_id}/edit`,
  );
  return parseImpactReview(html);
}
