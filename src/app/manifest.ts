import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.shortName,
    description: site.description,
    lang: "hr",
    start_url: "/",
    display: "standalone",
    background_color: "#0a2219",
    theme_color: "#0a2219",
    icons: [{ src: "/apple-icon", sizes: "180x180", type: "image/png" }],
  };
}
