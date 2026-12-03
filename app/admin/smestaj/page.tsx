import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { adminSetStatus } from "@/app/actions/admin-listings";

export const dynamic = "force-dynamic";
export const metadata = { title: "Upravljanje smeštajem — Admin" };

const BADGE: Record<string, string> = {
  approved: "bg-green-100 text-green-800",
  draft: "bg-slate-200 text-slate-700",
  pending: "bg-amber-100 text-amber-800",
  rejected: "bg-red-100 text-red-800",
};
const LABEL: Record<string, string> = { approved: "Vidljivo", draft: "Draft", pending: "Čekanje", rejected: "Odbijeno" };

export default async function AdminSmestaj({ searchParams }: { searchParams: { q?: string; status?: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!me || !["admin", "superadmin"].includes(me.role)) redirect("/");

  let query = supabase.from("listings").select("id,title,slug,category,status,promo_tier,image_url").order("title");
  if (searchParams.status) query = query.eq("status", searchParams.status);
  const { data: listings } = await query;
  const q = (searchParams.q || "").toLowerCase().trim();
  const rows = (listings || []).filter((l: any) => !q || l.title.toLowerCase().includes(q) || l.slug.includes(q));

  const counts: Record<string, number> = {};
  (listings || []).forEach((l: any) => { counts[l.status] = (counts[l.status] || 0) + 1; });

  return (
    <div className="py-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h1 className="text-2xl font-bold">Upravljanje smeštajem <span className="text-slate-400 text-lg">({rows.length})</span></h1>
        <Link href="/nalog/smestaj/novi" className="bg-brand text-white rounded px-4 py-2 text-sm font-semibold hover:bg-brand-dark">+ Dodaj novi</Link>
      </div>

      <form className="flex flex-wrap gap-2 mb-5 text-sm">
        <input name="q" defaultValue={searchParams.q || ""} placeholder="Pretraga po nazivu/slug-u…" className="border rounded px-3 py-1.5 flex-1 min-w-[200px]" />
        <select name="status" defaultValue={searchParams.status || ""} className="border rounded px-3 py-1.5">
          <option value="">Svi statusi</option>
          <option value="approved">Vidljivo ({counts.approved || 0})</option>
          <option value="draft">Draft ({counts.draft || 0})</option>
          <option value="pending">Na čekanju ({counts.pending || 0})</option>
          <option value="rejected">Odbijeno ({counts.rejected || 0})</option>
        </select>
        <button className="bg-slate-700 text-white rounded px-4 py-1.5">Filtriraj</button>
      </form>

      <div className="bg-white rounded-xl shadow divide-y">
        {rows.length === 0 && <p className="text-slate-500 p-4">Nema rezultata.</p>}
        {rows.map((l: any) => (
          <div key={l.id} className="flex items-center gap-3 p-3">
            <div className="w-16 h-12 shrink-0 bg-slate-100 rounded overflow-hidden">
              {l.image_url && <img src={l.image_url} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold truncate">{l.title}</div>
              <div className="text-xs text-slate-500">{l.category}{l.promo_tier === "featured" ? " · ★ izdvojeno" : l.promo_tier === "premium" ? " · ★ premium" : ""}</div>
            </div>
            <span className={"text-xs px-2 py-1 rounded shrink-0 " + (BADGE[l.status] || "bg-slate-100")}>{LABEL[l.status] || l.status}</span>
            <form action={adminSetStatus} className="flex items-center gap-1 shrink-0">
              <input type="hidden" name="id" value={l.id} />
              <select name="status" defaultValue={l.status} className="border rounded px-2 py-1 text-xs">
                <option value="approved">Vidljivo</option>
                <option value="draft">Draft</option>
                <option value="pending">Čekanje</option>
                <option value="rejected">Odbijeno</option>
              </select>
              <button className="bg-slate-200 rounded px-2 py-1 text-xs hover:bg-slate-300">OK</button>
            </form>
            <Link href={`/admin/smestaj/${l.id}`} className="bg-brand text-white rounded px-3 py-1.5 text-sm shrink-0 hover:bg-brand-dark">Izmeni</Link>
          </div>
        ))}
      </div>
    </div>
  );
}
