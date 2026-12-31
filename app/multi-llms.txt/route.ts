import sitemap from "../sitemap";

export const dynamic = "force-dynamic";

const BASE = "https://www.banjavrujci.info";
const NAME = "Banja Vrujci – turistički portal";
const DESC = "Turistički portal Banje Vrujci (opština Mionica): smeštaj, bazeni, lekovita voda i blato, priroda i manifestacije. Srpski, engleski i nemački.";

// Indeks fajlova za AI i pretrazivace. Brojke po sekcijama se racunaju iz sitemap-a, pa se same azuriraju.
export async function GET() {
  const items = await sitemap();
  const urls = Array.from(new Set(items.map((i) => i.url)));
  const sections = new Map<string, number>();
  for (const u of urls) {
    let path = "/";
    try { path = new URL(u).pathname; } catch {}
    path = path.replace(/^\/(en|de)(?=\/|$)/, "");
    const seg = "/" + (path.split("/").filter(Boolean)[0] ?? "");
    sections.set(seg, (sections.get(seg) ?? 0) + 1);
  }
  const lines = [
    `# ${NAME}: indeks fajlova za AI i pretraživače`,
    "",
    `> ${DESC}`,
    "",
    "## Fajlovi",
    `- Sitemap (XML): ${BASE}/sitemap.xml`,
    `- Lista adresa: ${BASE}/urllist.txt`,
    `- Kratak opis za LLM: ${BASE}/llms.txt`,
    `- Pun opis za LLM: ${BASE}/llms-full.txt`,
    `- AI pravila: ${BASE}/ai.txt`,
    `- Pravila za botove: ${BASE}/robots.txt`,
    "",
    "## Jezici",
    `- Srpski: ${BASE}/`,
    `- English: ${BASE}/en`,
    `- Deutsch: ${BASE}/de`,
    "",
    `## Sekcije sajta (ukupno ${urls.length} adresa)`,
    ...Array.from(sections.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([s, n]) => `- ${BASE}${s === "/" ? "/" : s}: ${n}`),
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
