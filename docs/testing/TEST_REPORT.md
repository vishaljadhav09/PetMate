# Kinly test report

30–31 December 2026. Bugs are in [BUG_LIST.md](BUG_LIST.md). Checks that need a phone are in [DEVICE_CHECKLIST.md](DEVICE_CHECKLIST.md).

## Verdict

**Not ready for a public release yet.** The app's own code passes every automated test, but three things are still unproven:

1. The database and edge function fixes are not live. They were only run locally, and `delete-account` not at all.
2. Nothing has been tested on a real phone.
3. The open P1 and P2 items need a decision.

## Results

| Test type                         | Result                                                | Command                              |
| --------------------------------- | ----------------------------------------------------- | ------------------------------------ |
| Unit and component                | 295 of 295 pass, 37 files                             | `npm test`                           |
| Functional, in a browser          | 37 of 37 pass                                         | `npm run test:e2e`                   |
| Screen sizes                      | 8 of 8 pass                                           | included in `npm run test:e2e`       |
| Accessibility scan (WCAG 2.2 AA)  | 50 of 50 pass: 25 screens and dialogs, light and dark | `npm run test:a11y`                  |
| Types, lint, format, translations | Pass                                                  | `npm run validate`                   |
| Android bundle                    | Builds, 6.8 MB code                                   | `npx expo export --platform android` |

| Coverage   | Before | After |
| ---------- | ------ | ----- |
| Statements | 8%     | 73%   |
| Branches   | 11%    | 65%   |
| Functions  | 5%     | 70%   |
| Lines      | 7%     | 74%   |

By area (lines): form rules 100%, hooks 95%, services 94%, feature components 72%, shared components 59%. The shared components without tests are Accordion, Badge, DetailRow, Divider, ListItem, Menu, ProgressBar, RadioGroup, Skeleton and Snackbar.

## How to run the browser tests

Run `npm run test:e2e:build` first, and again after changing the app. Chrome must be installed. The tests use a made-up backend: the build stops if your real Supabase address is in it, and a test fails if the app contacts an unknown server. Your real data is never touched.

## Functional cases

| Area        | Cases, all passed                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------- |
| Session     | Signed-out redirect, session restore, offline sign-out, switching from user A to user B                       |
| Onboarding  | Profile then pet then app, skipping, failed first load                                                        |
| My pets     | Required fields, add with a failed first try, edit, change status, delete                                     |
| Discover    | Search, filters, reset, count preview, 100+ pets without repeats, map, failed search                          |
| Pet profile | Send request, refused request, incompatible pet, already accepted, pet gone, save, report, opened from a link |
| Requests    | Accept, reveal phone, complete, rate, decline, cancel, undo when saving fails                                 |
| Profile     | Edit and check phone number, match alerts, language, delete account once, failed deletion, expired session    |
| Other       | Unknown address, start in Marathi and Arabic                                                                  |

Photo and certificate upload are covered by unit and component tests only, not in the browser.

## Other checks

| Check                        | Result                                                                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Screen sizes                 | Nothing runs off the screen at 320, 360, 412, 768 and 1280 px and in landscape, on 7 screens. Marathi and Arabic checked at 320 px.                              |
| Access rules in the database | Migrations 0001 to 0012 run without errors in a throwaway local database, where 39 checks of search, privacy, certificates and badges pass. Not run on Supabase. |
| Secrets in the repository    | None found. `google-services.json` holds an Android API key, which is normal; restrict it to the app in Google Cloud.                                            |
| Dependencies                 | 48 reported issues (BUG-048), 20 packages off the Expo versions (BUG-049).                                                                                       |
| Speed                        | Only paging through 101 pets was tested. Start time and scrolling need a phone.                                                                                  |

## Not run

- Migrations 0011 and 0012 on the real Supabase project
- The edge functions on Supabase. `send-push` and `delete-photos` were run locally with fake services; `delete-account` and `cloudinary-sign` were not run
- Google sign-in, push notifications, camera roll and GPS
- TalkBack, VoiceOver, large text and right-to-left layout on a phone

## Limits of these tests

- The accessibility scan leaves out two rules that only affect the web version (BUG-037). It also ignores two false alarms: the profile button and the filter button.
- An automated scan finds only part of all accessibility problems. The TalkBack steps in the checklist are still needed.
- The new Marathi and Arabic texts were not written by a native speaker and should be reviewed.
