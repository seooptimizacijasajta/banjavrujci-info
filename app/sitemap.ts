import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { hreflangAlternates, localeUrl } from "@/lib/seo";
import type { Locale } from "@/lib/locale-path";
import { allPostLocales } from "@/lib/post-translations";

export const dynamic = "force-dynamic";

const LOCALES: Locale[] = ["sr", "en", "de"];
const CATS = ["apartmani", "vile", "privatni-smestaj", "sobe", "bungalovi", "vikendice", "konaci", "hoteli", "odmor-na-selu"];
const STATIC = ["/", "/smestaj", "/nekretnine", "/galerija", "/video", "/blog", "/manifestacije", "/info", "/kontakt", "/banja-vrujci", "/istakni-smestaj"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient();
  const [{ data: pages }, { data: listings }, { data: posts }, postLocales] = await Promise.all([
    supabase.from("pages").select("slug,updated_at").eq("status", "published"),
    supabase.from("listings").select("slug,updated_at").eq("status", "approved"),
    supabase.from("posts").select("id,slug,published_at").eq("status", "published"),
    allPostLocales()
  ]);

  // Putanja -> datum iz baze. Strane bez stvarnog datuma idu bez <lastmod>.
  const paths = new Map<string, string | null>();
  STATIC.forEach((p) => paths.set(p, null));
  CATS.forEach((c) => paths.set(`/smestaj/${c}`, null));
  const add = (path: string, lm?: string | null) => {
    if (!paths.get(path)) paths.set(path, lm || null);
  };
  (pages || []).forEach((p: any) => add(`/${p.slug}`, p.updated_at));
  (listings || []).forEach((l: any) => add(`/smestaj/${l.slug}`, l.updated_at));
  const localesFor = new Map<string, Locale[]>();
  (posts || []).forEach((p: any) => {
    add(`/blog/${p.slug}`, p.published_at);
    localesFor.set(`/blog/${p.slug}`, postLocales(p.id));
  });
  paths.delete("/video-galerija"); // preusmerava na /video

  // Svaka jezička verzija ima svoj <loc> i iste hreflang veze. Neprevedene (noindex) verzije se izostavljaju.
  return Array.from(paths).flatMap(([path, lm]) => {
    const locales = localesFor.get(path) || LOCALES;
    return locales.map((locale) => ({
      url: localeUrl(path, locale),
      ...(lm ? { lastModified: new Date(lm) } : {}),
      changeFrequency: "weekly" as const,
      alternates: { languages: hreflangAlternates(path, locales) }
    }));
  });
}
