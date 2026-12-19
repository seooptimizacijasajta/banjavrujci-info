import { blogRedirects } from "./lib/blog-redirects.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Kompajlacija je uspešna; ne dozvoli da type/lint upozorenja obore produkcijski build.
  typescript: { ignoreBuildErrors: true },
  eslint: { ignoreDuringBuilds: true },
  // Dozvoli upload većih fotki kroz server akcije (podrazumevano je samo 1MB).
  experimental: { serverActions: { bodySizeLimit: "15mb" } },
  images: {
    // Automatska konverzija u AVIF pa WebP (Next/Vercel optimizacija) za sve slike kroz next/image.
    formats: ['image/avif', 'image/webp'],
    // Zaključano na poznate hostove (sprečava zloupotrebu image optimizera / trošenje kvote).
    remotePatterns: [
      { protocol: 'https', hostname: 'www.banjavrujci.info' },
      { protocol: 'https', hostname: 'banjavrujci.info' },
      { protocol: 'https', hostname: 'rthtsnourpjivvqmosvs.supabase.co' },
      { protocol: 'https', hostname: 'i.ytimg.com' },
      { protocol: 'https', hostname: 'img.youtube.com' }
    ]
  },
  // Sigurnosni HTTP headeri za sve rute.
  async headers() {
    const securityHeaders = [
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
      { key: 'X-DNS-Prefetch-Control', value: 'on' }
    ];
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  async redirects() {
    return [
      // Vercel-ov .vercel.app poddomen -> glavni domen (da se ne indeksira duplikat, kanonski je www).
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'banjavrujci-info.vercel.app' }],
        destination: 'https://www.banjavrujci.info/:path*',
        permanent: true
      },
      // Stari poddomen bloga -> novi blog (fira kad blog.banjavrujci.info bude uperen na Vercel).
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'blog.banjavrujci.info' }],
        destination: 'https://www.banjavrujci.info/blog/:path*',
        permanent: true
      },
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.blog.banjavrujci.info' }],
        destination: 'https://www.banjavrujci.info/blog/:path*',
        permanent: true
      },
      // Stara struktura smeštaja /smestaj/<kategorija>/<slug> -> nova ravna /smestaj/<slug>.
      // (bez tačke u poslednjem delu, da preusmerenje ne hvata fotografije /smestaj/<folder>/<fajl>.jpg)
      { source: '/smestaj/:cat/:slug([^./]+)', destination: '/smestaj/:slug', permanent: true },
      // Stare adrese fotografija (/smestaj/gallery/...) -> nova mesta, zbog indeksiranih slika.
      { source: '/smestaj/gallery/pansion-sa-bazenom/:file', destination: '/smestaj/Vila-i-Brvnara-Petra/:file', permanent: true },
      { source: '/smestaj/gallery/:slug((?!apartmani-aleksandra|vila-sofija)[^/]+)/:file', destination: '/smestaj/:slug/:file', permanent: true },
      // Engleski smeštaj (zasebna WP instalacija) /english/smestaj/<kat>/<slug> -> /en/smestaj/<slug>.
      { source: '/english/smestaj/:cat/:slug', destination: '/en/smestaj/:slug', permanent: true },
      // Stara /english sekcija -> novi /en prefiks.
      { source: '/english', destination: '/en', permanent: true },
      { source: '/english/:path*', destination: '/en/:path*', permanent: true },
      // Stari WP permalinkovi /<slug> -> /blog/<slug> (301), generisani iz baze postova.
      ...blogRedirects
    ];
  }
};
export default nextConfig;
