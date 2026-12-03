import Link from "next/link";
import Image from "next/image";
import Sidebar from "@/components/Sidebar";
import { getLocale, getDict, localeHref } from "@/lib/i18n";
import { buildMeta } from "@/lib/seo";

const TEL = "+381644598778";
const WA = "https://wa.me/381644598778";
const VIBER = "viber://chat?number=%2B381644598778";

export async function generateMetadata() {
  const locale = getLocale();
  const title = locale === "en"
    ? "Advertise with us — feature your accommodation | Banja Vrujci"
    : locale === "de"
    ? "Werben Sie bei uns — heben Sie Ihre Unterkunft hervor | Banja Vrujci"
    : "Istakni svoj smeštaj — oglašavanje | Banja Vrujci";
  const description = locale === "en"
    ? "Feature your accommodation on the Banja Vrujci portal: top placement, banners, three languages, full profile with photos, video, map and contact. Get in touch."
    : locale === "de"
    ? "Heben Sie Ihre Unterkunft auf dem Portal Banja Vrujci hervor: Top-Platzierung, Banner, drei Sprachen, vollständiges Profil mit Fotos, Video, Karte und Kontakt. Melden Sie sich."
    : "Istaknite svoj smeštaj na portalu Banja Vrujci: izdvojeno mesto, baneri, tri jezika, kompletan profil sa slikama, videom, mapom i kontaktom. Javite nam se.";
  return buildMeta({ title, description, basePath: "/istakni-smestaj", locale });
}

export default function IstakniSmestaj() {
  const locale = getLocale();
  const t = getDict(locale);
  const L = (sr: string, en: string, de: string) => (locale === "en" ? en : locale === "de" ? de : sr);

  const benefits: [string, string, string][] = [
    [
      "Izdvojeno mesto u prva dva reda — na naslovnoj i u kategoriji, uz rotaciju, pa svi izdvojeni objekti dobijaju jednak prikaz.",
      "Featured placement in the top two rows — on the home page and in the category, with rotation, so every featured property gets equal exposure.",
      "Hervorgehobene Platzierung in den oberen zwei Reihen — auf der Startseite und in der Kategorie, mit Rotation, sodass jede hervorgehobene Unterkunft gleich viel Sichtbarkeit erhält."
    ],
    [
      "Baner na vidljivim pozicijama portala.",
      "A banner in visible positions across the portal.",
      "Ein Banner an gut sichtbaren Stellen des Portals."
    ],
    [
      "Prisustvo na tri jezika — srpski, engleski i nemački — i za domaće i za strane goste.",
      "Presence in three languages — Serbian, English and German — for both local and foreign guests.",
      "Präsenz in drei Sprachen — Serbisch, Englisch und Deutsch — für einheimische und ausländische Gäste."
    ],
    [
      "Kompletan profil objekta: slike, video, lokacija na mapi, kontakt (telefon, Viber, WhatsApp) i kalendar dostupnosti.",
      "A complete property profile: photos, video, map location, contact (phone, Viber, WhatsApp) and an availability calendar.",
      "Ein vollständiges Unterkunftsprofil: Fotos, Video, Standort auf der Karte, Kontakt (Telefon, Viber, WhatsApp) und ein Verfügbarkeitskalender."
    ],
    [
      "Trajna, indeksirana stranica koja radi za vas 24/7 i koju gosti pronalaze kroz pretragu.",
      "A permanent, indexed page that works for you 24/7 and that guests find through search.",
      "Eine dauerhafte, indexierte Seite, die rund um die Uhr für Sie arbeitet und die Gäste über die Suche finden."
    ],
  ];

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 py-6">
      <div className="min-w-0 space-y-6">
        <nav className="text-sm text-slate-500">
          <Link href={localeHref("/", locale)} className="hover:text-brand">{t.nav.pocetna}</Link> / <span className="text-brand">{L("Istakni smeštaj", "Advertise with us", "Werben Sie bei uns")}</span>
        </nav>

        <h1 className="text-3xl font-bold">{L("Istaknite svoj smeštaj na portalu Banja Vrujci", "Feature your accommodation on the Banja Vrujci portal", "Heben Sie Ihre Unterkunft auf dem Portal Banja Vrujci hervor")}</h1>

        <Image src="/hero/3.jpg" alt="Banja Vrujci" width={1200} height={630} priority className="w-full max-h-[320px] object-cover rounded-xl" />

        <p className="text-slate-700 leading-relaxed text-lg">
          {L(
            "Portal Banja Vrujci posećuju gosti koji konkretno traže smeštaj u Banji Vrujci — ciljana publika spremna da rezerviše. Istaknite svoj objekat i budite viđeni prvi.",
            "The Banja Vrujci portal is visited by guests specifically looking for accommodation in Banja Vrujci — a targeted audience ready to book. Feature your property and be seen first.",
            "Das Portal Banja Vrujci wird von Gästen besucht, die gezielt eine Unterkunft in Banja Vrujci suchen — eine zielgerichtete, buchbereite Zielgruppe. Heben Sie Ihre Unterkunft hervor und werden Sie zuerst gesehen."
          )}
        </p>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-bold mb-4">{L("Šta dobijate", "What you get", "Was Sie bekommen")}</h2>
          <ul className="space-y-3">
            {benefits.map((b, i) => (
              <li key={i} className="flex gap-3 text-slate-700">
                <span className="text-brand font-bold shrink-0">✓</span>
                <span>{L(b[0], b[1], b[2])}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-brand/10 border border-brand/30 rounded-xl p-6">
          <h2 className="text-xl font-bold mb-2">{L("Zainteresovani?", "Interested?", "Interessiert?")}</h2>
          <p className="text-slate-700 mb-4">
            {L(
              "Kontaktirajte nas na Viber ili WhatsApp, pozovite ili ostavite poruku — kako Vam je draže. Rado ćemo Vam objasniti sve detalje.",
              "Contact us on Viber or WhatsApp, call us or leave a message — whichever suits you best. We will gladly walk you through all the details.",
              "Kontaktieren Sie uns über Viber oder WhatsApp, rufen Sie an oder hinterlassen Sie eine Nachricht — ganz wie es Ihnen lieber ist. Wir erklären Ihnen gern alle Details."
            )}
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={`tel:${TEL}`} className="inline-flex items-center gap-2 bg-brand text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-brand-dark">📞 {L("Pozovite", "Call", "Anrufen")} 064 459 8778</a>
            <a href={WA} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-[#25D366] text-white rounded-lg px-5 py-2.5 font-semibold hover:opacity-90">WhatsApp</a>
            <a href={VIBER} className="inline-flex items-center gap-2 bg-[#7360f2] text-white rounded-lg px-5 py-2.5 font-semibold hover:opacity-90">Viber</a>
            <Link href={localeHref("/kontakt", locale)} className="inline-flex items-center gap-2 bg-slate-800 text-white rounded-lg px-5 py-2.5 font-semibold hover:bg-slate-700">✉ {L("Pošaljite poruku", "Send a message", "Nachricht senden")}</Link>
          </div>
        </div>
      </div>
      <Sidebar />
    </div>
  );
}
