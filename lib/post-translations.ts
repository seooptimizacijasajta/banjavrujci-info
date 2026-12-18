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

/** Jezici na kojima post stvarno postoji (SR uvek, EN/DE samo ako je telo prevedeno). Isto pravilo kao za noindex. */
export async function allPostLocales(): Promise<(postId: string) => Locale[]> {
  const supabase = createClient();
  const { data } = await supabase.from("post_translations").select("post_id,locale,content").in("locale", ["en", "de"]);
  const done = new Set((data || []).filter((t: any) => t.content && t.content.length >= 200).map((t: any) => `${t.post_id}:${t.locale}`));
  return (postId) => (["sr", "en", "de"] as Locale[]).filter((l) => l === "sr" || done.has(`${postId}:${l}`));
}
