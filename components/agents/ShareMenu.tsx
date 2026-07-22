"use client";

import * as React from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Linkedin,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownItem } from "@/components/ui/dropdown-menu";

/**
 * Share controls for an agent page: copy link, share to LinkedIn, native share
 * sheet, copy a ready-to-post description, and open the related LinkedIn post.
 */
export function ShareMenu({
  agentName,
  agentUrl,
  linkedinPostUrl,
}: {
  agentName: string;
  agentUrl: string;
  linkedinPostUrl?: string;
}) {
  const [copiedLink, setCopiedLink] = React.useState(false);
  const [copiedText, setCopiedText] = React.useState(false);
  const [canNativeShare, setCanNativeShare] = React.useState(false);

  React.useEffect(() => {
    setCanNativeShare(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
  }, []);

  const shareText = `I built an interactive ${agentName} that evaluates the production controls required before an AI agent takes action. Try it on Production Agent Lab.`;

  async function copy(text: string, which: "link" | "text") {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "link") {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 1500);
      } else {
        setCopiedText(true);
        setTimeout(() => setCopiedText(false), 1500);
      }
    } catch {
      /* clipboard unavailable */
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title: agentName, text: shareText, url: agentUrl });
    } catch {
      /* user dismissed or unsupported */
    }
  }

  const linkedinShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
    agentUrl,
  )}`;

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => copy(agentUrl, "link")}
      >
        {copiedLink ? (
          <Check className="h-4 w-4 text-success" />
        ) : (
          <Link2 className="h-4 w-4" />
        )}
        {copiedLink ? "Copied" : "Copy link"}
      </Button>

      <DropdownMenu
        trigger={
          <Button variant="outline" size="sm">
            <Share2 className="h-4 w-4" />
            Share
          </Button>
        }
      >
        {(close) => (
          <>
            <a
              href={linkedinShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={close}
            >
              <DropdownItem>
                <Linkedin className="h-4 w-4 text-primary" />
                Share to LinkedIn
              </DropdownItem>
            </a>
            {canNativeShare && (
              <DropdownItem
                onClick={() => {
                  close();
                  nativeShare();
                }}
              >
                <Share2 className="h-4 w-4" />
                Share via device…
              </DropdownItem>
            )}
            <DropdownItem
              onClick={() => copy(shareText, "text")}
            >
              {copiedText ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copiedText ? "Copied post text" : "Copy LinkedIn description"}
            </DropdownItem>
            {linkedinPostUrl && (
              <a
                href={linkedinPostUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={close}
              >
                <DropdownItem>
                  <ExternalLink className="h-4 w-4" />
                  Open related post
                </DropdownItem>
              </a>
            )}
          </>
        )}
      </DropdownMenu>
    </div>
  );
}
