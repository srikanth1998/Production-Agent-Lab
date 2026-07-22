/**
 * Input sanitization helpers. The chat pipeline treats all user input as
 * untrusted: we trim, cap length, and strip control characters before it ever
 * reaches a provider or the datastore.
 */

import { safetyLimits } from "@/lib/config";

// Strip ASCII control characters (0x00–0x08, 0x0B–0x1F and 0x7F). Tab (0x09)
// and newline (0x0A) are preserved so multi-line input renders naturally.
// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\x00-\x08\x0B-\x1F\x7F]/g;

export function sanitizeMessage(input: string): string {
  return input
    .replace(CONTROL_CHARS, "")
    .trim()
    .slice(0, safetyLimits.maxMessageLength);
}

/** Neutralize angle brackets for safe rendering in non-HTML contexts. */
export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
