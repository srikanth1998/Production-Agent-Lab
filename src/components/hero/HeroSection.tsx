import { Link } from "react-router-dom";
import { ArrowRight, Linkedin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/config";
import { Hero3D } from "@/components/hero/Hero3D";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-navy text-navy-foreground">
      {/* Subtle engineering grid + radial glow behind the 3D scene. */}
      <div className="pointer-events-none absolute inset-0 grid-pattern opacity-[0.55]" />
      <div className="pointer-events-none absolute -right-40 top-1/4 h-[520px] w-[520px] rounded-full bg-primary/20 blur-[120px]" />
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-primary/10 blur-[120px]" />

      <div className="container relative grid items-center gap-8 py-16 lg:grid-cols-2 lg:gap-6 lg:py-24">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-navy-foreground/15 bg-navy-foreground/5 px-3 py-1 text-xs font-medium text-navy-foreground/80">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Production-focused AI agent engineering
          </span>

          <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.1] tracking-tight sm:text-5xl">
            Production-Ready AI Agents for Real-World Engineering Problems
          </h1>

          <p className="mt-5 text-pretty text-base leading-relaxed text-navy-foreground/75 sm:text-lg">
            Explore practical AI agents built around cloud, data engineering,
            security, APIs, RAG, observability, and agentic systems — each with
            its architecture, controls, and an interactive demo you can try.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link to="/agents">
                Explore Agents
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-navy-foreground/20 bg-transparent text-navy-foreground hover:bg-navy-foreground/10 hover:text-navy-foreground"
            >
              <a
                href={siteConfig.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Linkedin className="h-4 w-4" />
                View LinkedIn
              </a>
            </Button>
          </div>

          <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-navy-foreground/10 pt-6">
            {[
              { label: "Agent domains", value: "12+" },
              { label: "Structured reviews", value: "Live" },
              { label: "Provider-agnostic", value: "Yes" },
            ].map((stat) => (
              <div key={stat.label}>
                <dt className="text-xs text-navy-foreground/60">
                  {stat.label}
                </dt>
                <dd className="mt-1 text-lg font-semibold text-navy-foreground">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Interactive 3D agent orchestration network */}
        <div className="relative order-first lg:order-last">
          <Hero3D />
        </div>
      </div>
    </section>
  );
}
