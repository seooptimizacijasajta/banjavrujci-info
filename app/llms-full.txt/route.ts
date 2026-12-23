import { createClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/seo";

// /llms-full.txt — pun tekstualni sadržaj sajta (stranice + članci) za LLM-ove, HTML očišćen.
export const dynamic = "force-dynamic";

const U = (p: string) => SITE_URL + p;

function strip(html: string): string {
  return (html || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<img[^>]*>/gi, "")
    .replace(/<\/(h[1-6]|p|li|tr|div|section|blockquote|ul|ol|table)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&raquo;/g, "»")
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function GET() {
  const supabase = createClient();
  const [{ data: pages }, { data: posts }] = await Promise.all([
    supabase.from("pages").select("slug,title,content,meta_description").order("slug"),
    supabase.from("posts").select("slug,title,excerpt,content,published_at").eq("status", "published").order("published_at", { ascending: false }),
  ]);

  const out: string[] = [];
  out.push("# Banja Vrujci — kompletan sadržaj (llms-full)");
  out.push("");
  out.push("> Zvanični turistički portal Banje Vrujci (opština Mionica, zapadna Srbija): smeštaj, termalni bazeni, lekovita voda i blato, priroda, okolina, manifestacije i vodiči. Dostupno na srpskom (podrazumevano), engleskom (/en) i nemačkom (/de). Ovo je puna tekstualna verzija; sažeti indeks je na " + U("/llms.txt") + ".");
  out.push("");
  out.push(`Jezici: ${SITE_URL}/ (sr) · ${SITE_URL}/en (en) · ${SITE_URL}/de (de)`);
  out.push(`Kontakt: info@banjavrujci.info · +381 64 459 8778`);
  out.push("");

  if (pages && pages.length) {
    out.push("# Stranice");
    out.push("");
    for (const p of pages as any[]) {
      const text = strip(p.content || "");
      if (!text) continue;
      out.push(`## ${p.title}`);
      out.push(`URL: ${U(`/${p.slug}`)}`);
      if (p.meta_description) out.push(`Opis: ${String(p.meta_description).replace(/\s+/g, " ").trim()}`);
      out.push("");
      out.push(text);
      out.push("");
    }
  }

  if (posts && posts.length) {
    out.push("# Blog i vodiči");
    out.push("");
    for (const p of posts as any[]) {
      const text = strip(p.content || "");
      out.push(`## ${p.title}`);
      out.push(`URL: ${U(`/blog/${p.slug}`)}`);
      if (p.excerpt) out.push(`Sažetak: ${String(p.excerpt).replace(/\s+/g, " ").trim()}`);
      out.push("");
      if (text) out.push(text);
      out.push("");
    }
  }

  return new Response(out.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
