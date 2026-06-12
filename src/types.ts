/**
 * Public types for `@incsub/emdash-contact-form`.
 *
 * Re-exported from the package root so consumers can import them via:
 *   `import type { ContactFormPluginOptions } from "@incsub/emdash-contact-form";`
 */

/** Field input types supported by the contact form. */
export type FieldType =
  | "text"
  | "email"
  | "phone"
  | "textarea"
  | "select"
  | "checkbox"
  | "hidden";

/** A single option in a `select` field. */
export interface FieldOption {
  value: string;
  label: string;
}

/** Definition of one field on the contact form. */
export interface ContactFormField {
  type: FieldType;
  /** Machine name — used as the key in stored submissions. */
  name: string;
  /** Human label rendered above the input. */
  label: string;
  required?: boolean;
  placeholder?: string;
  helpText?: string;
  /** Pre-filled initial value (text fields) or default state (checkbox). */
  defaultValue?: string | boolean;
  /** Required for `select`. Ignored for other field types. */
  options?: FieldOption[];
  /** Character cap. Falls back to the global `maxMessageLength` setting. */
  maxLength?: number;
}

/** A complete form definition. */
export interface FormDefinition {
  id: string;
  slug: string;
  title: string;
  description?: string;
  successMessage?: string;
  submitLabel?: string;
  privacyNote?: string;
  fields: ContactFormField[];
  /** ISO timestamp. May be empty for the built-in fixed form. */
  createdAt: string;
  /** ISO timestamp. May be empty for the built-in fixed form. */
  updatedAt: string;
}

/** A stored submission. */
export interface ContactFormSubmission {
  formId: string;
  formTitle?: string;
  pageId?: string;
  pageSlug?: string;
  /** Raw field values as submitted, keyed by `ContactFormField.name`. */
  fields: Record<string, unknown>;
  /** "deleted" is used for soft-delete; not shown in default UI. */
  status: "new" | "read" | "archived" | "deleted";
  /** ISO timestamp of submission. */
  submittedAt: string;
  readAt?: string;
  archivedAt?: string;
  deletedAt?: string;
  /** Captured request metadata. `ip` may be undefined for direct connections. */
  meta: {
    ip?: string;
    userAgent?: string;
    referrer?: string;
  };
}

/** Options accepted by `contactFormPlugin(options)` in `astro.config.mjs`. */
export interface ContactFormPluginOptions {
  /** Default for the `requireHoneypot` setting on first install. */
  requireHoneypot?: boolean;
  /** Default for `maxMessageLength` on first install. */
  maxMessageLength?: number;
  /** Default for `retentionDays` on first install. `0` / `null` disables. */
  retentionDays?: number | null;
}

/** The JSON body the loader script sends to `/submit`. */
export interface SubmitPayload {
  formId: string;
  pageId?: string;
  pageSlug?: string;
  fields: Record<string, unknown>;
  meta?: {
    userAgent?: string;
    referrer?: string;
  };
  /** Honeypot trap field. Bots fill it; humans don't. */
  honeypot?: string;
  /** Client-side timestamp from when the form rendered. Used to enforce minimum submit time. */
  _submitTime?: number;
}

/** Result of running per-field validation against a `SubmitPayload`. */
export interface ValidationResult {
  ok: boolean;
  /** Field-name → error-message. Empty when `ok` is true. */
  fields: Record<string, string>;
}

/**
 * Story Allergy Marketing growth-audit intake. Forked from the upstream
 * Name/Email/Message form. Storage, admin, search, and CSV export are all
 * field-generic, so extending the schema is purely this list. Only the truly
 * essential fields are `required` — the multi-step Wizard validates the rest
 * client-side, so the server should never reject a real lead.
 */
export const DEFAULT_FIELDS: ContactFormField[] = [
  { type: "text", name: "practiceName", label: "Practice name", required: true },
  { type: "text", name: "specialty", label: "Specialty" },
  { type: "text", name: "providers", label: "Providers" },
  { type: "text", name: "locations", label: "Locations" },
  { type: "text", name: "address", label: "Address", maxLength: 300 },
  { type: "text", name: "website", label: "Website" },
  { type: "textarea", name: "currentMarketing", label: "Current marketing", maxLength: 2000 },
  { type: "textarea", name: "goals", label: "Goals", maxLength: 2000 },
  { type: "text", name: "budgetRange", label: "Budget range" },
  { type: "textarea", name: "competitors", label: "Competitors", maxLength: 2000 },
  { type: "text", name: "contactName", label: "Contact name", required: true },
  { type: "email", name: "email", label: "Email", required: true },
  { type: "text", name: "phone", label: "Phone", required: true },
];

/** Default text shown after a successful submission. */
export const DEFAULT_SUCCESS_MESSAGE =
  "Your audit request is in. Our strategist will reach out within one business day.";

/**
 * Generate a non-cryptographic ID with a human-readable prefix.
 * Used for submission IDs only — not security-sensitive.
 */
export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
