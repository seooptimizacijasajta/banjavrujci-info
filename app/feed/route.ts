import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-dynamic";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

// RSS 2.0 sa 20 najnovijih objavljenih članaka (srpski). Keširano 1h, pa baza ne dobija upit pri svakom otvaranju.
export async function GET() {
  const supabase = createClient();
  const { data: posts } = await supabase
    .from("posts")
    .select("slug,title,excerpt,published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(20);

  const rows = posts || [];
  const last = rows.find((p) => p.published_at)?.published_at;
  const items = rows
    .map((p) => {
      const url = `${SITE_URL}/blog/${p.slug}`;
      const date = p.published_at ? `<pubDate>${new Date(p.published_at).toUTCString()}</pubDate>` : "";
      return `<item><title>${esc(String(p.title || ""))}</title><link>${esc(url)}</link><guid isPermaLink="true">${esc(url)}</guid>${date}<description>${esc(String(p.excerpt || ""))}</description></item>`;
    })
    .join("");

  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>` +
    `<title>Banja Vrujci: novosti i vodiči</title><link>${SITE_URL}/blog</link>` +
    `<atom:link href="${SITE_URL}/feed" rel="self" type="application/rss+xml"/>` +
    `<description>Najnoviji članci i vodiči o Banji Vrujci, okolini i banjskom turizmu u Srbiji.</description><language>sr-RS</language>` +
    (last ? `<lastBuildDate>${new Date(last).toUTCString()}</lastBuildDate>` : "") +
    items +
    `</channel></rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400"
    }
  });
}
