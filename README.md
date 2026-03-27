# mastery-mcp

MCP server for Shopify mastery review data. Pulls peer feedback, self-reflections, and impact review insights from talent.shopify.io — scoped to what you can see as a manager.

## Tools

| Tool | Description |
|---|---|
| `get_my_reports` | List your direct reports with employee IDs and links to their review resources |
| `get_peer_feedback` | Get aggregated peer feedback for a report (JSON API) |
| `get_self_reflection` | Get a report's self-reflection spotlights |
| `get_impact_review` | Get AI-generated insights and review questions for a report |

## Setup

```bash
# Clone and build
git clone https://github.com/shopify-playground/mastery-mcp
cd mastery-mcp && npm install && npm run build
```

## Auth

talent.shopify.io is behind Google IAP. You need to copy your IAP cookie from the browser:

1. Open https://talent.shopify.io in Chrome
2. DevTools (Cmd+Option+I) → Application → Cookies → talent.shopify.io
3. Copy the value of `__Host-GCP_IAP_AUTH_TOKEN_`

## Add to Claude Code

```bash
claude mcp add mastery-mcp \
  -e TALENT_IAP_COOKIE='<your_cookie_value>' \
  -- node /path/to/mastery-mcp/dist/index.js
```

## Usage

In Claude Code:

- "List my reports" → discovers employee IDs and review resource IDs
- "Get peer feedback for employee 36640" → returns all reviewer responses
- "Summarize all review inputs for my reports and help me draft impact assessments"

## Notes

- IAP cookies expire after ~1 hour — refresh from browser when needed
- Only reports with active review windows will have linked peer feedback / self-reflection / impact review resources
- Data access is scoped to your manager permissions on talent.shopify.io
