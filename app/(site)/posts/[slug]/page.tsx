import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import {
  getLearningPostBySlug,
  getLearningPosts,
  getRelatedAgentName,
} from "@/lib/data/posts";
import { getPublishedAgentBySlug } from "@/lib/data/agents";
import { siteConfig } from "@/lib/config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AgentIconTile } from "@/components/shared/AgentIcon";
import { formatDate } from "@/lib/utils";

export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getLearningPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getLearningPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/posts/${post.slug}` },
    openGraph: {
      title: `${post.title} | ${siteConfig.name}`,
      description: post.summary,
      type: "article",
      url: `${siteConfig.url}/posts/${post.slug}`,
    },
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getLearningPostBySlug(slug);
  if (!post) notFound();

  const relatedAgent = post.relatedAgentSlug
    ? await getPublishedAgentBySlug(post.relatedAgentSlug)
    : null;
  const relatedName =
    relatedAgent?.name ?? getRelatedAgentName(post.relatedAgentSlug);

  return (
    <div className="container max-w-3xl py-10 sm:py-14">
      <Link
        href="/posts"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        All posts
      </Link>

      <article className="mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <Badge variant="info">{post.topic}</Badge>
          <time
            dateTime={post.publishedDate}
            className="text-sm text-muted-foreground"
          >
            {formatDate(post.publishedDate)}
          </time>
        </div>

        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          {post.title}
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          {post.summary}
        </p>

        {post.tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <Badge key={tag} variant="muted" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild>
            <a
              href={post.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Read on LinkedIn
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>

        {/* Related agent — move readers from the post to the live demo. */}
        {relatedAgent && relatedName && (
          <Card className="mt-10 border-primary/20 bg-primary/5">
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <AgentIconTile name={relatedAgent.icon} />
                <div>
                  <p className="text-xs font-medium text-primary">
                    Try the related agent
                  </p>
                  <h3 className="mt-0.5 font-semibold">{relatedName}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {relatedAgent.shortDescription}
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0">
                <Link href={`/agents/${relatedAgent.slug}`}>
                  Open agent
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </article>
    </div>
  );
}
