import { z } from "zod";
import { fetchHtml } from "../client.js";
import { parseMyTeam } from "../parsers/my-team.js";

export const getMyReportsSchema = z.object({});

export async function getMyReports() {
  const html = await fetchHtml("/my_team");
  return parseMyTeam(html);
}
