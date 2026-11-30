# QUIZ WORLD Phase 5

## Included
- Mobile-responsive UI, language selection (English/Hindi/Hinglish)
- Quiz banks across 6 topics; selectable difficulty and count
- Timed questions, scoring, explanations, XP and local profile/progress
- Local leaderboard and simulated room-code multiplayer
- AI quiz generator frontend integration
- Supabase SQL schema and Edge Function starter

## Run locally
Open `index.html` in a browser. Works without a server for the built-in quizzes.

## AI generator setup (real AI)
1. Create a Supabase project.
2. In Supabase SQL editor, run `supabase/schema.sql`.
3. Deploy the Edge Function `supabase/functions/generate-quiz/index.ts`.
4. Set function secrets: `OPENAI_API_KEY` and optionally `OPENAI_MODEL` (default `gpt-4o-mini`).
5. In Supabase dashboard, enable function access as needed; the sample uses the anon key as a request auth header. Add rate limits and user auth before public release.
6. On the Multiplayer screen in the website, save your Supabase Project URL and anon/publishable key. The AI button calls `/functions/v1/generate-quiz`.

**Never put an OpenAI API key, Supabase service-role key, or database password in browser code.** The Edge Function keeps AI secrets server-side.

## Multiplayer
Room codes in this static package are a UI/demo only. The included schema prepares profiles, scores, rooms and room players. To make live synchronized matches, configure Supabase Auth + Realtime, apply policies, and add a realtime client/host flow. Do not treat demo rooms as real online multiplayer.

## Deployment
Upload this folder to GitHub Pages, Netlify, or another static host. For a public production launch, add authentication, server-side validation, rate limits, content moderation, anti-cheat checks, privacy policy, and database RLS policies. Current static prototype is not a production-secure competitive service.
