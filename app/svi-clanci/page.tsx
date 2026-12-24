import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Sidebar from "@/components/Sidebar";
import { getLocale, getDict, localeHref } from "@/lib/i18n";
import { localeUrl, buildMeta } from "@/lib/seo";
import { localizePosts, allPostLocales } from "@/lib/post-translations";
import type { Locale } from "@/lib/locale-path";

export const dynamic = "force-dynamic";

const LOCALES: Locale[] = ["sr", "en", "de"];

const T: Record<Locale, { title: string; intro: string; pages: string; archive: string }> = {
  sr: {
    title: "Svi članci",
    intro:
      "Mapa sajta sa svim člancima, poređanim po godinama objave. Uz svaki naslov su i linkovi ka engleskoj (EN) i nemačkoj (DE) verziji teksta, tamo gde prevod postoji.",
    pages: "Glavne stranice",
    archive: "Arhiva članaka po godinama"
  },
  en: {
    title: "All articles",
    intro:
      "A site map with all articles, ordered by year of publication. Next to each title are links to the Serbian (SR) and German (DE) versions where a translation exists.",
    pages: "Main pages",
    archive: "Article archive by year"
  },
  de: {
    title: "Alle Artikel",
    intro:
      "Eine Sitemap mit allen Artikeln, nach Veröffentlichungsjahr geordnet. Neben jedem Titel stehen Links zur serbischen (SR) und englischen (EN) Version, sofern eine Übersetzung vorhanden ist.",
    pages: "Hauptseiten",
    archive: "Artikelarchiv nach Jahr"
  }
};

const STATIC_PAGES: { path: string; label: Record<Locale, string> }[] = [
  { path: "/", label: { sr: "Početna", en: "Home", de: "Startseite" } },
  { path: "/smestaj", label: { sr: "Smeštaj", en: "Accommodation", de: "Unterkunft" } },
  { path: "/bazeni", label: { sr: "Bazeni", en: "Pools", de: "Bäder" } },
  { path: "/galerija", label: { sr: "Galerija", en: "Gallery", de: "Galerie" } },
  { path: "/video", label: { sr: "Video", en: "Video", de: "Video" } },
  { path: "/blog", label: { sr: "Blog", en: "Blog", de: "Blog" } },
  { path: "/manifestacije", label: { sr: "Manifestacije", en: "Events", de: "Veranstaltungen" } },
  { path: "/o-banji", label: { sr: "O Banji Vrujci", en: "About Banja Vrujci", de: "Über Banja Vrujci" } },
  { path: "/kontakt", label: { sr: "Kontakt", en: "Contact", de: "Kontakt" } },
  { path: "/nekretnine", label: { sr: "Nekretnine", en: "Real estate", de: "Immobilien" } }
];

export async function generateMetadata() {
  const locale = getLocale();
  const tt = T[locale];
  return buildMeta({ title: `${tt.title} — Banja Vrujci`, description: tt.intro, basePath: "/svi-clanci", locale });
}

function CrossLinks({ path, locales, current }: { path: string; locales: Locale[]; current: Locale }) {
  const others = LOCALES.filter((l) => l !== current && locales.includes(l));
  if (others.length === 0) return null;
  return (
    <>
      {others.map((l) => (
        <span key={l}>
          {" · "}
          <Link href={localeHref(path, l)} className="text-xs text-slate-500 hover:text-brand uppercase">
            {l}
          </Link>
        </span>
      ))}
    </>
  );
}

export default async function SviClanci() {
  const locale = getLocale();
  const tt = T[locale];
  const supabase = createClient();
  const [{ data: postsRaw }, postLocalesFn] = await Promise.all([
    supabase.from("posts").select("id,slug,title,published_at").eq("status", "published").order("published_at", { ascending: false, nullsFirst: false }),
    allPostLocales()
  ]);
  const posts = await localizePosts(postsRaw as any[], locale);

  // Grupisanje po godini objave.
  const groups = new Map<string, any[]>();
  (posts || []).forEach((p: any) => {
    const yr = p.published_at ? new Date(p.published_at).getFullYear().toString() : "—";
    if (!groups.has(yr)) groups.set(yr, []);
    groups.get(yr)!.push(p);
  });
  const years = Array.from(groups.keys()).sort((a, b) => (a < b ? 1 : -1));

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 py-6">
      <article className="space-y-6 min-w-0">
        <nav className="text-sm text-slate-500">
          <Link href={localeHref("/", locale)} className="hover:text-brand">{getDict(locale).nav.pocetna}</Link>
        </nav>
        <h1 className="text-3xl font-bold">{tt.title}</h1>
        <p className="text-slate-700 leading-relaxed">{tt.intro}</p>

        <section>
          <h2 className="text-xl font-bold mb-3">{tt.pages}</h2>
          <ul className="space-y-1.5 text-slate-700">
            {STATIC_PAGES.map((sp) => (
              <li key={sp.path}>
                <Link href={localeHref(sp.path, locale)} className="text-brand hover:underline">{sp.label[locale]}</Link>
                <CrossLinks path={sp.path} locales={LOCALES} current={locale} />
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-3">{tt.archive}</h2>
          {years.map((yr) => (
            <div key={yr} className="mb-5">
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{yr}</h3>
              <ul className="space-y-1.5 text-slate-700">
                {groups.get(yr)!.map((p: any) => {
                  const locs = postLocalesFn(p.id);
                  return (
                    <li key={p.slug}>
                      <Link href={localeHref(`/blog/${p.slug}`, locale)} className="text-brand hover:underline">{p.title}</Link>
                      <CrossLinks path={`/blog/${p.slug}`} locales={locs} current={locale} />
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>

        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", position: 1, name: getDict(locale).nav.pocetna, item: localeUrl("/", locale) },
            { "@type": "ListItem", position: 2, name: tt.title, item: localeUrl("/svi-clanci", locale) }
          ]
        }) }} />
      </article>
      <Sidebar />
    </div>
  );
}
