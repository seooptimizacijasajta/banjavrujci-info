"use client";
import { useEffect } from "react";

// Preko svake slike u telu članka postavlja centrirani vodeni žig pune širine: www.banjavrujci.info
export default function ImgWatermark({ targetId = "bv-post-body" }: { targetId?: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId);
    if (!root) return;
    const imgs = Array.from(root.querySelectorAll("img"));
    for (const img of imgs) {
      const parent = img.parentElement;
      if (!parent || parent.classList.contains("bv-imgwrap")) continue;
      const wrap = document.createElement("span");
      wrap.className = "bv-imgwrap";
      parent.insertBefore(wrap, img);
      wrap.appendChild(img);
      const a = document.createElement("a");
      a.className = "bv-wm";
      a.href = "https://www.banjavrujci.info";
      a.textContent = "www.banjavrujci.info";
      a.setAttribute("rel", "noopener");
      a.setAttribute("aria-label", "www.banjavrujci.info");
      wrap.appendChild(a);
    }
  }, [targetId]);
  return null;
}
