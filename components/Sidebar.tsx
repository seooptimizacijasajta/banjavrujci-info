import Link from "next/link";
import Image from "next/image";
import { unstable_noStore as noStore } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getLocale, getDict, localeHref } from "@/lib/i18n";
import { localizeRows } from "@/lib/translations";

export default async function Sidebar() {
  noStore();
  const locale = getLocale();
  const t = getDict(locale);
  const supabase = createClient();
  const { data: all } = await supabase.from("listings")
    .select("id,slug,title,category,image_url,promo_tier").eq("status", "approved");
  const list = await localizeRows("listing", all || [], locale);
  const shuffle = <T,>(a: T[]): T[] => [...a].sort(() => Math.random() - 0.5);
  const featured = shuffle((list as any[]).filter((l) => l.promo_tier === "featured"));
  const rest = shuffle((list as any[]).filter((l) => l.promo_tier !== "featured"));
  const restTitle = locale === "en" ? "Other accommodation" : locale === "de" ? "Weitere Unterkünfte" : "Ostali smeštaj";
  const EXTRA_CATS: Record<string, Record<string, string>> = {
    konaci: { sr: "Konaci", en: "Lodges", de: "Gasthäuser" },
    "odmor-na-selu": { sr: "Odmor na selu", en: "Rural holiday", de: "Urlaub auf dem Land" },
  };
  const catLabel = (c: string) => (t.cats as Record<string, string>)?.[c] ?? EXTRA_CATS[c]?.[locale] ?? EXTRA_CATS[c]?.sr ?? c;

  const Item = (l: any) => (
    <Link key={l.slug} href={localeHref(`/smestaj/${l.slug}`, locale)} className="flex gap-3 items-center group">
      <div className="relative w-16 h-14 rounded bg-slate-200 overflow-hidden shrink-0">
        {l.image_url && <Image src={l.image_url} alt={l.title} fill className="object-cover" sizes="64px" />}
      </div>
      <div className="text-sm">
        <div className="font-semibold group-hover:text-brand leading-tight">{l.title}</div>
        <div className="text-xs text-slate-500 uppercase">{catLabel(l.category)}</div>
      </div>
    </Link>
  );

  return (
    <aside className="space-y-6">
      {featured.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <h3 className="font-bold mb-3">{t.common.izdvojeniSmestaj}</h3>
          <div className="space-y-3">{featured.map((l) => Item(l))}</div>
        </div>
      )}

      {rest.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm p-4">
          <h3 className="font-bold mb-3">{restTitle}</h3>
          <div className="space-y-3">{rest.map((l) => Item(l))}</div>
          <Link href={localeHref("/smestaj", locale)} className="block mt-3 text-sm text-brand font-semibold">{t.common.savSmestaj} →</Link>
        </div>
      )}

      <Link href={localeHref("/kontakt", locale)} className="block bg-brand text-white rounded-xl p-4 text-center font-semibold hover:bg-brand-dark">{t.common.kontakt}</Link>
      <div className="text-[11px] text-slate-400 leading-relaxed">
        <a href="https://www.optimizacijasajta.org/" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">SEO optimizacija sajta</a>
        {" "}
        <a href="https://www.banjavrujci.eu/" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">banjavrujci.eu</a>
        {" · "}
        <a href="https://www.banja-vrujci.net/" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">smeštaj u Banji Vrujci</a>
        {" · "}
        <a href="https://www.banja-vrujci.org/" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">apartmani u Banji Vrujci</a>
        {" · "}
        <a href="https://www.banja-vrujci.co.rs/" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">Banja Vrujci</a>
        {" · "}
        <a href="https://www.vrujci.org/" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">Banja Vrujci smeštaj</a>
        {" · "}
        <a href="https://www.banjavrujci.biz/" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">Banja Vrujci apartmani</a>
        {" · "}
        <a href="https://www.divcibare.org.rs/divcibare-smestaj" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">Divčibare smeštaj</a>
        {" · "}
        <a href="https://www.izradasajta.rs" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">Izrada sajtova</a>
        {" · "}
        <a href="https://www.izradasajta.rs" target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">Web hosting</a>
      </div>
    </aside>
  );
}
