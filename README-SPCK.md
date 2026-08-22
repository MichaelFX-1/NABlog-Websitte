# NABlog SPCK Preview

1. Extract this ZIP into a new folder in SPCK Editor.
2. Open `index.html`.
3. Press **Preview**.
4. Keep Internet access enabled because the real third-party browser packages are loaded as HTTPS ESM modules.

No npm install, Node.js, Vite server, or separate browser application is required.

This build uses a static module entry rather than an import map or dynamic `import()` startup. Local NABlog modules are precompiled JavaScript; third-party packages use direct browser ESM URLs.
