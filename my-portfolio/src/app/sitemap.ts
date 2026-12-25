// src/app/sitemap.ts
import type { MetadataRoute } from "next";
import { languages } from "@/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(languages).map((url) => ({
    url,
    alternates: { languages },
  }));
}
