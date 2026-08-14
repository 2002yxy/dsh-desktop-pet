# macOS signing and notarization

The stable release must contain a Developer ID-signed, notarized, and stapled `DeepSeekPet.app`. Signing keys and notarization credentials stay in the maintainer's macOS keychain and must never be committed to this repository. Follow Apple's [Developer ID certificate guide](https://developer.apple.com/help/account/certificates/create-developer-id-certificates), [notarization requirements](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution), and [custom command-line workflow](https://developer.apple.com/documentation/security/customizing-the-notarization-workflow).

## One-time Apple setup

1. Join the Apple Developer Program. The Account Holder creates a **Developer ID Application** certificate in Certificates, Identifiers & Profiles, or through Xcode's account settings.
2. Install the certificate and its private key in the login keychain. Confirm that macOS sees it:

   ```sh
   security find-identity -v -p codesigning
   ```

   Copy the complete identity text beginning with `Developer ID Application:`. Do not export or share its private key.
3. Find the ten-character Team ID in the Apple Developer account.
4. Create an app-specific password for the Apple Account, then store it interactively in the keychain:

   ```sh
   xcrun notarytool store-credentials "dsh-nailong-notary" \
     --apple-id "YOUR_APPLE_ID" \
     --team-id "YOUR_TEAM_ID"
   ```

   Enter the app-specific password only at the prompt. Validate the stored profile:

   ```sh
   xcrun notarytool history --keychain-profile "dsh-nailong-notary"
   ```

## Build the stable artifact

Install the repository dependencies, then run:

```sh
APPLE_SIGNING_IDENTITY="Developer ID Application: YOUR NAME (TEAMID)" \
APPLE_NOTARY_PROFILE="dsh-nailong-notary" \
pnpm run release:macos
```

The command rebuilds the universal arm64/x86_64 helper, enables Hardened Runtime and a secure timestamp, submits a ZIP to Apple's notary service, staples the returned ticket to the `.app`, and verifies it with `codesign`, `stapler`, and Gatekeeper.

Then create and checksum the package:

```sh
pnpm pack
shasum -a 256 dsh-desktop-pet-0.1.0.tgz
```

`pnpm pack` runs the release verifier again. Stable packaging fails if the app is unsigned, lacks Hardened Runtime or a timestamp, has no stapled ticket, or Gatekeeper rejects it.

## Credential safety

- Never put the Apple Account password, app-specific password, certificate private key, `.p12`, or App Store Connect API key in source files, shell history, release notes, or GitHub issues.
- Revoke and replace the Developer ID certificate immediately if its private key is exposed.
- Use a dedicated CI keychain and encrypted GitHub secrets if signing later moves to CI.
