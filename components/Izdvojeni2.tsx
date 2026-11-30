import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { getLocale, getDict, localeHref } from "@/lib/i18n";

function shuffle<T>(a: T[]): T[] { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }

const ITEMS = [
  { src: "/izdvojeni2/Vila_Iva_Banja_Vrujci.jpg", href: "/smestaj/vila-iva", alt: "Vila Iva Banja Vrujci" },
  { src: "/izdvojeni2/Vila_Ana_Banja_Vrujci.jpg", href: "/smestaj/vila-ana", alt: "Vila Ana Banja Vrujci" }
];

export default function Izdvojeni2() {
  noStore();
  const locale = getLocale();
  const t = getDict(locale);
  const items = shuffle(ITEMS);
  return (
    <section>
      <h2 className="text-2xl font-bold mb-4 text-slate-800 text-center">{t.common.topPonuda}</h2>
      <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
        {items.map((it) => (
          <Link key={it.alt} href={localeHref(it.href, locale)}
            className="block rounded-lg overflow-hidden shadow-sm hover:shadow-md transition ring-1 ring-slate-200">
            <img src={it.src} alt={it.alt} className="w-full h-auto object-cover" loading="lazy" />
          </Link>
        ))}
      </div>
    </section>
  );
}
