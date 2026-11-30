import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { getLocale, getDict, localeHref } from "@/lib/i18n";

function shuffle<T>(a: T[]): T[] { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }

const ITEMS = [
  { src: "/izdvojeni/Vila_Jelena_Banja_Vrujci.jpg", href: "/smestaj/vila-jelena", alt: "Vila Jelena Banja Vrujci" },
  { src: "/izdvojeni/Vila_Sofija_Banja_Vrujci.jpg", href: "/smestaj/vila-sofija", alt: "Vila Sofija Banja Vrujci" },
  { src: "/izdvojeni/Brvnara_Vila_Petra_Banja_Vrujci.jpg", href: "/smestaj/pansion-sa-bazenom", alt: "Brvnara i Vila Petra Banja Vrujci" },
  { src: "/izdvojeni/Banja_Vrujci_Apartmani_Pakic.jpg", href: "/smestaj/apartmani-pakic", alt: "Apartmani Pakić Banja Vrujci" },
  { src: "/izdvojeni/Banja_Vrujci_Apartmani_Spa_Vrujci.jpg", href: "/smestaj/apartman-lux", alt: "Apartmani Spa Banja Vrujci" },
  { src: "/izdvojeni/apartmanibella.jpg", href: "/smestaj/apartmani-bella", alt: "Apartmani Bella Banja Vrujci" }
];

export default function Izdvojeni({ title }: { title?: string }) {
  noStore();
  const locale = getLocale();
  const t = getDict(locale);
  const heading = title ?? t.common.izdvajamoZaVas;
  const items = shuffle(ITEMS);
  return (
    <section>
      <h2 className="text-2xl font-bold mb-4 text-slate-800 text-center">{heading}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        {items.map((it) => (
          <Link key={it.href} href={localeHref(it.href, locale)}
            className="block rounded-lg overflow-hidden shadow-sm hover:shadow-md transition ring-1 ring-slate-200">
            <img src={it.src} alt={it.alt} className="w-full h-auto object-cover" loading="lazy" />
          </Link>
        ))}
      </div>
    </section>
  );
}
