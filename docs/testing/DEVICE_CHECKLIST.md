# Kinly device checklist

For whoever tests Kinly on a real phone. Everything here is **not run** so far. Report problems with the step number.

## Before you start

1. Back up the database, then run `supabase db push`. It applies migrations 0011 and 0012. Then install a new app build: older builds can't load pets after 0012.
2. Check that `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` are set for the edge functions.
3. Run `supabase functions deploy send-push delete-photos delete-account`.
4. Install a preview build on an Android phone.
5. Prepare two Google accounts, A and B, and three dogs of breeding age: a female for A, and two males of different breeds for B.

## Must pass before release

| #   | Steps                                                                       | Expected                                                                                             |
| --- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| 1   | Install, open, sign in with Google as A.                                    | Permission prompts appear one after another, then profile setup.                                     |
| 2   | Finish the profile and add a pet with a photo and a vet certificate.        | Pet appears once. Photo and document open.                                                           |
| 3   | As B, find A's pet and send a request.                                      | A gets a notification. Tapping it opens Requests.                                                    |
| 4   | As A, before accepting, look for B's phone number.                          | Not visible anywhere.                                                                                |
| 5   | As A, accept.                                                               | Both see the other's number.                                                                         |
| 6   | On A's phone, sign out and sign in as B.                                    | Nothing of A's is shown: no favorites, requests or numbers.                                          |
| 7   | Turn on airplane mode, sign out, close the app, open it again.              | Still signed out.                                                                                    |
| 8   | Mark one of B's pets as verified, then change its breed.                    | B's verified owner badge disappears (BUG-003).                                                       |
| 9   | Use a test account with a photo and a certificate, then delete the account. | Sign-in starts fresh. Photo and certificate are gone from Cloudinary and Supabase Storage (BUG-038). |
| 10  | Add a pet on a slow connection and tap Save several times.                  | One pet is added.                                                                                    |

## Phone features

| #   | Steps                                                    | Expected                                              |
| --- | -------------------------------------------------------- | ----------------------------------------------------- |
| 11  | Refuse location, photos and notifications.               | The app still works. Address entry replaces location. |
| 12  | Close the app completely, tap a notification.            | Requests opens.                                       |
| 13  | After step 12, close the app and open it from its icon.  | Discover opens, not Requests (BUG-054).               |
| 14  | Turn airplane mode on and off while using the app.       | One offline message, then one online message.         |
| 15  | Press the Android back button on every sheet and dialog. | Closes only that sheet.                               |
| 16  | Open the keyboard in every form.                         | The active field and Save stay visible.               |
| 17  | Change to Arabic and restart.                            | Layout runs right to left, nothing overlaps.          |
| 18  | Change to Marathi.                                       | No cut-off text.                                      |
| 19  | Switch the phone between light and dark.                 | All text stays readable.                              |

## Accessibility

| #   | Steps                                           | Expected                                         |
| --- | ----------------------------------------------- | ------------------------------------------------ |
| 20  | Turn on TalkBack and complete steps 2, 3 and 5. | Possible without looking at the screen.          |
| 21  | With TalkBack, swipe through a pet card.        | Details, heart and "View profile" are each read. |
| 22  | With TalkBack, submit an empty form.            | The errors are read out.                         |
| 23  | Set the largest text size.                      | Text is not cut off and buttons still work.      |
| 24  | Turn on "remove animations".                    | Currently expected to fail (BUG-053).            |

## Speed

| #   | Steps                                    | Expected                       |
| --- | ---------------------------------------- | ------------------------------ |
| 25  | Start the app on an older phone.         | Usable within about 3 seconds. |
| 26  | Scroll quickly through 100 or more pets. | Smooth, no blank cards.        |

## iPhone

Do BUG-047 first, then repeat every step with VoiceOver instead of TalkBack.
