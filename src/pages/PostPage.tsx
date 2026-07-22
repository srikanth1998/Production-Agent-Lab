import * as React from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import {
  getLearningPostBySlug,
  getRelatedAgentName,
} from "@/lib/data/posts";
import { getPublishedAgentBySlug } from "@/lib/data/agents";
import type { LearningPost } from "@/types/post";
import type { AgentConfig } from "@/types/agent";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AgentIconTile } from "@/components/shared/AgentIcon";
import { formatDate } from "@/lib/utils";
import { Seo } from "@/components/shared/Seo";
import { EmptyState } from "@/components/shared/states";
import { Skeleton } from "@/components/ui/skeleton";
import { FileQuestion } from "lucide-react";

export default function PostPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [loading, setLoading] = React.useState(true);
  const [post, setPost] = React.useState<LearningPost | null>(null);
  const [relatedAgent, setRelatedAgent] = React.useState<AgentConfig | null>(
    null,
  );

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getLearningPostBySlug(slug).then(async (result) => {
      if (cancelled) return;
      setPost(result);
      if (result?.relatedAgentSlug) {
        const agent = await getPublishedAgentBySlug(result.relatedAgentSlug);
        if (!cancelled) setRelatedAgent(agent);
      }
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="container max-w-3xl py-10 sm:py-14">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="mt-6 h-10 w-3/4" />
        <Skeleton className="mt-4 h-20 w-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container max-w-3xl py-16">
        <Seo title="Post not found" path={`/posts/${slug}`} />
        <EmptyState
          icon={FileQuestion}
          title="Post not found"
          description="This learning post doesn't exist."
          action={
            <Button asChild>
              <Link to="/posts">All posts</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const relatedName =
    relatedAgent?.name ?? getRelatedAgentName(post.relatedAgentSlug);

  return (
    <div className="container max-w-3xl py-10 sm:py-14">
      <Seo title={post.title} description={post.summary} path={`/posts/${post.slug}`} type="article" />

      <Link
        to="/posts"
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
                <Link to={`/agents/${relatedAgent.slug}`}>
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
