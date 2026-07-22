import * as React from "react";
import { BookOpen } from "lucide-react";
import { getLearningPosts } from "@/lib/data/posts";
import type { LearningPost } from "@/types/post";
import { LearningPostCard } from "@/components/posts/LearningPostCard";
import { EmptyState } from "@/components/shared/states";
import { Seo } from "@/components/shared/Seo";
import { Skeleton } from "@/components/ui/skeleton";

export default function PostsPage() {
  const [loading, setLoading] = React.useState(true);
  const [posts, setPosts] = React.useState<LearningPost[]>([]);

  React.useEffect(() => {
    let cancelled = false;
    getLearningPosts().then((result) => {
      if (cancelled) return;
      setPosts(result);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <Seo
        title="Learning Posts"
        description="The Production Agent Lab LinkedIn learning series — written breakdowns of production AI agent engineering, each paired with a live interactive agent."
        path="/posts"
      />

      <section className="border-b bg-muted/30">
        <div className="container py-12 sm:py-16">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Learning Posts
          </h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">
            The LinkedIn learning series on building production AI agents. Every
            post connects a written breakdown to a live agent you can try.
          </p>
        </div>
      </section>

      <section className="container py-10 sm:py-12">
        {loading ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        ) : posts.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="No posts yet"
            description="Learning posts will appear here as they're published."
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <LearningPostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
