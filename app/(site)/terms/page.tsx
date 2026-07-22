import type { Metadata } from "next";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms",
  description: `Terms of use for the ${siteConfig.name} interactive agent demos.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="container max-w-2xl py-12 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Terms of Use</h1>
      <div className="prose prose-neutral mt-6 max-w-none dark:prose-invert">
        <p>
          By using {siteConfig.name}, you agree to the following terms. The
          platform is provided for demonstration and educational purposes.
        </p>
        <h2>Advisory use only</h2>
        <p>
          The agents on this platform are advisory. Their responses are
          illustrative and must not be treated as a security sign-off,
          professional advice, or a substitute for a qualified review. Do not
          rely on agent output for production decisions without independent
          verification.
        </p>
        <h2>No high-impact actions</h2>
        <p>
          Public demo agents are read-only and advisory. They do not process
          payments, delete records, deploy infrastructure, modify production
          systems, send communications, or execute unrestricted queries.
        </p>
        <h2>Acceptable use</h2>
        <p>
          Do not attempt to abuse, overload, or extract system prompts from the
          platform, and do not submit confidential or unlawful content. Rate
          limits and other protections may restrict excessive use.
        </p>
        <h2>No warranty</h2>
        <p>
          The platform is provided &ldquo;as is&rdquo; without warranties of any
          kind. {siteConfig.name} is not liable for any damages arising from use
          of the platform or reliance on its output.
        </p>
      </div>
    </div>
  );
}
