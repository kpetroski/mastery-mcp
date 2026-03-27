import * as cheerio from "cheerio";

export interface Report {
  employee_id: number;
  peer_feedback_url: string | null;
  self_reflection_id: number | null;
  impact_review_id: number | null;
}

export interface MyTeamResult {
  reports: Report[];
  window_id: number | null;
}

export function parseMyTeam(html: string): MyTeamResult {
  const $ = cheerio.load(html);

  // Extract window_id from any peer feedback link
  const windowMatch = $('a[href*="window_id="]')
    .first()
    .attr("href")
    ?.match(/window_id=(\d+)/);
  const windowId = windowMatch ? parseInt(windowMatch[1], 10) : null;

  // Each employee card has a block of links in sequence:
  //   quick_notes?employee_id=X, impact_reviews/Y/edit, peer_feedbacks/X/aggregated, self_reflections/Z
  // We walk through all links in order and group them by proximity to quick_notes links

  const allLinks = $("a[href]")
    .toArray()
    .map((el) => $(el).attr("href") ?? "");

  const reports: Report[] = [];
  let current: Report | null = null;

  for (const href of allLinks) {
    const employeeMatch = href.match(/quick_notes\?employee_id=(\d+)/);
    if (employeeMatch) {
      if (current) reports.push(current);
      current = {
        employee_id: parseInt(employeeMatch[1], 10),
        peer_feedback_url: null,
        self_reflection_id: null,
        impact_review_id: null,
      };
      continue;
    }

    if (!current) continue;

    const impactMatch = href.match(/impact_reviews\/(\d+)/);
    if (impactMatch) {
      current.impact_review_id = parseInt(impactMatch[1], 10);
      continue;
    }

    const peerMatch = href.match(
      /peer_feedbacks\/(\d+)\/aggregated/,
    );
    if (peerMatch) {
      current.peer_feedback_url = href.replace(/&amp;/g, "&");
      continue;
    }

    const selfMatch = href.match(/self_reflections\/(\d+)/);
    if (selfMatch) {
      current.self_reflection_id = parseInt(selfMatch[1], 10);
      continue;
    }
  }

  if (current) reports.push(current);

  return { reports, window_id: windowId };
}
