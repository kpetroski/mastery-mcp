import * as cheerio from "cheerio";

export interface Spotlight {
  what: string;
  impact: string;
  ai_contribution: string;
}

export interface SelfReflection {
  employee_name: string;
  spotlights: Spotlight[];
}

export function parseSelfReflection(html: string): SelfReflection {
  const $ = cheerio.load(html);

  // Extract employee name from title "Afaq's self-reflection"
  const title = $("title").text().trim();
  const nameMatch = title.match(/(?:for|Review)\s+(.+)/i) ??
    title.match(/(.+?)(?:'s|&#39;s)\s+self-reflection/i);
  const employeeName = nameMatch?.[1]?.trim() ?? "Unknown";

  // Strip scripts and styles for text extraction
  $("script, style, nav").remove();

  const mainText = $("main").text() || $("body").text();

  // Parse spotlights — they follow a pattern of What/Impact/AI contribution sections
  const spotlights: Spotlight[] = [];
  const spotlightPattern =
    /Spotlight\s+\d+\s*What:\s*([\s\S]*?)Impact:\s*([\s\S]*?)AI contribution:\s*([\s\S]*?)(?=Spotlight\s+\d+|$)/gi;

  let match;
  while ((match = spotlightPattern.exec(mainText)) !== null) {
    spotlights.push({
      what: match[1].trim(),
      impact: match[2].trim(),
      ai_contribution: match[3].trim(),
    });
  }

  // Fallback: if regex didn't match, try a simpler extraction
  if (spotlights.length === 0) {
    const sections = mainText.split(/Spotlight\s+\d+/i).filter((s) => s.trim());
    for (const section of sections) {
      const whatMatch = section.match(/What:\s*([\s\S]*?)(?=Impact:|$)/i);
      const impactMatch = section.match(/Impact:\s*([\s\S]*?)(?=AI contribution:|$)/i);
      const aiMatch = section.match(/AI contribution:\s*([\s\S]*?)$/i);

      if (whatMatch || impactMatch) {
        spotlights.push({
          what: whatMatch?.[1]?.trim() ?? "",
          impact: impactMatch?.[1]?.trim() ?? "",
          ai_contribution: aiMatch?.[1]?.trim() ?? "",
        });
      }
    }
  }

  return { employee_name: employeeName, spotlights };
}
