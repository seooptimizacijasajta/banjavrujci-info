// Stari WordPress članak /selidbe-u-beogradu-sta-treba-znati je trajno uklonjen.
// Vraćamo HTTP 410 Gone da Google izbaci staru adresu iz indeksa (brže od 404).
export const dynamic = "force-static";

const BODY =
  '<!doctype html><html lang="sr"><head><meta charset="utf-8">' +
  '<meta name="robots" content="noindex"><title>410 — Stranica je uklonjena</title></head>' +
  '<body style="font-family:system-ui,sans-serif;max-width:640px;margin:60px auto;padding:0 20px;color:#334155">' +
  '<h1>410 — Stranica je trajno uklonjena</h1>' +
  '<p>Traženi sadržaj više ne postoji na ovom sajtu.</p>' +
  '<p><a href="/" style="color:#159e8c">Nazad na početnu →</a></p></body></html>';

function gone() {
  return new Response(BODY, {
    status: 410,
    headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex" },
  });
}

export const GET = gone;
export const HEAD = gone;
