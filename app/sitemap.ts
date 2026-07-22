import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { getPublishedAgents } from "@/lib/data/agents";
import { getLearningPosts } from "@/lib/data/posts";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [agents, posts] = await Promise.all([
    getPublishedAgents(),
    getLearningPosts(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${siteConfig.url}/agents`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteConfig.url}/posts`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteConfig.url}/about`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const agentRoutes: MetadataRoute.Sitemap = agents.map((agent) => ({
    url: `${siteConfig.url}/agents/${agent.slug}`,
    lastModified: agent.updatedAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${siteConfig.url}/posts/${post.slug}`,
    lastModified: post.publishedDate,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...agentRoutes, ...postRoutes];
}
