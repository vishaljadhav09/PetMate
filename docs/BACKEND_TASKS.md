# PetMate Supabase Backend: Task Tracker

Source: `PETMATE_SUPABASE_BACKEND_GUIDE.md` (section numbers in brackets).
Legend: `[x]` done in repo, `[ ]` to do. Nothing has been run against a real Supabase project yet.

## Phase 0: Accounts and project setup [5]

- [ ] T0.1 Create Supabase projects `petmate-dev` and `petmate-prod` (region near India)
- [ ] T0.2 Create Cloudinary, Google Cloud, Expo (EAS) accounts
- [x] T0.3 Supabase CLI installed (2.122.0), `supabase init` done, `send-push` setting merged into `config.toml`. Still to do by you: `npx supabase login` + `npx supabase link --project-ref <DEV_REF>`
- [x] T0.4 `env.ts` and `.env.example` now include `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID` and `EXPO_PUBLIC_EAS_PROJECT_ID` (repo uses `EXPO_PUBLIC_SUPABASE_PUBLISHED_KEY` for the anon key). Still to do by you: fill real values in `.env`
- [ ] T0.5 Set Edge Function secrets (`WEBHOOK_SECRET`, Cloudinary keys)

## Phase 1: Database [7, 8, 9, 11.3]

- [x] T1.1 Migrations 0001-0007 written (`supabase/migrations/`)
- [x] T1.2 `supabase db push` to dev; fix any SQL errors
- [x] T1.3 Run RLS coverage query (guide section 16); all tables must show true
- [ ] T1.4 Run the 28 test cases with two test users (guide section 17.2)
- [ ] T1.5 Add yourself to `admins` (guide section 14.1)
- [x] T1.6 Generate types: `supabase gen types typescript` to `src/types/database.ts`

## Phase 2: Edge Functions and infra [10, 15]

- [x] T2.1 `send-push`, `cloudinary-sign`, `delete-account` written
- [x] T2.2 Keep-alive GitHub workflow written
- [x] T2.3 Deploy the three functions to dev
- [x] T2.4 Create the `match_requests` database webhook (INSERT + UPDATE) with the `x-webhook-secret` header
- [ ] T2.5 Add GitHub secrets for the keep-alive workflow (prod only)

## Phase 3: Auth [6, 12.2, 12.3]

- [ ] T3.1 Configure Google OAuth (web + Android client, SHA-1) and enable provider in Supabase
- [x] T3.2 Reuse `src/integrations/supabase.ts`; confirm client typed with `Database`
- [x] T3.3 Auth service: Google sign-in, sign-out, delete account (no `any`)
- [x] T3.4 Wire into existing `useAuthStore` / `useAuthInit`; gate tabs behind sign-in
- [x] T3.5 Profile screen: name, city, phone (E.164), "not verified" note
- [x] T3.6 Delete-account button in profile
- [ ] T3.7 Create EAS development build (Google sign-in needs it)

## Phase 4: Pets [12.5, 12.6, 12.9, 11]

- [x] T4.1 Update Pet types, Zod schemas and snake/camel mappers
- [x] T4.2 `petsService`: create, edit, list mine, get detail (replace mock)
- [x] T4.3 Photo upload: compress, Cloudinary signed upload, max 4 photos
- [x] T4.4 Add/edit pet form: health fields, attestation, stud fee, location
- [x] T4.5 My Pets: "pending approval" and "hidden" badges (dormant while approval is off)
- [x] T4.6 Certificate upload to private bucket; verified badge display

## Phase 5: Discover [12.8]

- [x] T5.1 GPS permission + manual city fallback
- [x] T5.2 `nearby_pets` service with radius slider, filters, pagination
- [x] T5.3 Pick "which of my pets" (`myPetId`) selector
- [x] T5.4a Real `distance_m` and "approximate location" label
- [ ] T5.4b Map markers (needs react-native-maps, a Google Maps API key and a new dev build)
- [x] T5.5 Pet detail with owner trust info

## Phase 6: Requests, ratings, reports, favorites [12.6, 12.7]

- [x] T6.1 Send request, inbox, sent lists
- [x] T6.2 Accept / decline / cancel / complete via RPC
- [x] T6.3 Contact reveal after acceptance; relative-warning UI
- [x] T6.4 Ratings after completion
- [x] T6.5 Report dialog
- [x] T6.6 Favorites
- [x] T6.7 `friendlyError` mapper and i18n strings (EN + AR) for all new text

## Phase 7: Push notifications [10.1, 12.10]

- [ ] T7.1 FCM credentials in EAS
- [x] T7.2 `registerPushToken` after sign-in
- [x] T7.3 Notification tap opens Requests tab
- [ ] T7.4 Test on a real Android device

## Phase 7b: Profile and pet details (migration 0010)

- [x] T7b.1 Resting and Matched statuses, pet weight and coat, owner bio and neighborhood, match alert switch, certificate preview with owner opt-in (code and migration)
- [x] T7b.2 `npx supabase db push` (also applies 0009, addresses), then `npx supabase functions deploy send-push` (in that order: the function reads the new `match_alerts` column)
- [ ] T7b.3 Test the five features on a device

## Phase 8: Cleanup and release [15, 16, 20]

- [x] T8.1 Mock data layer removed
- [x] T8.2 `npm run validate` and `npm test` pass (31 tests)
- [x] T8.3 Security checklist audited on dev; migration 0008 locks down function grants (re-run on prod, see `docs/RELEASE.md`)
- [ ] T8.4 Privacy policy, terms and Play data-safety: drafts in `docs/legal/`, need your review, real details and public URLs
- [ ] T8.5 Production setup: follow `docs/RELEASE.md` sections 1-6
- [ ] T8.6 Play Store closed testing, then release (`docs/RELEASE.md` section 7)
- [ ] T8.7 Backup routine and Free vs Pro decision (`docs/RELEASE.md` section 8)
