# NABlog

NABlog is a browser-based blogging and publishing application under active development. This repository includes a lightweight build intended to be edited and previewed directly in **SPCK Editor**, alongside a Supabase-backed online authentication and data setup.

> **Project status:** Development / preview build. The documentation describes the current SPCK and Supabase integration approach; it does not certify every product feature or production deployment as complete.

## What is in this repository

- A browser-first application entry point in index.html
- Local JavaScript modules used by the SPCK preview build
- Browser-loaded third-party ESM dependencies
- Supabase Auth and Data API integration using direct HTTP requests
- A local preview data fallback for use when the online Supabase configuration is absent

## Technology and runtime

The SPCK preview build is designed to run as a static browser application. It does not require a local Node.js server, Vite dev server, or npm installation for the documented SPCK workflow.

The online backend integration uses:

- Supabase Auth REST endpoints for email OTP sign-in and verification
- Supabase Data REST API for authenticated data access
- Browser fetch requests
- A Supabase project URL and publishable key configured in nablog-config.js

This preview implementation does not load supabase-js from a CDN. It calls the corresponding Supabase HTTP APIs directly.

## Run in SPCK Editor

1. Download or clone this repository.
2. If working from an archive, extract it into a project folder in SPCK Editor.
3. Open the project folder in SPCK.
4. Open index.html.
5. Start **Preview**.
6. Keep internet access enabled so the browser can load the external ESM dependencies and reach Supabase.

No npm install, Node.js process, Vite server, or separate browser application is required for this SPCK preview workflow.

For the detailed instructions, see **[README-SPCK.md](README-SPCK.md)**.

## Connect Supabase

The online authentication and data features require a configured Supabase project.

The documented email OTP flow is:

1. The user supplies the registration details and email address.
2. NABlog requests a one-time code through Supabase Auth.
3. Supabase sends the email containing the numeric code.
4. The user submits the six-digit code.
5. NABlog verifies the code with Supabase Auth.
6. The resulting access token is used for authenticated Data API requests.

See **[SUPABASE-SPCK-SETUP.md](SUPABASE-SPCK-SETUP.md)** for the project configuration, email template, Auth URL settings, Row Level Security guidance, and troubleshooting steps.

### Security requirements

- Use only the Supabase **publishable** key in browser code.
- Never put a Supabase secret key or legacy service_role key in this repository or any browser-delivered file.
- Enable Row Level Security (RLS) on every exposed application table.
- Enforce authorization through database grants and RLS policies; hiding controls in the UI is not access control.
- Configure production email delivery and appropriate Auth rate limits before public launch.
- Treat browser local storage as client-side session storage, not as a secure place for privileged secrets.

## Repository guides

| Guide | Description |
| --- | --- |
| [SPCK preview guide](README-SPCK.md) | Open and run the browser build in SPCK Editor |
| [Supabase setup guide](SUPABASE-SPCK-SETUP.md) | Configure Supabase Auth, OTP email, Data API access, and RLS |

## Development notes

The SPCK workflow is intentionally simple: edit the local files, preview index.html, and test the relevant user flows in the WebView/browser.

When changing authentication or data access:

- Verify both successful and failed OTP flows.
- Test expired, invalid, and reused verification codes.
- Confirm signed-out users cannot access protected data.
- Verify RLS policies using realistic user roles and separate test accounts.
- Check the browser console and network responses for failed requests.
- Keep local preview fallback behavior distinct from authenticated online behavior.

## Contributing

1. Make changes on a dedicated branch.
2. Keep browser-delivered code free of privileged credentials.
3. Update the relevant setup guide when runtime or Supabase configuration changes.
4. Test the SPCK preview and online Supabase flow separately.
5. Describe what was actually tested and list any known limitations in the pull request.

## License

No license is specified in this repository. All rights and permissions should be treated as reserved unless a license is added.
