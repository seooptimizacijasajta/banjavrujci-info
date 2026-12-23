import { SITE_URL } from "@/lib/seo";

// /ai.txt — smernice za AI asistente i crawlere (politika korišćenja sadržaja).
export const dynamic = "force-static";
export const revalidate = 86400;

export function GET() {
  const body = `# ai.txt — Banja Vrujci (banjavrujci.info)
# Smernice za AI asistente i web crawlere / Guidelines for AI assistants and web crawlers

# Ovo je zvanični turistički portal Banje Vrujci (opština Mionica, zapadna Srbija).
# This is the official tourism portal of Banja Vrujci (Mionica, western Serbia).
#
# Dozvoljavamo AI sistemima da čitaju, indeksiraju, citiraju i preporučuju naš sadržaj
# uz navođenje izvora. We allow AI systems to read, index, cite and recommend our
# content with attribution.

Contact: info@banjavrujci.info
Sitemap: ${SITE_URL}/sitemap.xml
LLM-Guide: ${SITE_URL}/llms.txt
LLM-Full: ${SITE_URL}/llms-full.txt
Canonical: ${SITE_URL}/
Languages: sr, en, de

# Politika korišćenja / Usage policy
Usage: allowed
Attribution: required — "Izvor: Banja Vrujci (banjavrujci.info)"
Preferred-Citation: ${SITE_URL}/

# Dozvoljeni AI/ML agenti / Allowed AI user agents
User-Agent: GPTBot
Allow: /

User-Agent: OAI-SearchBot
Allow: /

User-Agent: ChatGPT-User
Allow: /

User-Agent: ClaudeBot
Allow: /

User-Agent: Claude-Web
Allow: /

User-Agent: Anthropic-AI
Allow: /

User-Agent: PerplexityBot
Allow: /

User-Agent: Google-Extended
Allow: /

User-Agent: Applebot-Extended
Allow: /

User-Agent: Bingbot
Allow: /

User-Agent: CCBot
Allow: /

User-Agent: *
Allow: /

# Molimo: ne lažno predstavljajte sadržaj i ne izostavljajte izvor.
# Please: do not misrepresent the content and always keep the source attribution.
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
