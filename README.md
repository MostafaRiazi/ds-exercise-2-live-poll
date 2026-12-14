# Classroom poll — Exercise 2.1

Three short multiple-choice questions for the *Four paired observations* slide. Students read the questions on the projected slide and answer on their phones. The instructor opens and closes the whole three-question round, then displays aggregate results and the correct options.

## Try the interface locally

1. In this folder, run `python -m http.server 8765`.
2. Open `http://localhost:8765/admin.html?demo=1` in a browser.
3. Select A, B and C as the correct answers and click **Save questions & prepare**, then **Open poll**.
4. Open `http://localhost:8765/?demo=1` in another tab of the **same browser**, answer all three questions, and return to the instructor tab.
5. Click **Close poll**, then **Show results**.

Demo mode stores data in that browser only. It is not a shared server: the QR code will not work for students on other phones. Production requires the following setup. Opening files directly with `file://` does not work.

## Go live with Firebase and GitHub Pages

These steps require your own Google/Firebase and GitHub accounts. Do not put passwords or service-account private keys in the repository.

1. Create a Firebase project on the free Spark plan. Register a **Web app** in Project settings; copy its public web configuration. Create a **Realtime Database**, choose the region, and copy its exact database URL.
2. In Authentication > Sign-in method enable **Anonymous** and **Email/Password**. In Authentication > Users, add an instructor email/password and copy that account's UID. The email account is for the instructor only; students never enter a name or email.
3. Replace every `REPLACE_WITH_TEACHER_UID` in `database.rules.json` with that UID. Paste the resulting JSON into Realtime Database > Rules, publish it, and verify that the rules were saved. Keep the UID exact. Never leave the database in test mode or open read/write mode.
4. In `firebase-config.js`, enter the web configuration including `databaseURL` and change `firebaseEnabled` to `true`. Firebase web API configuration is public client configuration, not a secret. The security rules and instructor password protect the data.
5. Create a GitHub repository, upload these files, then enable **Settings > Pages > Deploy from a branch** (main branch, root). Open the resulting HTTPS URL. Add your `YOURNAME.github.io` domain to Firebase Authentication > Settings > Authorized domains if necessary.
6. Open `<your-pages-url>/admin.html`, sign in as the instructor, prepare the three options and select the correct answer for each question. The original options have the intended answers A, B, C; check them against the exercise before class. Save the round.
7. Show the QR code and let students scan it. Open the poll, then close it once their time is up. Click **Show results** separately. Present the charts on the projector. The teacher console needs an internet connection and can be used from a laptop or phone.
8. Test the complete deployed system with several independent phones and the actual classroom network before the session. The included local demo does not validate Firebase rules, authentication, deployment or load.

## Notes and limits

- Correct answers are entered in the teacher console and stored under a Firebase path that is teacher-only until results are published. Response records are teacher-only, except that each anonymous participant may read their own answers. Anonymous users cannot write after the poll is closed, as enforced by the rules.
- Students may change their answers while the round is open. Each browser authentication account submits one response per question. This is not a secure identity or anti-cheating system: another browser, device or cleared browser data can create another identity. A student can still capture or photograph the screen.
- The app does not ask for names, but Firebase may process network and usage data, and an anonymous account has an identifier. Do not describe this as guaranteed untraceable or as a substitute for institutional privacy review.
- A new round permanently clears the previous round's responses. Export or record the results before preparing a new round if needed.
- The Spark plan currently allows 100 simultaneous Realtime Database connections in total, including the instructor and extra tabs; other quotas also apply. Users connecting at once from a shared network can encounter Firebase anonymous-signup rate limits. Check current provider terms and test before use.
- The QR library and Firebase SDK are loaded over the internet. This is an instructional prototype and has not been independently security-audited or load-tested.
