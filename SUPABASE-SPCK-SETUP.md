# NABlog + Supabase SPCK setup

This build uses Supabase Auth and the Supabase REST/Data APIs directly with browser `fetch()`.
It does not load `@supabase/supabase-js` from a CDN. The Supabase service itself is the only external backend required for online authentication/data.

## 1. Project configuration

The project is already configured in `nablog-config.js` with the supplied Supabase project URL and **publishable** key.

Never place a Supabase secret/service-role key in this project.

## 2. Authentication

NABlog uses email OTP for sign-up/sign-in:

1. User enters display name, username and email.
2. NABlog calls Supabase Auth `/auth/v1/otp`.
3. Supabase sends the OTP email.
4. User enters the 6-digit code.
5. NABlog verifies it through `/auth/v1/verify`.
6. The returned session is stored in browser local storage.
7. NABlog can then access authenticated Supabase Data API rows using the user's access token.

Supabase documents email OTP via `signInWithOtp()` and verification via `verifyOtp()`. The direct HTTP implementation in this project uses the corresponding Auth API endpoints.

## 3. Supabase Dashboard settings

In Supabase Dashboard:

- Authentication → Providers → Email: enabled
- Configure the email/OTP template so the email contains `{{ .Token }}` when using a numeric OTP.
- Authentication → URL Configuration: add the URL used by your deployed NABlog site.
- If you test from SPCK at `http://localhost:7700`, add the exact local preview URL if your Supabase project permits it.

Supabase's built-in email provider is rate limited. For production traffic, configure custom SMTP in Supabase.

## 4. Database security

Enable Row Level Security on every exposed application table.

The publishable key is safe to place in a browser application, but it is not a secret. Authorization must come from PostgreSQL grants and RLS policies.

Never put `sb_secret_*` or the legacy `service_role` key in this ZIP.

## 5. SPCK behavior

If the project URL/key are present, the REST client is online.

If configuration is removed, NABlog falls back to its local preview data layer instead of crashing.

## 6. Troubleshooting signup

If clicking `Send 6-digit code` reports an error, check:

- Supabase project is active.
- Email provider is enabled.
- OTP/email template is configured.
- The project's Auth rate limit has not been reached.
- The SPCK WebView has Internet access.
- The Supabase project accepts requests from the preview/deployment origin.

Do not troubleshoot by adding the secret/service-role key to the frontend.
