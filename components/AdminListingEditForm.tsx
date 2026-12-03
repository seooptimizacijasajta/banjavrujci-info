"use client";
import { useEffect, useRef, useState } from "react";

const CATS = [
  ["apartmani", "Apartmani"], ["vile", "Vile"], ["sobe", "Sobe"], ["kuce", "Kuće za odmor"],
  ["bungalovi", "Bungalovi"], ["vikendice", "Vikendice"], ["privatni-smestaj", "Privatni smeštaj"],
  ["hoteli", "Hoteli"], ["konaci", "Konaci"], ["odmor-na-selu", "Odmor na selu"]
];
const STATUSES = [["approved", "Vidljivo na sajtu"], ["draft", "Draft (sakriveno)"], ["pending", "Na čekanju"], ["rejected", "Odbijeno"]];
const TIERS = [["none", "Obično"], ["featured", "Izdvojeno (plaćeno)"], ["premium", "Premium"]];

export default function AdminListingEditForm({ action, listing, videos }: { action: (fd: FormData) => void; listing: any; videos: string[] }) {
  const [words, setWords] = useState((listing.description || "").trim().split(/\s+/).filter(Boolean).length);
  const [lat, setLat] = useState<number>(listing.latitude ?? 44.2607);
  const [lng, setLng] = useState<number>(listing.longitude ?? 20.1103);
  const [fileNames, setFileNames] = useState<string[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    const s = document.createElement("script");
    s.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    s.onload = () => {
      const L = (window as any).L;
      if (!mapRef.current || (mapRef.current as any)._leaflet_id) return;
      const map = L.map(mapRef.current).setView([lat, lng], 13);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map);
      markerRef.current = L.marker([lat, lng], { draggable: true }).addTo(map);
      markerRef.current.on("dragend", (e: any) => { const p = e.target.getLatLng(); setLat(p.lat); setLng(p.lng); });
      map.on("click", (e: any) => { markerRef.current.setLatLng(e.latlng); setLat(e.latlng.lat); setLng(e.latlng.lng); });
    };
    document.body.appendChild(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const L2 = "block text-sm font-semibold mb-1";
  const I = "w-full border rounded px-3 py-2";

  return (
    <form action={action} className="space-y-4 bg-white rounded-xl shadow p-6">
      <input type="hidden" name="id" value={listing.id} />
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={L2}>Status</label>
          <select name="status" defaultValue={listing.status} className={I}>
            {STATUSES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </div>
        <div><label className={L2}>Promocija</label>
          <select name="promo_tier" defaultValue={listing.promo_tier} className={I}>
            {TIERS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
          </select>
        </div>
      </div>

      <div><label className={L2}>Naziv objekta *</label><input name="title" required defaultValue={listing.title} className={I} /></div>
      <div><label className={L2}>Kategorija *</label>
        <select name="category" required defaultValue={listing.category} className={I}>
          {CATS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
        </select>
      </div>
      <div><label className={L2}>Kratak opis (za karticu)</label><input name="excerpt" maxLength={200} defaultValue={listing.excerpt || ""} className={I} /></div>
      <div>
        <label className={L2}>Detaljan opis (min 300 reči)</label>
        <textarea name="description" rows={12} defaultValue={listing.description || ""} onChange={(e) => setWords(e.target.value.trim().split(/\s+/).filter(Boolean).length)} className={I} />
        <p className={"text-xs mt-1 " + (words >= 300 ? "text-green-700" : "text-amber-600")}>Reči: {words} (preporuka min 300, bez gornjeg ograničenja)</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={L2}>Cena (tekst)</label><input name="price_text" defaultValue={listing.price_text || ""} placeholder="npr. od 3.000 RSD / noć" className={I} /></div>
        <div><label className={L2}>Kapacitet (broj osoba)</label><input name="capacity" type="number" min={0} defaultValue={listing.capacity ?? ""} className={I} /></div>
        <div><label className={L2}>Telefon</label><input name="phone" defaultValue={listing.phone || ""} className={I} /></div>
        <div><label className={L2}>Viber</label><input name="viber" defaultValue={listing.viber || ""} className={I} /></div>
        <div><label className={L2}>WhatsApp</label><input name="whatsapp" defaultValue={listing.whatsapp || ""} className={I} /></div>
        <div><label className={L2}>Email</label><input name="email" type="email" defaultValue={listing.email || ""} className={I} /></div>
      </div>
      <div><label className={L2}>Adresa</label><input name="address" defaultValue={listing.address || ""} className={I} /></div>

      <div>
        <label className={L2}>Lokacija na mapi (klikni ili prevuci marker)</label>
        <div ref={mapRef} className="h-64 w-full rounded border" />
        <input type="hidden" name="latitude" value={lat} />
        <input type="hidden" name="longitude" value={lng} />
        <p className="text-xs text-slate-500 mt-1">Izabrano: {Number(lat).toFixed(5)}, {Number(lng).toFixed(5)}</p>
      </div>

      <div className="border-t pt-4">
        <label className={L2}>Dodaj slike sa računara (može više odjednom)</label>
        <input name="imageFiles" type="file" accept="image/*" multiple className="block w-full text-sm" onChange={(e) => setFileNames(Array.from(e.target.files || []).map((f) => f.name))} />
        {fileNames.length > 0 && <p className="text-xs text-green-700 mt-1">Za upload: {fileNames.join(", ")}</p>}
        <label className={L2 + " mt-3"}>…ili nalepi URL-ove slika (po jedan u redu)</label>
        <textarea name="imageUrls" rows={2} className={I} placeholder="https://...jpg" />
        <label className={L2 + " mt-3"}>Glavna (naslovna) slika — URL (opciono; prazno = zadrži postojeću / prva nova)</label>
        <input name="image_url" defaultValue={listing.image_url || ""} className={I} placeholder="/smestaj/... ili https://..." />
      </div>

      <div><label className={L2}>YouTube video linkovi (po jedan u redu, do 6)</label>
        <textarea name="videos" rows={3} defaultValue={videos.join("\n")} className={I} placeholder="https://youtu.be/..." />
      </div>

      <div className="grid sm:grid-cols-2 gap-4 border-t pt-4">
        <div><label className={L2}>Meta naslov (SEO)</label><input name="meta_title" defaultValue={listing.meta_title || ""} className={I} /></div>
        <div><label className={L2}>Meta opis (SEO)</label><input name="meta_description" defaultValue={listing.meta_description || ""} className={I} /></div>
      </div>
      <input type="hidden" name="video_id" defaultValue={listing.video_id || ""} />

      <button className="bg-brand text-white rounded px-6 py-2.5 font-semibold hover:bg-brand-dark">Sačuvaj izmene</button>
    </form>
  );
}
