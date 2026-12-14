# Putting CALLOW SCHOOL on TestFlight

On the Mac, signed in to Xcode with the team's Apple account.

1. App Store Connect: make the app, bundle id `com.codemusic.callow`, name "Callow School" (DRAFT).
2. The bundle id needs the **Keychain Sharing** capability with the group `com.codemusic.daemons` (every daemon app
   lists the same group, so one sign-in reaches them all). `app.json` already asks for it.
3. Build:
   ```sh
   npm ci
   EXPO_PUBLIC_CALLOW_SITE=https://your-site npx expo prebuild -p ios --clean
   open ios/*.xcworkspace
   ```
   In Xcode: the scheme in Release, Any iOS Device, Product > Archive, then Distribute App > TestFlight.
4. Raise `ios.buildNumber` in `app.json` before the next upload.

The site's address can also be typed on SIGN IN, so a build without one still works.
