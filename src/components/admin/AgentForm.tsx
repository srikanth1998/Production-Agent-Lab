import * as React from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, CheckCircle2, Save } from "lucide-react";
import { AGENT_CATEGORIES } from "@/types/agent";
import { agentFormSchema, type AgentFormValues } from "@/lib/validation/schemas";
import { createAgent, updateAgent } from "@/lib/data/admin-agents";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { StringListEditor } from "@/components/admin/StringListEditor";
import { slugify } from "@/lib/utils";

const ICON_OPTIONS = [
  "shield-check",
  "database",
  "cloud",
  "activity",
  "layers",
  "network",
  "workflow",
  "cpu",
  "boxes",
  "git-branch",
  "bot",
];

const PROVIDERS: { value: AgentFormValues["provider"]; label: string }[] = [
  { value: "mock", label: "Mock (demo)" },
  { value: "openai", label: "OpenAI" },
  { value: "azure-openai", label: "Azure OpenAI" },
  { value: "bedrock", label: "AWS Bedrock" },
  { value: "databricks", label: "Databricks" },
];

const STATUSES: { value: AgentFormValues["status"]; label: string }[] = [
  { value: "online", label: "Online" },
  { value: "demo", label: "Demo" },
  { value: "beta", label: "Beta" },
  { value: "coming-soon", label: "Coming Soon" },
];

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <div>
          <h2 className="font-semibold">{title}</h2>
          {description && (
            <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {children}
      </CardContent>
    </Card>
  );
}

export function AgentForm({
  initial,
  agentId,
}: {
  initial: AgentFormValues;
  agentId?: string;
}) {
  const navigate = useNavigate();
  const [values, setValues] = React.useState<AgentFormValues>(initial);
  const [slugTouched, setSlugTouched] = React.useState(Boolean(agentId));
  const [pending, setPending] = React.useState(false);
  const [result, setResult] = React.useState<
    { ok: true } | { ok: false; message: string } | null
  >(null);

  function set<K extends keyof AgentFormValues>(
    key: K,
    value: AgentFormValues[K],
  ) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  // Auto-generate the slug from the name until the slug is manually edited.
  function onNameChange(name: string) {
    setValues((v) => ({
      ...v,
      name,
      slug: slugTouched ? v.slug : slugify(name),
    }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setResult(null);

    const parsed = agentFormSchema.safeParse(values);
    if (!parsed.success) {
      setResult({
        ok: false,
        message: parsed.error.issues[0]?.message ?? "Invalid agent data.",
      });
      return;
    }

    setPending(true);
    const res = agentId
      ? await updateAgent(agentId, parsed.data)
      : await createAgent(parsed.data);
    setPending(false);

    if (res.ok) {
      setResult({ ok: true });
      navigate("/admin/agents");
    } else {
      setResult({ ok: false, message: res.message });
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Section
        title="Basics"
        description="Identity and how the agent appears in the directory."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={values.name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="API Safety Reviewer"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="slug">Slug</Label>
            <Input
              id="slug"
              value={values.slug}
              onChange={(e) => {
                setSlugTouched(true);
                set("slug", slugify(e.target.value));
              }}
              placeholder="api-safety-reviewer"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="short">Short description</Label>
          <Textarea
            id="short"
            value={values.shortDescription}
            onChange={(e) => set("shortDescription", e.target.value)}
            rows={2}
            placeholder="One-sentence purpose shown on cards."
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="full">Full description</Label>
          <Textarea
            id="full"
            value={values.fullDescription}
            onChange={(e) => set("fullDescription", e.target.value)}
            rows={4}
            placeholder="What this agent does, in a paragraph."
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <Select
              id="category"
              value={values.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {AGENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="status">Status</Label>
            <Select
              id="status"
              value={values.status}
              onChange={(e) =>
                set("status", e.target.value as AgentFormValues["status"])
              }
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="icon">Icon</Label>
            <Select
              id="icon"
              value={values.icon}
              onChange={(e) => set("icon", e.target.value)}
            >
              {ICON_OPTIONS.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <StringListEditor
          label="Technology tags"
          values={values.tags}
          onChange={(next) => set("tags", next)}
          placeholder="e.g. APIs, Tool Calling"
        />
      </Section>

      <Section
        title="Model & behavior"
        description="Read by the agent-chat Edge Function in live mode. The system prompt is never exposed to public users."
      >
        <div className="space-y-1.5">
          <Label htmlFor="systemPrompt">System prompt</Label>
          <Textarea
            id="systemPrompt"
            value={values.systemPrompt}
            onChange={(e) => set("systemPrompt", e.target.value)}
            rows={5}
            className="font-mono text-xs"
            placeholder="You are the … Given …, return a structured assessment."
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="welcome">Welcome message</Label>
          <Textarea
            id="welcome"
            value={values.welcomeMessage}
            onChange={(e) => set("welcomeMessage", e.target.value)}
            rows={2}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="provider">Provider</Label>
            <Select
              id="provider"
              value={values.provider}
              onChange={(e) =>
                set("provider", e.target.value as AgentFormValues["provider"])
              }
            >
              {PROVIDERS.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="model">Model name</Label>
            <Input
              id="model"
              value={values.modelName ?? ""}
              onChange={(e) => set("modelName", e.target.value)}
              placeholder="gpt-4o-mini"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="version">Version</Label>
            <Input
              id="version"
              value={values.version}
              onChange={(e) => set("version", e.target.value)}
              placeholder="0.1.0"
              required
            />
          </div>
        </div>
        <StringListEditor
          label="Suggested prompts"
          values={values.suggestedPrompts}
          onChange={(next) => set("suggestedPrompts", next)}
          placeholder="Review a refund API"
        />
      </Section>

      <Section
        title="Details"
        description="Input/output, capabilities, use in the info panels."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="input">Input description</Label>
            <Textarea
              id="input"
              value={values.inputDescription}
              onChange={(e) => set("inputDescription", e.target.value)}
              rows={2}
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="output">Output description</Label>
            <Textarea
              id="output"
              value={values.outputDescription}
              onChange={(e) => set("outputDescription", e.target.value)}
              rows={2}
              required
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="best">Best suited for</Label>
          <Input
            id="best"
            value={values.bestSuitedFor ?? ""}
            onChange={(e) => set("bestSuitedFor", e.target.value)}
            placeholder="Backend and platform engineers exposing tools to agents."
          />
        </div>
        <StringListEditor
          label="Capabilities (what it reviews)"
          values={values.capabilities}
          onChange={(next) => set("capabilities", next)}
        />
        <StringListEditor
          label="Architecture steps"
          values={values.architectureSteps}
          onChange={(next) => set("architectureSteps", next)}
          hint="Ordered steps shown in the How It Works tab."
        />
        <StringListEditor
          label="Limitations"
          values={values.limitations}
          onChange={(next) => set("limitations", next)}
        />
      </Section>

      <Section
        title="Publishing"
        description="Control visibility and the related LinkedIn post."
      >
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-3">
            <Switch
              checked={values.published}
              onCheckedChange={(v) => set("published", v)}
            />
            <span className="text-sm font-medium">Published</span>
          </label>
          <label className="flex items-center gap-3">
            <Switch
              checked={values.featured}
              onCheckedChange={(v) => set("featured", v)}
            />
            <span className="text-sm font-medium">Featured</span>
          </label>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="linkedin">Related LinkedIn post URL</Label>
          <Input
            id="linkedin"
            type="url"
            value={values.linkedinUrl ?? ""}
            onChange={(e) => set("linkedinUrl", e.target.value)}
            placeholder="https://www.linkedin.com/posts/…"
          />
        </div>
      </Section>

      {result && !result.ok && (
        <div className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger-muted/40 p-3 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
          <span className="text-foreground/90">{result.message}</span>
        </div>
      )}
      {result && result.ok && (
        <div className="flex items-center gap-2 rounded-lg border border-success/30 bg-success-muted/40 p-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4" />
          Saved.
        </div>
      )}

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          <Save className="h-4 w-4" />
          {pending ? "Saving…" : agentId ? "Save changes" : "Create agent"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate("/admin/agents")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
