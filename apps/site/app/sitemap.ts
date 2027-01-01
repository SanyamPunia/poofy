import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

// No `lastModified`: nothing here records when a page last changed.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/effects", "/docs", "/playground"].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
