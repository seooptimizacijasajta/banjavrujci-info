"use server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

const STATUSES = ["draft", "pending", "approved", "rejected"];
const TIERS = ["none", "featured", "premium"];

async function requireAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  if (!me || !["admin", "superadmin"].includes(me.role)) redirect("/");
  return supabase;
}

function ytId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{6,})/);
  return m?.[1] ?? null;
}

/** Brza promena statusa (draft ↔ vidljivo ↔ na čekanju) iz liste. */
export async function adminSetStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status") || "");
  if (!STATUSES.includes(status)) return;
  await supabase.from("listings").update({ status }).eq("id", id);
  revalidatePath("/admin/smestaj");
  revalidatePath("/");
  revalidatePath("/smestaj");
}

/** Brisanje jedne slike iz galerije (+ iz Storage-a ako je naša). */
export async function adminDeleteImage(formData: FormData) {
  const supabase = await requireAdmin();
  const imgId = Number(formData.get("imgId"));
  const listingId = Number(formData.get("listingId"));
  const { data: img } = await supabase.from("listing_images").select("url").eq("id", imgId).single();
  await supabase.from("listing_images").delete().eq("id", imgId);
  if (img?.url) {
    const marker = "/storage/v1/object/public/listing-images/";
    const idx = img.url.indexOf(marker);
    if (idx !== -1) {
      const path = img.url.slice(idx + marker.length);
      await supabase.storage.from("listing-images").remove([path]);
    }
  }
  revalidatePath(`/admin/smestaj/${listingId}`);
}

/** Pun update objekta: sva polja + status + promo + upload/URL slike + YouTube. */
export async function adminUpdateListing(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  const g = (k: string) => String(formData.get(k) ?? "").trim();
  const num = (k: string) => { const v = parseFloat(g(k)); return isNaN(v) ? null : v; };
  const int = (k: string) => { const v = parseInt(g(k), 10); return isNaN(v) ? null : v; };

  const update: any = {
    title: g("title"),
    category: g("category"),
    excerpt: g("excerpt") || null,
    description: g("description") || null,
    price_text: g("price_text") || null,
    phone: g("phone") || null,
    viber: g("viber") || null,
    whatsapp: g("whatsapp") || null,
    email: g("email") || null,
    address: g("address") || null,
    latitude: num("latitude"),
    longitude: num("longitude"),
    capacity: int("capacity"),
    meta_title: g("meta_title") || null,
    meta_description: g("meta_description") || null,
    video_id: g("video_id") || null,
  };
  const status = g("status");
  if (STATUSES.includes(status)) update.status = status;
  const tier = g("promo_tier");
  if (TIERS.includes(tier)) update.promo_tier = tier;

  // Upload slika sa računara -> Supabase Storage
  const files = (formData.getAll("imageFiles") as any[]).filter((f) => f && typeof f === "object" && typeof f.size === "number" && f.size > 0) as File[];
  const uploaded: string[] = [];
  for (const file of files) {
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await supabase.storage.from("listing-images").upload(path, file, { contentType: file.type || "image/jpeg" });
    if (!error) {
      const { data: pub } = supabase.storage.from("listing-images").getPublicUrl(path);
      if (pub?.publicUrl) uploaded.push(pub.publicUrl);
    }
  }
  // Nalepljeni URL-ovi
  const pasted = g("imageUrls").split(/\n+/).map((s) => s.trim()).filter(Boolean);
  const newImages = [...uploaded, ...pasted];

  // Glavna (hero) slika: izabrana iz forme, inače zadrži postojeću, inače prva nova
  const chosenMain = g("image_url");
  if (chosenMain) update.image_url = chosenMain;

  await supabase.from("listings").update(update).eq("id", id);

  if (newImages.length) {
    const { data: maxRow } = await supabase.from("listing_images").select("sort_order").eq("listing_id", id).order("sort_order", { ascending: false }).limit(1).maybeSingle();
    let so = (maxRow?.sort_order ?? -1) + 1;
    await supabase.from("listing_images").insert(newImages.map((url) => ({ listing_id: id, url, sort_order: so++, alt_text: update.title })));
    if (!chosenMain) {
      const { data: cur } = await supabase.from("listings").select("image_url").eq("id", id).single();
      if (!cur?.image_url) await supabase.from("listings").update({ image_url: newImages[0] }).eq("id", id);
    }
  }

  // YouTube video linkovi (zameni sve)
  const vids = g("videos").split(/\n+/).map((s) => s.trim()).filter(Boolean).slice(0, 6);
  await supabase.from("listing_videos").delete().eq("listing_id", id);
  if (vids.length) {
    await supabase.from("listing_videos").insert(vids.map((url, i) => ({ listing_id: id, youtube_url: url, youtube_id: ytId(url), sort_order: i })));
  }

  revalidatePath("/");
  revalidatePath("/smestaj");
  revalidatePath(`/admin/smestaj/${id}`);
  redirect(`/admin/smestaj/${id}?saved=1`);
}
