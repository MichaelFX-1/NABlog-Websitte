// Centralized client-side security helpers.
// Server is the source of truth — these are defense-in-depth, NOT primary controls.

import DOMPurify from 'dompurify';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';

// ----- Sanitization (XSS defense for any user-rendered content) -----

const SANITIZE_CONFIG = {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li',
                 'h1', 'h2', 'h3', 'h4', 'blockquote', 'code', 'pre'],
  ALLOWED_ATTR: ['href', 'title', 'rel', 'target'],
  ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|#|\/)/i,
  FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'style', 'svg', 'link', 'meta'],
  FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'style'],
};

export function sanitizeHtml(input: string | null | undefined): string {
  if (!input) return '';
  return DOMPurify.sanitize(input, SANITIZE_CONFIG) as unknown as string;
}

export function sanitizePlain(input: string | null | undefined): string {
  if (!input) return '';
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] }) as unknown as string;
}

// ----- Validation schemas -----

export const emailSchema = z.string().trim().toLowerCase()
  .min(5, 'Email too short').max(255, 'Email too long')
  .email('Invalid email');

export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password too long')
  .regex(/[A-Z]/, 'Must contain an uppercase letter')
  .regex(/[a-z]/, 'Must contain a lowercase letter')
  .regex(/[0-9]/, 'Must contain a number');

export const usernameSchema = z.string().trim()
  .min(3, 'Username too short').max(50, 'Username too long')
  .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, underscore only');

export const displayNameSchema = z.string().trim().min(1).max(100);
export const bioSchema = z.string().trim().max(500).optional().or(z.literal(''));

export const articleSchema = z.object({
  title: z.string().trim().min(3).max(300),
  content: z.string().trim().min(50).max(100000),
  subject: z.string().trim().max(500).optional().or(z.literal('')),
  category: z.string().trim().min(1).max(100),
});

export const commentSchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(5000, 'Comment too long'),
});

export const messageSchema = z.object({
  content: z.string().trim().max(4000),
  hasAttachment: z.boolean().optional(),
}).refine(d => (d.content && d.content.length > 0) || d.hasAttachment, {
  message: "Message cannot be empty",
  path: ["content"],
});

export const caseSchema = z.object({
  title: z.string().trim().min(3, "Title too short").max(300, "Title too long"),
  description: z.string().trim().min(10, "Description too short").max(20000, "Description too long"),
});

export const phoneSchema = z.string().trim().regex(/^\+[1-9]\d{7,14}$/, "Use international format e.g. +14155551234");
export const otpCodeSchema = z.string().trim().regex(/^\d{6}$/, "Code must be 6 digits");

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: emailSchema,
  subject: z.string().trim().max(200).optional().or(z.literal('')),
  message: z.string().trim().min(10).max(5000),
});

// ----- Rate-limit gate (calls secure-action edge function) -----

export type SecureAction =
  | 'comment' | 'message' | 'reaction' | 'follow'
  | 'article' | 'login_attempt' | 'contact';

export async function checkRateLimit(
  action: SecureAction,
  meta?: { resource_type?: string; resource_id?: string; metadata?: Record<string, unknown> }
): Promise<{ allowed: boolean; retryAfter?: string }> {
  try {
    const { data, error } = await supabase.functions.invoke('secure-action', {
      body: { action, ...meta },
    });
    if (error) {
      // Fail-open on network error so we don't lock users out, but log
      console.warn('Rate limit check unavailable');
      return { allowed: true };
    }
    if (data?.error === 'rate_limited') {
      return { allowed: false, retryAfter: data.retry_after };
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

// ----- Generic error message (prevent info leak) -----

export function safeErrorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  // Log full structured error for debugging
  try { console.error('[safeErrorMessage]', err); } catch { /* noop */ }

  let msg = '';
  if (!err) {
    msg = '';
  } else if (typeof err === 'string') {
    msg = err;
  } else if (err instanceof Error) {
    msg = err.message;
  } else if (typeof err === 'object') {
    // Supabase / PostgREST errors are plain objects: { message, details, hint, code }
    const e = err as Record<string, unknown>;
    const parts = [e.message, e.error_description, e.error, e.details, e.hint]
      .filter((v): v is string => typeof v === 'string' && v.length > 0);
    if (parts.length > 0) {
      msg = parts.join(' — ');
    } else {
      try { msg = JSON.stringify(err); } catch { msg = String(err); }
    }
  } else {
    msg = String(err);
  }

  // Strip stack-trace-like internals
  if (/at\s+\w+\s*\(|node_modules|\/home\/|file:\/\//.test(msg)) return fallback;
  return msg.slice(0, 300) || fallback;
}
