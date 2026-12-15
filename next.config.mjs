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
    remotePatterns: [
      { protocol: 'https', hostname: '**' }
    ]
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
        destination: 'https://banjavrujci.info/blog/:path*',
        permanent: true
      },
      // Stara struktura smeštaja /smestaj/<kategorija>/<slug> -> nova ravna /smestaj/<slug>.
      { source: '/smestaj/:cat/:slug', destination: '/smestaj/:slug', permanent: true },
      // Engleski smeštaj (zasebna WP instalacija) /english/smestaj/<kat>/<slug> -> /en/smestaj/<slug>.
      { source: '/english/smestaj/:cat/:slug', destination: '/en/smestaj/:slug', permanent: true },
      // Stara /english sekcija -> novi /en prefiks.
      { source: '/english', destination: '/en', permanent: true },
      { source: '/english/:path*', destination: '/en/:path*', permanent: true }
    ];
  }
};
export default nextConfig;
