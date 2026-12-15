# Unsent

React + Vite website and Capacitor 8 Android/iOS projects.

## Run the UI

```sh
npm install
npm run dev
```

Open the URL Vite prints. `/` is onboarding and leads to sign-in. All app pages
under `/app/*` require a Supabase session and a saved account alias, including Home, The Void and Profile.
There is no public preview: old `/preview/*` links redirect into the protected app.
Mock posts never go to Supabase. Private Letters and Keep still use existing Supabase code.

The preview feed contains fictional posts and generated aliases. Search, mood
filters, Latest/Most felt ordering, reactions, mock reply threads, and creating preview posts work
in memory. Refresh resets posts, replies, and reactions. Posts and replies use the account’s saved alias. Replace `src/lib/mockFeed.js` with a real feed repository when
building the backend. No federation is implemented.

## Native mobile projects

- `android/`: Android Studio/Gradle project.
- `ios/App/App.xcodeproj`: Xcode project with Swift Package Manager dependencies.
- `capacitor.config.json`: app ID `com.samstickz.unsent`, bundled assets in `dist`.
- `src/lib/native.js`: platform detection, optional haptics, keyboard visibility,
  Android Back handling. Platform tab CSS lives in `src/styles/platform-tabs.css`.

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

Unfinished letters (including recipient, mood, and capsule settings), Void posts, and replies are saved to account-scoped sessionStorage in the current browser tab and recover after refresh. They are not synced across devices, and signing out clears them. If browser storage is unavailable, drafts stay in memory and the writing UI explains that refresh recovery is unavailable. The UI currently has no writing limits or upgrade prompts. All new collection routes remain behind the existing authentication guard.

### Platform navigation styles

The app uses React and Capacitor, not Framework7. iPhone/iPad browsers and native iOS builds get a translucent floating tab bar with filled active icons. Android browsers and native builds get a Material-style navigation bar with a tonal active pill. Desktop browsers keep the neutral web navigation. In development, open `/app/home?platform=ios` or `/app/home?platform=android` in a narrow viewport to compare styles. Native builds always use the actual platform.

### Release a private letter

In Keep, choose **Release this letter** on an unsealed letter. Review and edit a separate copy, optionally change its feeling, then confirm before posting to the mock Void feed. Recipient/account metadata and private reflections are excluded. The original private letter is never updated or deleted by this flow. Cancelling discards only the review copy. Sealed letters cannot be released. Demo posts reset on reload; this feature does not add a public backend.

### Account alias flow

Signup collects account details, then shows generated alias options before creating the account. The selected alias is saved in the existing Supabase auth user metadata. After signup, users verify their email if required and sign in explicitly. Existing accounts use their saved `profiles.void_name` as a fallback. Signed-in accounts without an alias must complete `/choose-alias` before any `/app/*` page is shown. No random session alias is used for posting. This is a frontend access flow; authoritative alias availability and server permissions remain part of future backend work.

### Find and export kept writing

Keep supports search by readable words or recipient, feeling/type filters, and newest/oldest ordering. Export results downloads readable letters and their private reflections as TXT or JSON. Sealed text stays out of search and exports until its unlock date. Downloaded exports are local files; no export service is called.

### Fixed account aliases

Aliases are fixed for the first launch. Users can regenerate options before confirming a signup alias. Sign-in always uses that saved alias. Existing accounts without an alias can choose one once; the setup page redirects accounts that already have a name. Profile has no rename control, and old `/app/change-alias` links return to Profile. The future backend must enforce alias immutability and availability; editable auth metadata is not a server security boundary.

### Dedicated conversations

Every Void post has a protected `/app/void/post/:postId` page with full text, reactions, bookmarks, reply sorting, and a draft-preserving reply composer. Post text, reply counts, featured conversations, saved posts, and your own posts link to it. Back navigation preserves feed search/feeling/sort parameters and restores the remembered feed position after mock data loads. Missing or refreshed-away demo posts show a useful unavailable screen. Private letter release links to the shared copy’s conversation; private source letters are never used as public post IDs. Posts/replies still use the mock repository and reset on reload. The route requires sign-in and the account’s fixed alias.

### Safety and feed controls (frontend demo)

Post and reply options open a shared report/mute/block review dialog. Reports require a reason, support up to 500 characters of optional context, and can also hide the reported post. No report is transmitted or monitored. Mute and block require explicit confirmation and hide that alias’s public posts and replies locally; demo blocking does not restrict another account’s ability to interact. Profile → Safety & feed controls manages blocked/muted aliases, hidden posts, and local report history. Undoing one control does not undo others. Bookmarks remain saved while their content is hidden. Preferences and report context are in memory, reset on refresh, and clear on account changes/sign-out. Real blocking, durable preferences, and a moderation queue require the future backend. These actions never alter private letters.

### Accessibility and mobile readability

Text follows the browser’s normal sizing and zoom controls. UI type uses relative units; theme text contrast and control borders are stronger. Skip links, labelled private reflections, keyboard-friendly content actions, and a native export-card dialog improve keyboard and assistive-technology access. Navigation spacing follows the actual tab bar and header size so enlarged labels do not cover content.

Responsive browser checks covered onboarding and login at 320px with 200% text, plus default text at 390px. Skip links focus the main content; no horizontal page overflow remained in those checked states. Real Android/iPhone browsers, VoiceOver/TalkBack, and signed-in visual flows still need hands-on checks. This is not a claim of full WCAG conformance. Reference benchmarks: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html and https://www.w3.org/WAI/WCAG22/Understanding/reflow.html.

### Spaces placeholders

Spaces is a protected placeholder page linked from the drawer and desktop navigation. The sample communities are ideas only: no joining, creation, posting, invites, or community backend is implemented.

### Interface languages

English, French and Spanish are available from onboarding, the drawer and Profile. The selection is saved on this device and updates the document language and interface copy. Aliases, post content, replies and private writing are preserved as written. Feeling values stay stable while their display labels are translated. The onboarding letter card now sizes to its content on mobile instead of being cropped.
