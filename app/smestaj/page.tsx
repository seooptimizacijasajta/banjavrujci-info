import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/Card";
import ListingMap from "@/components/ListingMap";
import Sidebar from "@/components/Sidebar";
import SmestajSeo from "@/components/SmestajSeo";
import { getLocale, getDict, localeHref } from "@/lib/i18n";
import { localizeRows } from "@/lib/translations";
import { buildMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
function shuffle<T>(a: T[]): T[] { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }

export async function generateMetadata() {
  const locale = getLocale();
  const title = locale === "en"
    ? "Accommodation in Banja Vrujci — apartments, villas, rooms, hotels"
    : locale === "de"
    ? "Unterkünfte in Banja Vrujci — Apartments, Villen, Zimmer, Hotels"
    : "Smeštaj u Banji Vrujci — apartmani, vile, sobe, hoteli";
  const description = locale === "en"
    ? "Accommodation offer in Banja Vrujci: apartments, villas, rooms, houses, cabins, hotels and private accommodation."
    : locale === "de"
    ? "Unterkunftsangebot in Banja Vrujci: Apartments, Villen, Zimmer, Häuser, Blockhütten, Hotels und Privatunterkünfte."
    : "Ponuda smeštaja u Banji Vrujci: apartmani, vile, sobe, kuće, bungalovi, hoteli i privatni smeštaj.";
  return buildMeta({ title, description, basePath: "/smestaj", locale });
}
const CAT_TITLES: Record<string,string> = {
  apartmani:"Apartmani", vile:"Vile", sobe:"Sobe", kuce:"Kuće za odmor", bungalovi:"Brvnare i bungalovi",
  vikendice:"Vikendice", "privatni-smestaj":"Privatni smeštaj", hoteli:"Hoteli", konaci:"Konaci", "odmor-na-selu":"Odmor na selu"
};
const ORDER = ["apartmani","vile","privatni-smestaj","sobe","bungalovi","konaci","vikendice","kuce","hoteli","odmor-na-selu"];
export default async function Smestaj() {
  const locale = getLocale();
  const t = getDict(locale);
  const catTitle = (c: string) => (t.cats as Record<string,string>)[c] ?? CAT_TITLES[c] ?? c;
  const supabase = createClient();
  const { data: listingsRaw } = await supabase
    .from("listings").select("id,title,slug,category,excerpt,image_url,price_text,latitude,longitude,phone,viber,promo_tier")
    .eq("status","approved");
  const listings = await localizeRows("listing", listingsRaw || [], locale);
  const byCat: Record<string, any[]> = {};
  (listings||[]).forEach((l:any)=>{ (byCat[l.category] ||= []).push(l); });
  // Unutar svake kategorije: izdvojeni (featured) prvi, nasumično izmešani; zatim ostali, takođe izmešani.
  for (const c of Object.keys(byCat)) {
    const f = shuffle(byCat[c].filter((l:any)=>l.promo_tier==="featured"));
    const r = shuffle(byCat[c].filter((l:any)=>l.promo_tier!=="featured"));
    byCat[c] = [...f, ...r];
  }
  const cats = ORDER.filter(c=>byCat[c]?.length);
  // "Izdvojeni" (featured) blok u prva 2 reda, izmešan pri svakom učitavanju (kao na naslovnoj).
  const featured = shuffle((listings||[]).filter((l:any)=>l.promo_tier==="featured"));
  const markers = (listings||[]).filter((l:any)=>l.latitude&&l.longitude).map((l:any)=>({lat:l.latitude,lng:l.longitude,title:l.title,href:localeHref(`/smestaj/${l.slug}`, locale)}));
  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 py-6">
      <div className="min-w-0">
        <nav className="text-sm text-slate-500 mb-2"><Link href={localeHref("/", locale)} className="hover:text-brand">{t.nav.pocetna}</Link> / <span className="text-brand">{t.nav.smestaj}</span></nav>
        <h1 className="text-3xl font-bold mb-2">{t.common.smestajUBanji}</h1>
        <p className="text-slate-600 mb-6">{t.listing.smestajSubtitle.replace("{n}", String(listings?.length || 0))}</p>
        {markers.length>0 && (<div className="mb-8"><h2 className="text-xl font-bold mb-3">{t.listing.smestajNaMapi}</h2><ListingMap markers={markers} zoom={14} height="420px" /></div>)}
        {cats.length===0 && <p className="text-slate-600">{t.listing.nemaObjavljenih}</p>}
        {featured.length>0 && (
          <section className="mb-10">
            <h2 className="text-2xl font-bold mb-4">{t.common.izdvajamoZaVas}</h2>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{featured.map((l:any)=> <Card key={"feat-"+l.id} l={l} />)}</div>
          </section>
        )}
        <div className="space-y-10">
          {cats.map((c)=>(
            <section key={c}>
              <h2 className="text-2xl font-bold mb-4">{catTitle(c)} <span className="text-slate-400 text-lg">({byCat[c].length})</span></h2>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {byCat[c].map((l:any)=> <Card key={l.id} l={l} />)}
              </div>
            </section>
          ))}
        </div>
        <SmestajSeo locale={locale} />
      </div>
      <Sidebar />
    </div>
  );
}
