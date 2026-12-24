"use client";
import { useEffect, useRef } from "react";

// Trustindex recenzije: loader se ubacuje u ovaj kontejner pa se widget prikazuje tačno ovde.
// widgetId bira koji Trustindex widget se učitava (različite strane mogu imati različite).
export default function TrustindexReviews({ widgetId = "805f40e889e4465ddd0616c6a15" }: { widgetId?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.querySelector("script")) return;
    const s = document.createElement("script");
    s.defer = true;
    s.async = true;
    s.src = `https://cdn.trustindex.io/loader.js?${widgetId}`;
    el.appendChild(s);
  }, [widgetId]);
  return <div ref={ref} className="ti-widget-wrap" />;
}
