# Brainly Clone v2

Study Q&A site with real accounts (Supabase), an AI study assistant (Render + Gemini), and a flat design.

## Files added or changed in v2
- js/config.js: Supabase URL, anon key, Render API URL (fill in)
- js/supabase.js: shared Supabase client
- js/auth.js: sign up, log in, log out with Supabase Auth (replaces the localStorage login)
- js/ai.js: floating "Ask AI" assistant on every page
- css/flat.css: flat design layer. Gradients removed from style.css.
- server/index.js: secure Gemini proxy with a study-helper prompt
- supabase/schema.sql: tables, profile trigger, policies, grants

## Still on localStorage (next phase)
Questions, answers, votes and bookmarks still use js/storage.js and js/questions.js. Moving them to the Supabase tables in supabase/schema.sql is the next phase.

## Run locally
Use Live Server in VS Code, or `npx serve .`. Do not open the HTML files directly by double-clicking, so config loads correctly.
