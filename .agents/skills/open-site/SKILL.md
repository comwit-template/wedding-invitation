---
name: open-site
description: Turn the sample wedding invitation into the couple's own invitation. Fits the names, date, venue, greeting, photos, accounts, colors, tab title and share image to them, connects database and storage, copies the invitation and its photos, prepares the admin and switches the site to receive real guest replies. Use when the user sends the setup message with their wedding details, asks to fit the invitation to them, connect a database or storage, edit the invitation in the admin, receive real replies, change the reply deadline, or asks why the admin is closed or a reply did not arrive.
---

# Open the invitation

The tables, migration and admin already exist; only the database and storage are not
connected. What visitors see now is a sample from `src/lib/sample-site`, and a reply stays
in the visitor's own browser. This skill makes that sample the couple's invitation, then
moves it into the database so they edit it in the admin.

Run it from start to finish.

- The setup message with wedding details, or "우리 결혼식에 맞게 바꿔 줘": fit the invitation
  first (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:site` says the stored invitation was kept (safe to rerun) |
| Live | `list_envs` has `NEXT_PUBLIC_SITE_MODE=live` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/sample-site/content.ts`. Note what is filled in, what is blank and what still
   says 차윤재, 임서하, 아이보리 온실, ○○○ or 000. If the site is already live, change it in the
   admin instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, how the two names should look on the cover (Korean or English), phone numbers to
   show, whether to ask about meals, the day guests' replies are deleted (suggest one month
   after the wedding), and the admin email and password (step 9). Do not ask again for what
   was given. If they say to decide or leave something open, turn that section off or keep
   the placeholder and list it at the end. Keep working on what is already known.
3. **Fit the invitation.** Change every place in the table below, then open it at 1440px and
   390px and send one reply. `grep -rnE "차윤재|임서하|Yunjae|Seoha|아이보리 온실" src docs/brand`
   must find nothing.
4. **Say what will happen.** A database and a public photo storage will be created, the
   invitation copied in, and the site switched to receive real replies at the end. The setup
   message or a request to connect is the approval for the remaining steps, migration
   included: go on without asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Call the Comwit MCP `setup_database`, then `setup_storage` with
   `"public": true`, and run every returned `nextSteps`. On `not_ready`, recheck
   `list_cloud_resources` at the interval it returns. Keep the existing `schema.ts`,
   `src/server/db/index.ts`, `src/server/storage/index.ts` and `src/lib/image.ts`.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the invitation.** Run `pnpm seed:site`. It uploads the photos in two sizes and
   saves the invitation. It never overwrites an invitation that is already stored.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SITE_MODE=live`, a long random `ADMIN_AUTH_SECRET` if missing (changing it
   signs everyone out), and the admin path. `pnpm admin:path` writes the path to `.env`;
   register the same `NEXT_PUBLIC_ADMIN_BASE_PATH` in `upsert_envs`. Also register the live
   address as `SITE_URL` in `upsert_envs` if it is missing or the domain changed.
9. **Admin account.** The owner chooses the login email and password. Put them in `.env` as
   `ADMIN_INITIAL_EMAIL` and `ADMIN_INITIAL_PASSWORD` and run `pnpm admin:create`, which
   removes both lines. Follow `src/services/admin/.ai.md`; never invent or show them.
10. **Check, then publish.** Locally compare the invitation with what you checked in step 3
    (or the sample). Send one test reply, change it, find it in the admin totals, then delete
    it. Run `pnpm run validate` and `pnpm test`, commit, push, publish and open the live site.
    Tell them to send the link to themselves in KakaoTalk once before sending it to guests:
    KakaoTalk keeps the first share image it sees.

## What to change for the couple

Use only what they gave. Never invent family names, accounts, addresses, parking or bus
details; turn the part off or leave the placeholder and list it at the end.

| What | Where |
| --- | --- |
| Names, cover names, parents, phone numbers | `hosts` in `src/lib/sample-site/content.ts` |
| Date and time | `event` in the same file. The calendar, the weekday and the bottom bar follow it. |
| Greeting, calendar note, closing words | `greeting`, `date`, `closing` |
| Venue, address, directions | `place`. The three map links search the address. |
| Accounts | `gift`. Remove a group they do not want; turn the section off if they want none. |
| Reply deadline, deletion day, meals | `reply`. `deleteAfter` must be after the wedding. |
| Title, description and photo in messengers | `share`, `public/og.png` (edit `docs/brand/og.html` and capture it at 1200×630) and `src/lib/seo/site-config.ts` |
| Small name printed at the top and bottom | `cover.mark`. Empty hides it. |
| Order of sections, sections to hide | `sections` |
| Photos | Run `node scripts/photos.mjs <folder>` and put the printed sizes in `content.ts`. The cover, `place.photo`, `gift.photo` and `reply.photo` are portrait (4:5 on a computer); the gallery takes any mix and never crops. Without photos, keep the samples and say which ones must be replaced before sending. |
| Colors | The `:root` block in `src/app/globals.css`, the same background in `src/app/manifest.ts` and `themeColor` in `src/app/layout.tsx`. Keep text contrast at 4.5:1 or more. |
| Reply sentence, section names, consent | `src/lib/site/copy.ts` |
| First birthday, pop-up, conference | `docs/other-events.md` |
