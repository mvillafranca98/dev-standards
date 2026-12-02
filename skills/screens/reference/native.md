# Native capture: iOS Simulator and Android Emulator

Both tools are free. The iOS Simulator comes with Xcode and runs only on a Mac; the Android Emulator comes with Android Studio and runs on Mac, Windows and Linux. A Mac covers both. These commands come from the tools' documentation and haven't yet been tried on the user's machines, so adjust device names to what `xcrun simctl list` and Android Studio's Device Manager show.

## 1. Check the tools (ask before installing anything)

| Need | Check | If it's missing |
|---|---|---|
| iOS Simulator (Mac) | `xcrun simctl list devices available` | Install Xcode from the App Store, open it once, and add an iOS platform in Xcode > Settings > Components |
| Android Emulator | `adb version` and `emulator -list-avds` (they're in the Android SDK's `platform-tools` and `emulator` folders) | Install Android Studio and add the devices below in Device Manager |
| Moving through the app | `agent-device doctor` | `npm install -g agent-device@latest` (needs Node 22.12+) |

## 2. Devices
Use the set's devices that have a `native` hint in devices.json. Typical ones:
- Android: Small Phone, Medium Phone, Pixel Fold (folded and unfolded), Pixel Tablet.
- iOS: the smallest iPhone, the largest Pro Max, an 11-inch iPad.

Create missing ones in Device Manager or with `xcrun simctl create "ds-<device id>" "<device type>"` (types from `xcrun simctl list devicetypes`). Name them with a `ds-` prefix so they're easy to find and delete later.

## 3. Build and install the app
- Expo: `npx expo run:ios --device "<simulator name>"` or `npx expo run:android`. Expo Go (`npx expo start`, then press i or a) works if the app has no custom native code.
- Flutter: `flutter run -d <device id>`.
- React Native CLI: `npx react-native run-ios --simulator "<name>"` or `npx react-native run-android`.
Point the app at a local or staging backend and sign in with a test account. Ask the user for one, or let them sign in on the simulator themselves.

## 4. Modes
The modes are the ones in devices.json: light, dark and large-text. Language isn't a mode. Set the project's locale (for example es-HN) once, before capturing, and keep it for every mode. Relaunch the app after changing text size or language so it picks them up.

| Mode | iOS Simulator | Android Emulator |
|---|---|---|
| light / dark | `xcrun simctl ui <udid> appearance light` / `dark` | `adb -s <serial> shell cmd uimode night no` / `yes` |
| large-text | `xcrun simctl ui <udid> content_size accessibility-extra-extra-extra-large` (reset: `large`) | `adb -s <serial> shell settings put system font_scale 2.0` (reset: `1.0`) |
| language (es-HN) | `xcrun simctl launch <udid> <bundle id> -AppleLanguages "(es)" -AppleLocale es_HN` | `adb -s <serial> shell cmd locale set-app-locales <package> --locales es-HN` (Android 13+) |
| landscape | Simulator menu Device > Rotate Left, or agent-device | `adb -s <serial> shell settings put system accelerometer_rotation 0`, then `adb -s <serial> shell settings put system user_rotation 1` |
| fold / unfold | not applicable | `adb -s <serial> emu fold` / `adb -s <serial> emu unfold` |

## 5. Reach each screen
- If the app has a URL scheme (`scheme` in app.json or app.config), use deep links:
  - iOS: `xcrun simctl openurl <udid> "<scheme>://<path>"`
  - Android: `adb -s <serial> shell am start -W -a android.intent.action.VIEW -d "<scheme>://<path>" <package>`
- Otherwise, use agent-device:
  - `agent-device open <app> --platform ios` (or `android`) starts a session.
  - `agent-device snapshot -i` lists what's on screen, with refs like `@e3`.
  - `agent-device press @e3 --settle` and `agent-device fill @e7 "text" --settle` act on them.
  - `agent-device close` ends the session.
  - See `agent-device help` for picking a specific device.

## 6. Capture
Save each shot as `<run>/<screen>/<mode>/<device id>.png`. Use the device ids and mode names from devices.json. `<run>` is `.screens/runs/<date-time>`.
- iOS: `xcrun simctl io <udid> screenshot <file>`
- Android: `adb -s <serial> exec-out screencap -p > <file>`
- Either: `agent-device screenshot <file>`

For a foldable, also fold or unfold with a screen open and check that the app kept its state: form input, scroll position, the current screen (FE-13).

Then build the sheets with `node "<screens skill>/scripts/contact-sheet.mjs" <run>` and review as in SKILL.md step 5. Native runs have no manifest, so add the commit yourself when you record `Last screens run`: `git rev-parse --short HEAD`.
