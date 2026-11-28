These files are not part of the website. Keep them, but don't upload them with it.
Step-by-step instructions are in SETUP.md, one folder up.

worker.js          The survey inbox (a Cloudflare Worker). Volunteers' surveys and the public's stories wait here until a lead reviews them.
schema.sql         Creates the inbox's database tables (Cloudflare D1). Run it once.
county-server.mjs  Optional: a small server a county can run on its own computer instead of publishing to GitHub.
