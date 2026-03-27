import * as cheerio from "cheerio";

export interface Insight {
  text: string;
  source: string;
}

export interface ReviewQuestion {
  question_text: string;
  insights: Insight[];
}

export interface ImpactReview {
  employee_name: string;
  questions: ReviewQuestion[];
}

export function parseImpactReview(html: string): ImpactReview {
  const $ = cheerio.load(html);

  // Extract employee name from title "Manager review: Afaq Virk"
  const title = $("title").text().trim();
  const nameMatch = title.match(/Manager review:\s*(.+)/i);
  const employeeName = nameMatch?.[1]?.trim() ?? "Unknown";

  $("script, style, nav").remove();

  const mainText = $("main").text() || $("body").text();

  // The impact review page has questions with AI-generated insights
  // Questions are like "What's the evidence of X's impact..."
  // Each has insights with quoted text and "Source: Peer" / "Source: Self"
  const questions: ReviewQuestion[] = [];

  // Split by question patterns
  const questionPatterns = [
    /What's the evidence of .+?'s impact in the last term\? Be specific\./,
    /How did .+?'s use of AI contribute to their impact\?/,
    /What would unlock .+? to have even greater impact\?/,
    /.+ writes code in a way that is easy to understand/,
    /.+ upholds the bar through the quality/,
    /.+ takes responsibility for outcomes/,
    /.+ executes with speed/,
    /.+ constantly charges their trust battery/,
    /how hard would you fight to have .+ on the team/,
  ];

  // Extract insights by finding quoted text with source annotations
  const insightPattern =
    /["""]([^"""]+)["""]\s*Source:\s*(Peer|Self|Manager)/gi;
  const allInsights: Insight[] = [];
  let insightMatch;
  while ((insightMatch = insightPattern.exec(mainText)) !== null) {
    allInsights.push({
      text: insightMatch[1].trim(),
      source: insightMatch[2],
    });
  }

  // Group insights under question headers found in the text
  // For now, return all insights under a single question context
  if (allInsights.length > 0) {
    // Try to split by the known question headers
    const lines = mainText.split("\n").map((l) => l.trim());
    let currentQuestion: ReviewQuestion | null = null;

    for (const line of lines) {
      const isQuestion = questionPatterns.some((p) => p.test(line));
      if (isQuestion) {
        if (currentQuestion) questions.push(currentQuestion);
        currentQuestion = { question_text: line, insights: [] };
      }
    }
    if (currentQuestion) questions.push(currentQuestion);

    // Distribute insights to questions (simplified — assign all to matching context)
    if (questions.length > 0) {
      // Simple heuristic: distribute insights evenly across questions
      // In practice, we'd match by position in the HTML
      questions[0].insights = allInsights;
    } else {
      questions.push({
        question_text: "All review insights",
        insights: allInsights,
      });
    }
  }

  return { employee_name: employeeName, questions };
}
