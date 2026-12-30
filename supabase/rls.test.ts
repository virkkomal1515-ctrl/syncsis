/** Runs the real migration in an in-memory Postgres and checks that people cannot reach each other's data. */
import { readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { btree_gist } from '@electric-sql/pglite/contrib/btree_gist'
import { beforeAll, expect, test } from 'vitest'

const A = '00000000-0000-0000-0000-00000000000a'
const B = '00000000-0000-0000-0000-00000000000b'
let db: PGlite

const as = <T = any>(user: string | null, sql: string) => db.transaction(async (tx) => {
  await tx.exec(`set local role ${user ? 'authenticated' : 'anon'}; set local request.jwt.sub = '${user ?? ''}';`)
  return (await tx.query<T>(sql)).rows
})

beforeAll(async () => {
  db = new PGlite({ extensions: { btree_gist } })
  // The parts of Supabase that the migration relies on.
  await db.exec(`
    create role anon; create role authenticated;
    create schema extensions; create schema auth;
    grant usage on schema auth, extensions to anon, authenticated;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
    insert into auth.users values ('${A}'), ('${B}');
    set search_path to public, extensions;
  `)
  await db.exec(readFileSync(new URL('./migrations/20261230000000_init.sql', import.meta.url), 'utf8'))
  await as(A, `insert into notes (title, body) values ('', 'mine')`)
  await as(A, `insert into journal (date, body) values ('2026-01-01', 'mine')`)
  await as(A, `insert into reminders (title, date, time, repeat) values ('Tablet', '2026-01-01', '08:00', 'daily')`)
  await as(A, `insert into reminder_done (reminder_id, date) select id, '2026-01-01' from reminders`)
  await as(A, `insert into checkins (date, head) values ('2026-01-01', 1)`)
  await as(A, `insert into periods (start_date, end_date) values ('2026-01-10', '2026-01-14')`)
}, 60_000)

const tables = ['notes', 'journal', 'reminders', 'reminder_done', 'checkins', 'periods']

test.each(tables)('%s: only the owner can see, change or delete a row', async (t) => {
  expect(await as(A, `select * from ${t}`)).toHaveLength(1)
  expect(await as(B, `select * from ${t}`)).toHaveLength(0)
  expect(await as(B, `update ${t} set user_id = '${B}' returning *`)).toHaveLength(0)
  expect(await as(B, `delete from ${t} returning *`)).toHaveLength(0)
  await expect(as(null, `select * from ${t}`)).rejects.toThrow('permission denied')
  expect(await as(A, `select * from ${t}`)).toHaveLength(1)
})

test('nobody can write a row in someone else\'s name', async () => {
  await expect(as(B, `insert into notes (user_id, title, body) values ('${A}', '', 'x')`)).rejects.toThrow('row-level security')
  await expect(as(A, `update notes set user_id = '${B}'`)).rejects.toThrow('row-level security')
})

test('nobody can tick off someone else\'s reminder', async () => {
  const [{ id }] = await as<{ id: number }>(A, 'select id from reminders')
  await expect(as(B, `insert into reminder_done (reminder_id, date) values (${id}, '2026-01-02')`)).rejects.toThrow('foreign key')
})

test('one person\'s periods cannot overlap, but two people\'s can', async () => {
  await expect(as(A, `insert into periods (start_date) values ('2026-01-14')`)).rejects.toThrow('periods_no_overlap')
  await expect(as(A, `insert into periods (start_date, end_date) values ('2026-03-02', '2026-03-01')`)).rejects.toThrow('periods_end_after_start')
  expect(await as(B, `insert into periods (start_date) values ('2026-01-12') returning id`)).toHaveLength(1)
})
