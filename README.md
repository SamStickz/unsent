# Unsent

React + Vite website and Capacitor 8 Android/iOS projects.

## Run the UI

```sh
npm install
npm run dev
```

Open the URL Vite prints. `/` is onboarding and leads to sign-in. All app pages
under `/app/*` require a Supabase session, including Home, The Void and Profile.
There is no public preview: old `/preview/*` links redirect into the protected app.
Mock posts never go to Supabase. Private Write and Keep still use existing Supabase code.

The preview feed contains fictional posts and generated aliases. Search, mood
filters, Latest/Most felt ordering, reactions, mock reply threads, and creating preview posts work
in memory. Refresh resets posts, replies, and reactions; the preview alias lasts for the
browser session. Replace `src/lib/mockFeed.js` with a real feed repository when
building the backend. No federation is implemented.

## Native mobile projects

- `android/`: Android Studio/Gradle project.
- `ios/App/App.xcodeproj`: Xcode project with Swift Package Manager dependencies.
- `capacitor.config.json`: app ID `com.samstickz.unsent`, bundled assets in `dist`.
- `src/lib/native.js`: platform detection, optional haptics, keyboard visibility,
  Android Back handling. Platform CSS lives in `src/styles/theme.css`.

Use Node 22+, the Android Studio/SDK and Java versions required by Capacitor 8
for Android. iOS compilation requires a Mac with Xcode. See the
[Capacitor 8 setup guide](https://capacitorjs.com/docs/v8/getting-started/environment-setup).
The generated projects are development scaffolds, not signed store releases.
App icons, signing, store metadata, and device QA remain release work.

```sh
npm run native:sync
npm run android:open
npm run android:run
# On macOS:
npm run ios:open
npm run ios:run
```

`native:sync` builds in native mode and syncs both projects. Native mode disables
PWA service-worker generation so bundled mobile assets are not replaced by a
website offline cache. `npm run build` still builds the website/PWA.

During local development, `/app/home?platform=ios` and
`/app/home?platform=android` preview platform styling. They do not emulate a
phone or run native APIs; actual builds always use Capacitor's detected platform.

## Validation

```sh
npm run build
npm run build:native
```

Native projects were generated and synced on Windows. APK/IPA compilation and
real-device behavior need the platform toolchains; a web build is not a signed
native binary. The current private-writing backend and payment flows have not
been migrated as part of the UI work.

### Profile, bookmarks, and drafts

Profile links to your own Void posts and saved community posts. Bookmarks are separate from private Letters/Keep. Saves, hides, mutes, and demo reports are in-memory UI state and reset on reload; reports do not reach a moderation service. Hidden posts and muted aliases can be restored from Profile.

Unfinished letters (including recipient, mood, and capsule settings) and Void posts survive app navigation in memory. They clear on reload or sign-out and are never stored on disk by the draft feature. The UI currently has no writing limits or upgrade prompts. All new collection routes remain behind the existing authentication guard.

### Platform navigation styles

The app uses React and Capacitor, not Framework7. iPhone/iPad browsers and native iOS builds get a translucent floating tab bar with filled active icons. Android browsers and native builds get a Material-style navigation bar with a tonal active pill. Desktop browsers keep the neutral web navigation. In development, open `/app/home?platform=ios` or `/app/home?platform=android` in a narrow viewport to compare styles. Native builds always use the actual platform.
