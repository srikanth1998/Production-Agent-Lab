import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, ExternalLink } from "lucide-react";
import type { LearningPost } from "@/types/post";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export function LearningPostCard({ post }: { post: LearningPost }) {
  return (
    <article className="group flex flex-col rounded-xl border bg-card p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <Badge variant="info" className="gap-1">
          <BookOpen className="h-3 w-3" />
          {post.topic}
        </Badge>
        <time
          dateTime={post.publishedDate}
          className="text-xs text-muted-foreground"
        >
          {formatDate(post.publishedDate)}
        </time>
      </div>

      <h3 className="mt-3 font-semibold leading-snug">
        <Link
          to={`/posts/${post.slug}`}
          className="transition-colors hover:text-primary"
        >
          {post.title}
        </Link>
      </h3>

      <p className="mt-2 line-clamp-3 flex-1 text-sm text-muted-foreground">
        {post.summary}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <Link
          to={`/posts/${post.slug}`}
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
        >
          Read post
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
        {post.relatedAgentSlug && (
          <Link
            to={`/agents/${post.relatedAgentSlug}`}
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            Try the agent
          </Link>
        )}
        <a
          href={post.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          LinkedIn
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </article>
  );
}
