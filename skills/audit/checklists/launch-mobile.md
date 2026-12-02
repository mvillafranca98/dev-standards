# Launch: mobile apps

App Store and Google Play specifics. Run launch.md too (backend, payments, monitoring). Store rules verified 2026-09-24; they change every year, so re-check.

### MOB-01 | critical | mobile + public-signup
**Account deletion is in the app.** Users can start deleting their account inside the app (Apple 5.1.1(v)); Google Play also requires a web link for deletion requests, listed in the Data safety form. Deletion must behave as LEG-04 describes.
- Check: the delete flow in settings; a web deletion page.

### MOB-02 | critical | mobile
**Privacy declarations match reality.** The App Store privacy details and the Google Play Data safety form match the Data inventory, including what each third-party SDK collects. iOS: a privacy manifest (`PrivacyInfo.xcprivacy`) declares required-reason APIs, and third-party SDKs ship their own manifests.
- Check: SDK list compared with the declarations (the store forms are MANUAL); `PrivacyInfo.xcprivacy` exists (Expo: `ios.privacyManifests` in the app config).

### MOB-03 | high | mobile + payments
**Restoring purchases works.** A "Restore Purchases" control exists (Apple 3.1.1); purchases come back after deleting and reinstalling the app and on a second device; subscription status stays in sync with your backend (e.g. RevenueCat or store server notifications).
- Check: the restore call in code; server notification handling; the reinstall test is MANUAL (record the date).

### MOB-04 | high | mobile + accounts
**Reviewers can get in.** The App Review notes include a working demo account (or demo mode) with the backend live, plus notes on anything non-obvious.
- Check: MANUAL.

### MOB-05 | high | mobile
**You can hotfix without a store review.** An over-the-air update path for JS or Dart fixes: Expo EAS Update for React Native, Shorebird for Flutter. Microsoft CodePush was retired with App Center in March 2025. Apple allows over-the-air updates for bug fixes only, not new features (guideline 2.5.2).
- Check: `expo-updates`/EAS config, Shorebird config, or another over-the-air SDK.

### MOB-06 | high | mobile
**Crash reports are readable.** Crashlytics or Sentry is installed, and dSYMs and ProGuard/R8 mapping files are uploaded with each build so stack traces are symbolicated.
- Check: SDK setup; the upload step in the build config.

### MOB-07 | high | mobile
**Old versions can be stopped.** Remote config can show a "please update" screen below a minimum version and switch features off (see LCH-04).
- Check: a version check at launch; remote config.

### MOB-08 | medium | mobile
**Updates roll out gradually.** App Store phased release and Google Play staged rollout are on for updates.
- Check: MANUAL (store consoles), or release settings in fastlane or EAS Submit.

### MOB-09 | medium | mobile
**Current store build requirements are met.** Android targets the API level Google Play requires (API 36 since Aug 31, 2026); iOS builds use the Xcode version Apple requires (Xcode 26 since Apr 28, 2026); the age-rating questionnaire is up to date.
- Check: `targetSdkVersion` or the app config; build tool versions; the questionnaire is MANUAL.

### MOB-10 | medium | mobile
**Tested on real devices.** TestFlight and Play internal testing with real users, on at least one small screen, one large screen, and the oldest OS version you support.
- Check: MANUAL.

### MOB-11 | medium | mobile
**Permissions are requested in context.** Notifications, location, camera, contacts and the like are requested when the feature needs them (not at first launch), with a clear purpose string, and the app still works if the user says no.
- Check: permission requests at startup; `Info.plist` purpose strings; Android manifest permissions.

### MOB-12 | low | mobile
**A bad network doesn't break the app.** Offline or slow connections show a clear state and retry; no endless spinners.
- Check: network error handling in data-fetching code.
