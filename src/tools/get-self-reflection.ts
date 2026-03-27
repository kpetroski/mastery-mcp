import { z } from "zod";
import { fetchHtml } from "../client.js";
import { parseSelfReflection } from "../parsers/self-reflection.js";

export const getSelfReflectionSchema = z.object({
  self_reflection_id: z
    .number()
    .describe("Self-reflection ID from get_my_reports"),
});

export async function getSelfReflection(
  params: z.infer<typeof getSelfReflectionSchema>,
) {
  const html = await fetchHtml(
    `/review/self_reflections/${params.self_reflection_id}`,
  );
  return parseSelfReflection(html);
}
