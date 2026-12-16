import Link from "next/link";
import { Card } from "@/components/Card";
import Hero from "@/components/Hero";
import Banners from "@/components/Banners";
import Izdvojeni from "@/components/Izdvojeni";
import Izdvojeni2 from "@/components/Izdvojeni2";
import CategoryRow from "@/components/CategoryRow";
import { createClient } from "@/lib/supabase/server";
import { getLocale, getDict, localeHref } from "@/lib/i18n";
import { localizeRows } from "@/lib/translations";

export const dynamic = "force-dynamic";

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default async function Home() {
  const locale = getLocale();
  const t = getDict(locale);
  const supabase = createClient();
  const { data: listings } = await supabase
    .from("listings")
    .select("id,title,slug,category,excerpt,price_text,promo_tier,image_url,phone,viber")
    .eq("status", "approved");
  const all = await localizeRows("listing", listings || [], locale);
  // "Izdvojeni" (promo_tier = "featured") uvek idu u prva 2 reda spiska (3-kol. mreža = 6 kartica),
  // nasumičnog redosleda pri svakom učitavanju; ostatak ponude ide za njima, takođe izmešan.
  const featured = shuffle(all.filter((l: any) => l.promo_tier === "featured"));
  const rest = shuffle(all.filter((l: any) => l.promo_tier !== "featured"));
  const listed = [...featured, ...rest];
  return (
    <div className="space-y-10">
      <Hero count={5} />
      <Banners />
      <Izdvojeni />
      <Izdvojeni2 />
      <CategoryRow />
      {listed.length > 0 && <ListSection title={t.common.smestajUBanji} items={listed} />}
      <div className="text-center"><Link href={localeHref("/smestaj", locale)} className="inline-block bg-brand text-white rounded px-6 py-3 font-semibold hover:bg-brand-dark">{t.common.pogledajSav}</Link></div>
      <SeoBlock t={t} locale={locale} />
    </div>
  );
}

function SeoBlock({ t, locale }: { t: any; locale: any }) {
  const s = t.seoHome;
  if (!s) return null;
  const hrefs = [
    "/smestaj",
    "/blog/banja-vrujci-smestaj-cene-2027",
    "/bazeni",
    "/lekovita-svojstva-banje",
    "/okolina-turisticke-atrakcije",
    "/blog/kako-doci-do-banje-vrujci-vodic-za-putnike"
  ];
  return (
    <section className="bg-white rounded-xl p-6 md:p-8 border border-slate-100">
      <h2 className="text-2xl font-bold mb-3">{s.h2}</h2>
      <p className="text-slate-700 leading-relaxed mb-3">{s.p1}</p>
      <p className="text-slate-700 leading-relaxed mb-5">{s.p2}</p>
      <h3 className="font-semibold mb-2">{s.factsTitle}</h3>
      <ul className="list-disc pl-6 space-y-1 text-slate-700 mb-5">
        {(s.facts || []).map((f: string, i: number) => <li key={i}>{f}</li>)}
      </ul>
      <h3 className="font-semibold mb-2">{s.exploreTitle}</h3>
      <div className="flex flex-wrap gap-2">
        {(s.exploreLinks || []).map((label: string, i: number) => (
          <Link key={i} href={localeHref(hrefs[i], locale)} className="text-sm bg-brand/10 text-brand rounded-full px-3 py-1 hover:bg-brand hover:text-white">{label}</Link>
        ))}
      </div>
    </section>
  );
}

function ListSection({ title, items }: { title: string; items: any[] }) {
  if (!items?.length) return null;
  return (
    <section>
      <h2 className="text-2xl font-bold mb-4">{title}</h2>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((l) => <Card key={l.id} l={l} />)}
      </div>
    </section>
  );
}
