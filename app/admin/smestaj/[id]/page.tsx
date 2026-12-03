import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import { adminUpdateListing, adminDeleteImage } from "@/app/actions/admin-listings";
import AdminListingEditForm from "@/components/AdminListingEditForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Izmena smeštaja — Admin" };

export default async function AdminEditListing({ params, searchParams }: { params: { id: string }; searchParams: { saved?: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!me || !["admin", "superadmin"].includes(me.role)) redirect("/");

  const id = Number(params.id);
  const { data: listing } = await supabase.from("listings").select("*").eq("id", id).single();
  if (!listing) notFound();
  const { data: images } = await supabase.from("listing_images").select("id,url,sort_order").eq("listing_id", id).order("sort_order");
  const { data: vids } = await supabase.from("listing_videos").select("youtube_url").eq("listing_id", id).order("sort_order");

  return (
    <div className="max-w-3xl mx-auto py-6">
      <div className="flex items-center justify-between mb-4">
        <Link href="/admin/smestaj" className="text-sm text-brand hover:underline">← Svi objekti</Link>
        <Link href={`/smestaj/${listing.slug}`} target="_blank" className="text-sm text-slate-500 hover:text-brand">Pogledaj na sajtu ↗</Link>
      </div>
      <h1 className="text-2xl font-bold mb-1">Izmena: {listing.title}</h1>
      <p className="text-xs text-slate-500 mb-5">slug: {listing.slug} · id: {listing.id}</p>
      {searchParams.saved && <p className="mb-4 rounded bg-green-50 border border-green-200 text-green-800 px-4 py-2 text-sm">Izmene su sačuvane.</p>}

      {images && images.length > 0 && (
        <div className="bg-white rounded-xl shadow p-4 mb-5">
          <h2 className="text-sm font-semibold mb-3">Postojeće slike u galeriji ({images.length})</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
            {images.map((im: any) => (
              <div key={im.id} className="relative group">
                <img src={im.url} alt="" className="w-full h-24 object-cover rounded border" />
                <form action={adminDeleteImage} className="absolute top-1 right-1">
                  <input type="hidden" name="imgId" value={im.id} />
                  <input type="hidden" name="listingId" value={id} />
                  <button className="bg-red-600/90 text-white rounded px-1.5 py-0.5 text-[11px] leading-none" title="Obriši sliku">✕</button>
                </form>
              </div>
            ))}
          </div>
        </div>
      )}

      <AdminListingEditForm action={adminUpdateListing} listing={listing} videos={(vids || []).map((v: any) => v.youtube_url).filter(Boolean)} />
    </div>
  );
}
