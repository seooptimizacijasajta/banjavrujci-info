import Link from "next/link";
import Image from "next/image";
import CardContact from "@/components/CardContact";
import { getLocale, localeHref } from "@/lib/i18n";
export function Card({ l }: { l: any }) {
  const locale = getLocale();
  const featured = l.promo_tier === "featured" || l.promo_tier === "premium";
  const badge = locale === "en" ? "Featured" : locale === "de" ? "Empfohlen" : "Izdvojeno";
  return (
    <div className={"rounded-xl shadow hover:shadow-md transition overflow-hidden flex flex-col " + (featured ? "bg-brand/5 ring-1 ring-brand/40" : "bg-white")}>
      <Link href={localeHref(`/smestaj/${l.slug}`, locale)} className="block">
        <div className="relative h-44 bg-slate-200">
          {featured && <span className="absolute top-2 left-2 z-10 bg-brand/90 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm">{badge}</span>}
          {l.image_url && <Image src={l.image_url} alt={l.title} fill className="object-cover" sizes="(max-width:640px) 100vw, (max-width:1280px) 50vw, 33vw" />}
        </div>
        <div className="p-4 pb-2">
          <div className="text-xs uppercase text-brand font-semibold">{l.category}</div>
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
