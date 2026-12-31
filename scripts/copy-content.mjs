// Osvežava rezervnu kopiju javnog sadržaja (lib/supabase/copy). Čita samo ono što vidi svaki posetilac.
import { writeFile } from "node:fs/promises";
const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const T = { pages: "id", listings: "id", posts: "id", post_translations: "post_id,locale", content_translations: "entity_type,entity_id,locale", faqs: "id", events: "id", videos: "youtube_id", reviews: "id", listing_images: "id", listing_availability: "listing_id" };
for (const [t, order] of Object.entries(T)) {
  const rows = [];
  for (let i = 0; ; i += 200) {
    const r = await fetch(`${URL_}/rest/v1/${t}?select=*&order=${order}&limit=200&offset=${i}`, { headers: { apikey: KEY, Authorization: `Bearer ${KEY}` } });
    if (!r.ok) throw new Error(`${t} ${r.status} ${await r.text()}`);
    const p = await r.json(); p.forEach((x) => delete x.owner_id); rows.push(...p); if (p.length < 200) break;
  }
  await writeFile(`lib/supabase/copy/${t}.json`, JSON.stringify(rows));
  console.log(t, rows.length);
}
