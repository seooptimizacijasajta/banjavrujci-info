import { unstable_cache } from "next/cache";
import { createClient as createPlain } from "@supabase/supabase-js";
import { DB_TAG } from "@/lib/supabase/cached-fetch";
import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/locale-path";

const FIELDS = ["title", "excerpt", "content", "meta_title", "meta_description"] as const;

/** Merge blog-post translations (post_translations, keyed by uuid). Missing fields fall back to Serbian. */
export async function localizePosts<T extends { id: string }>(rows: T[] | null | undefined, locale: Locale): Promise<T[]> {
  const list = rows || [];
  if (locale === "sr" || list.length === 0) return list;
  const supabase = createClient();
  const { data } = await supabase
    .from("post_translations")
    .select("post_id,title,excerpt,content,meta_title,meta_description")
    .eq("locale", locale)
    .in("post_id", list.map((r) => r.id));
  const map: Record<string, any> = {};
  (data || []).forEach((t: any) => { map[t.post_id] = t; });
  return list.map((r: any) => {
    const tr = map[r.id];
    if (!tr) return r;
    const o: any = { ...r };
    for (const k of FIELDS) { if (tr[k] != null && tr[k] !== "") o[k] = tr[k]; }
    return o;
  });
}

export async function localizePost<T extends { id: string }>(row: T | null | undefined, locale: Locale): Promise<T | null | undefined> {
  if (locale === "sr" || !row) return row;
  const [r] = await localizePosts([row as any], locale);
  return (r as T) ?? row;
}

/** True ako je telo (content) ovog posta stvarno prevedeno na dati jezik (>=200 znakova).
 *  Za SR je uvek true. Koristi se da neprevedene EN/DE strane dobiju noindex. */
export async function postBodyTranslated(postId: string, locale: Locale): Promise<boolean> {
  if (locale === "sr") return true;
  const supabase = createClient();
  const { data } = await supabase
    .from("post_translations")
    .select("content")
    .eq("post_id", postId)
    .eq("locale", locale)
    .maybeSingle();
  return !!(data?.content && data.content.length >= 200);
}

/** Spisak "id:jezik" stvarno prevedenih članaka. Za ovo se čita ceo tekst svih prevoda (oko 1,6 MB),
 *  pa se pamti samo gotov spisak, jedan sat ili do sledećeg upisa u bazu. */
const translatedPosts = unstable_cache(
  async (): Promise<string[]> => {
    const db = createPlain(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
      auth: { persistSession: false },
      global: { fetch: (u, o) => fetch(u, { ...o, cache: "no-store" }) }
    });
    const { data: live, error } = await db.from("post_translations").select("post_id,locale,content").in("locale", ["en", "de"]);
    const data = error ? (await import("@/lib/supabase/copy/post_translations.json")).default : live;
    return (data || []).filter((t: any) => t.content && t.content.length >= 200).map((t: any) => `${t.post_id}:${t.locale}`);
  },
  ["translated-posts"],
  { revalidate: 3600, tags: [DB_TAG] }
);

/** Jezici na kojima post stvarno postoji (SR uvek, EN/DE samo ako je telo prevedeno). Isto pravilo kao za noindex. */
export async function allPostLocales(): Promise<(postId: string) => Locale[]> {
  const done = new Set(await translatedPosts().catch(() => [] as string[]));
  return (postId) => (["sr", "en", "de"] as Locale[]).filter((l) => l === "sr" || done.has(`${postId}:${l}`));
}
