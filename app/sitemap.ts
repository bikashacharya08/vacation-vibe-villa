import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { localLandingPages, site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const guideEntries: MetadataRoute.Sitemap = [
    {
      url: `${site.baseUrl}/guides`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    ...guides.map((guide) => ({
      url: `${site.baseUrl}/guides/${guide.slug}`,
      lastModified: new Date(guide.dateModified),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  const localEntries: MetadataRoute.Sitemap = localLandingPages.map((page) => ({
    url: `${site.baseUrl}${page.path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  return [
    {
      url: site.baseUrl,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    ...localEntries,
    ...guideEntries,
    {
      url: `${site.baseUrl}/birds_of_cnp/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];
}
