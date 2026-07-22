import * as React from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { getLearningPosts, getRelatedAgentName } from "@/lib/data/posts";
import type { LearningPost } from "@/types/post";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminPostsPage() {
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Learning Posts</h1>
        <p className="mt-1 text-muted-foreground">
          LinkedIn learning series entries, each connected to an agent.
        </p>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-medium">Post</th>
                <th className="px-4 py-3 font-medium">Topic</th>
                <th className="px-4 py-3 font-medium">Related agent</th>
                <th className="px-4 py-3 font-medium">Published</th>
                <th className="px-4 py-3 text-right font-medium">Links</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3 font-medium">{post.title}</td>
                  <td className="px-4 py-3">
                    <Badge variant="muted" className="font-normal">
                      {post.topic}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {getRelatedAgentName(post.relatedAgentSlug) ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatDate(post.publishedDate)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        to={`/posts/${post.slug}`}
                        target="_blank"
                        className="text-primary hover:underline"
                      >
                        View
                      </Link>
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
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-sm text-muted-foreground">
        Learning posts are seeded from configuration in phase one. Connect
        Supabase to manage them from the dashboard.
      </p>
    </div>
  );
}
