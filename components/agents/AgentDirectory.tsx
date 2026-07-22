"use client";

import * as React from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { PublicAgent } from "@/types/agent";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AgentGrid } from "@/components/agents/AgentGrid";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "newest" | "name";

const PAGE_SIZE = 6;

export function AgentDirectory({
  agents,
  categories,
  tags,
}: {
  agents: PublicAgent[];
  categories: string[];
  tags: string[];
}) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState<string>("all");
  const [activeTags, setActiveTags] = React.useState<string[]>([]);
  const [sort, setSort] = React.useState<SortKey>("featured");
  const [visible, setVisible] = React.useState(PAGE_SIZE);
  const [showTagFilter, setShowTagFilter] = React.useState(false);

  // Reset pagination whenever the result set changes.
  React.useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [query, category, activeTags, sort]);

  function toggleTag(tag: string) {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = agents.filter((agent) => {
      const matchesQuery =
        !q ||
        agent.name.toLowerCase().includes(q) ||
        agent.shortDescription.toLowerCase().includes(q) ||
        agent.category.toLowerCase().includes(q) ||
        agent.tags.some((t) => t.toLowerCase().includes(q));

      const matchesCategory =
        category === "all" || agent.category === category;

      const matchesTags =
        activeTags.length === 0 ||
        activeTags.every((t) => agent.tags.includes(t));

      return matchesQuery && matchesCategory && matchesTags;
    });

    result.sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "newest")
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
      // featured first, then newest
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  }, [agents, query, category, activeTags, sort]);

  const hasFilters =
    query.trim() !== "" || category !== "all" || activeTags.length > 0;

  function clearFilters() {
    setQuery("");
    setCategory("all");
    setActiveTags([]);
  }

  const shown = filtered.slice(0, visible);

  return (
    <div>
      {/* Search + controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search agents by name, description, or technology…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
            aria-label="Search agents"
          />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-full min-w-[10rem] sm:w-52">
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-full min-w-[9rem] sm:w-44">
            <Select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort agents"
            >
              <option value="featured">Featured first</option>
              <option value="newest">Newest</option>
              <option value="name">Name (A–Z)</option>
            </Select>
          </div>
          {tags.length > 0 && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Toggle technology filters"
              aria-pressed={showTagFilter}
              onClick={() => setShowTagFilter((s) => !s)}
              className={cn(showTagFilter && "border-primary text-primary")}
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Technology filter chips */}
      {showTagFilter && tags.length > 0 && (
        <div className="mt-4 rounded-xl border bg-muted/30 p-4">
          <p className="mb-3 text-xs font-medium text-muted-foreground">
            Filter by technology
          </p>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => {
              const active = activeTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Active filters + result count */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" role="status" aria-live="polite">
          {filtered.length} agent{filtered.length === 1 ? "" : "s"}
          {hasFilters ? " match your filters" : " available"}
        </p>
        {hasFilters && (
          <div className="flex flex-wrap items-center gap-2">
            {category !== "all" && (
              <Badge variant="info" className="gap-1">
                {category}
              </Badge>
            )}
            {activeTags.map((tag) => (
              <Badge key={tag} variant="muted" className="gap-1">
                {tag}
                <button
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-label={`Remove ${tag} filter`}
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Clear all
            </Button>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="mt-6">
        <AgentGrid
          agents={shown}
          emptyTitle="No agents match your filters"
          emptyDescription="Try a different search term, category, or technology."
        />
      </div>

      {visible < filtered.length && (
        <div className="mt-10 flex justify-center">
          <Button
            variant="outline"
            onClick={() => setVisible((v) => v + PAGE_SIZE)}
          >
            Load more agents
          </Button>
        </div>
      )}
    </div>
  );
}
