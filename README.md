# Syncsis

A gentle planner for foggy, low-energy days. It remembers things for you, and shows you what your body keeps repeating.

## What it does

- **Today:** a check-in that takes a few taps (head, energy, mood, sleep, body), plus today's reminders
- **Reminders:** one-time or daily, with a sound and a pop-up while the app is open
- **Notes:** things to find again later, with search
- **Journal:** a dated diary, with a small prompt if you are stuck
- **Cycle:** log periods and see past cycle lengths. It never predicts dates
- **Patterns:** compares check-ins with sleep and cycle, and says what it found in one plain sentence
- **Learn:** short articles in simple words

## Try it

```bash
npm install
npm run dev
```

Open http://localhost:5173. Without Supabase settings it runs in demo mode, with made-up data saved only in your browser.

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
| `src/lib/patterns.ts` | The pattern rules, with no UI in them |
| `supabase/migrations` | Tables, privacy rules and grants |

Built with React, TypeScript, Material UI, Vite and Supabase. Run the tests with `npm test`.

## Good to know

Patterns only counts what was logged. It does not diagnose anything and is not medical advice.
