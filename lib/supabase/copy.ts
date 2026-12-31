/** Odgovara na iste upite kao baza, ali iz rezervne kopije u kodu sajta. Koristi se samo kad baza ne odgovara. */
type Row = Record<string, any>;
const load: Record<string, () => Promise<{ default: any }>> = {
  pages: () => import("./copy/pages.json"),
  listings: () => import("./copy/listings.json"),
  posts: () => import("./copy/posts.json"),
  post_translations: () => import("./copy/post_translations.json"),
  content_translations: () => import("./copy/content_translations.json"),
  faqs: () => import("./copy/faqs.json"),
  events: () => import("./copy/events.json"),
  videos: () => import("./copy/videos.json"),
  reviews: () => import("./copy/reviews.json"),
  listing_images: () => import("./copy/listing_images.json"),
  listing_availability: () => import("./copy/listing_availability.json")
};

const same = (v: any, s: string) => v !== null && v !== undefined && String(v) === s;

export async function answerFromCopy(address: string, headers: Headers): Promise<Response | null> {
  const url = new URL(address);
  const table = url.pathname.split("/rest/v1/")[1];
  if (!table || !load[table]) return null;
  let rows: Row[] = (await load[table]()).default;
  let select = "*", order = "", offset = 0, limit = Infinity;
  for (const [key, value] of Array.from(url.searchParams.entries())) {
    if (key === "select") select = value;
    else if (key === "order") order = value;
    else if (key === "limit") limit = Number(value);
    else if (key === "offset") offset = Number(value);
    else {
      const dot = value.indexOf("."), op = value.slice(0, dot), arg = value.slice(dot + 1);
      if (op === "eq") rows = rows.filter((r) => same(r[key], arg));
      else if (op === "neq") rows = rows.filter((r) => r[key] !== null && r[key] !== undefined && !same(r[key], arg));
      else if (op === "gte") rows = rows.filter((r) => r[key] !== null && String(r[key]) >= arg);
      else if (op === "in") {
        const set = new Set(arg.slice(1, -1).split(",").map((x) => x.replace(/^"|"$/g, "")));
        rows = rows.filter((r) => set.has(String(r[key])));
      } else return null;
    }
  }
  if (order) {
    const by = order.split(",").map((o) => { const p = o.split("."); const desc = p.includes("desc"); return { c: p[0], desc, nullsFirst: p.includes("nullsfirst") || (desc && !p.includes("nullslast")) }; });
    rows = [...rows].sort((a, b) => {
      for (const { c, desc, nullsFirst } of by) {
        const x = a[c], y = b[c];
        if (x === y) continue;
        if (x === null || x === undefined) return nullsFirst ? -1 : 1;
        if (y === null || y === undefined) return nullsFirst ? 1 : -1;
        return (x < y ? -1 : 1) * (desc ? -1 : 1);
      }
      return 0;
    });
  }
  const total = rows.length;
  rows = rows.slice(offset, offset + limit);
  if (select !== "*") { const cols = select.split(","); rows = rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c]]))); }
  const range = `${rows.length ? `${offset}-${offset + rows.length - 1}` : "*"}/${total}`;
  const out = { "content-type": "application/json", "content-range": range };
  if ((headers.get("accept") || "").includes("vnd.pgrst.object")) {
    if (rows.length !== 1) return new Response(JSON.stringify({ code: "PGRST116", details: `The result contains ${rows.length} rows`, hint: null, message: "Cannot coerce the result to a single JSON object" }), { status: 406, headers: out });
    return new Response(JSON.stringify(rows[0]), { status: 200, headers: out });
  }
  return new Response(JSON.stringify(rows), { status: 200, headers: out });
}
