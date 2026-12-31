import { revalidateTag, unstable_cache } from "next/cache";
import { answerFromCopy } from "@/lib/supabase/copy";

/**
 * Javni sadržaj (strane, smeštaj, blog, prevodi) se menja retko, a stranice se otvaraju stalno.
 * Zato se odgovori baze za neprijavljene posetioce čuvaju jedan sat, umesto da svaka poseta
 * ponovo vuče iste podatke. Prijavljeni vlasnici i admin uvek čitaju direktno iz baze.
 * Svaki upis preko sajta odmah prazni ovaj keš.
 */
export const DB_TAG = "db";
const HOUR = 3600;
const KEY_HEADERS = ["accept", "accept-profile", "prefer", "range", "range-unit"];

type Saved = { status: number; body: string; type: string; range: string };

export const cachedFetch: typeof fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const method = (init?.method || "GET").toUpperCase();
  if (method !== "GET" || !url.includes("/rest/v1/")) return writeFetch(input, init);
  const headers = new Headers(init?.headers);
  // U keš ide samo ono što vidi svaki posetilac, nikad odgovor za prijavljenog korisnika.
  if (headers.get("authorization") !== `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`) return writeFetch(input, init);
  const key = [url, ...KEY_HEADERS.map((h) => headers.get(h) || "")];
  const load = unstable_cache(
    async (): Promise<Saved> => {
      const r = await fetch(url, { ...init, signal: undefined, cache: "no-store" });
      // Pamti se samo pravi odgovor (406 znači "nema takvog reda"). Greška ne sme u keš.
      if (!r.ok && r.status !== 406) throw new Error(`db ${r.status}`);
      return { status: r.status, body: await r.text(), type: r.headers.get("content-type") || "application/json", range: r.headers.get("content-range") || "" };
    },
    ["db", ...key],
    { revalidate: HOUR, tags: [DB_TAG] }
  );
  let s: Saved;
  try {
    s = await load();
  } catch {
    // Baza ne radi ili je ograničena: strana se prikazuje iz rezervne kopije sadržaja.
    const copy = await answerFromCopy(url, headers).catch(() => null);
    return copy || fetch(input, { ...init, cache: "no-store" });
  }
  const out = new Headers({ "content-type": s.type });
  if (s.range) out.set("content-range", s.range);
  return new Response(s.status === 204 ? null : s.body, { status: s.status, headers: out });
};

/** Čitanje bez keša; posle uspešnog upisa u bazu prazni keš javnih strana. */
export const writeFetch: typeof fetch = async (input, init) => {
  const r = await fetch(input, { ...init, cache: "no-store" });
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const method = (init?.method || "GET").toUpperCase();
  if (r.ok && method !== "GET" && method !== "HEAD" && url.includes("/rest/v1/") && !url.includes("/contact_messages")) {
    try { revalidateTag(DB_TAG); } catch {}
  }
  return r;
};
