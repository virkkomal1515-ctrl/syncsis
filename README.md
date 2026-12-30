# SyncSis

Your bestie for remembering things on foggy, low-energy days. Tap how you feel, type what you can't forget, and stop there.

## What it does

- **Today:** one question with six faces. A tap saves it, and SyncSis answers with something useful, like moving today's to-dos to tomorrow
- **One box for everything:** type "Call the dentist tomorrow at 5" and it becomes a reminder. Without a time it becomes a note. "Period started" logs your period
- **My things:** reminders that ring while the app is open, quiet notes, and a journal
- **My cycle:** past periods, patterns in what you logged, and short reads. It never predicts dates

## Try it

```bash
npm install
npm run dev
```

Open http://localhost:5173. Without Supabase settings, accounts are off and you can only open the demo, which has made-up data saved in your browser.

## Connect Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, paste and run `supabase/migrations/20261230000000_init.sql`. This makes the tables and the privacy rules.
3. In **Authentication > URL Configuration**, set the Site URL to `http://localhost:5173`. Change it to your real address after you deploy.
4. Copy `.env.example` to `.env.local`. Fill in the project URL and the **publishable** key from the **Connect** panel. Never put the secret key in this app.
5. Restart `npm run dev` and create an account.

The publishable key is meant to be public. Row level security in the database is what keeps each person's data private, and `supabase/rls.test.ts` tests it.

## How the code is laid out

| Where | What |
| --- | --- |
| `src/pages`, `src/components` | The screens |
| `src/store.tsx` | Loads the data once and reloads it after every save |
| `src/lib/backend.ts` | The list of things storage must be able to do |
| `src/lib/supabaseBackend.ts`, `demoBackend.ts` | The two versions of that list |
| `src/lib/feelings.ts` | Turns the six faces into a check-in |
| `src/lib/understand.ts` | Reads a typed line and finds the day and time. Simple rules, no AI |
| `src/lib/patterns.ts` | The pattern rules, with no UI in them |
| `supabase/migrations` | Tables, privacy rules and grants |

Built with React, TypeScript, Material UI, Vite and Supabase. Run the tests with `npm test`.

## Good to know

SyncSis only counts what was logged. It does not diagnose anything and is not medical advice.
