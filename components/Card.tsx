import Link from "next/link";
import Image from "next/image";
import CardContact from "@/components/CardContact";
import { getLocale, getDict, localeHref } from "@/lib/i18n";
const EXTRA_CATS: Record<string, Record<string, string>> = {
  konaci: { sr: "Konaci", en: "Lodges", de: "Gasthäuser" },
  "odmor-na-selu": { sr: "Odmor na selu", en: "Rural holiday", de: "Urlaub auf dem Land" },
};
export function Card({ l }: { l: any }) {
  const locale = getLocale();
  const t = getDict(locale);
  const catLabel = (t.cats as Record<string, string>)?.[l.category] ?? EXTRA_CATS[l.category]?.[locale] ?? EXTRA_CATS[l.category]?.sr ?? l.category;
  const featured = l.promo_tier === "featured" || l.promo_tier === "premium";
  const badge = locale === "en" ? "Recommended" : locale === "de" ? "Empfohlen" : "Preporučujemo";
  return (
    <div className={"rounded-xl shadow hover:shadow-md transition overflow-hidden flex flex-col " + (featured ? "bg-orange-50 ring-2 ring-orange-400" : "bg-white")}>
      <Link href={localeHref(`/smestaj/${l.slug}`, locale)} className="block">
        <div className="relative h-44 bg-slate-200">
          {featured && <span className="absolute top-2 left-2 z-10 bg-orange-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow">{badge}</span>}
          {l.image_url && <Image src={l.image_url} alt={l.title} fill className="object-cover" sizes="(max-width:640px) 100vw, (max-width:1280px) 50vw, 33vw" />}
        </div>
        <div className="p-4 pb-2">
          <div className="text-xs uppercase text-brand font-semibold">{catLabel}</div>
          <h3 className="font-semibold">{l.title}</h3>
          <p className="text-sm text-slate-600 line-clamp-2">{l.excerpt}</p>
          {l.price_text && <p className="text-sm font-semibold mt-2">{l.price_text}</p>}
        </div>
      </Link>
      {(l.phone || l.viber) && <div className="px-4 pb-4 mt-auto"><CardContact phone={l.phone} viber={l.viber} /></div>}
    </div>
  );
}
export default Card;
