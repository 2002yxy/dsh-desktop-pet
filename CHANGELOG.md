# Changelog

## 0.1.0

- Promotes the validated animated desktop-pet workflow to the first stable release.
- Requires the universal macOS helper to be Developer ID-signed with Hardened Runtime and a secure timestamp.
- Adds scripted Apple notarization, ticket stapling, Gatekeeper verification, and stable-release enforcement.
- Rebrands the helper bundle as Nailong Desktop Pet under the community-owned bundle identifier.

## 0.1.0-alpha.2

- Rebuilds all five bundled characters as Hatch v1 nine-state, 57-frame animated atlases with strict transparent PNG output.
- Replaces static custom pets with generated-3D or automatic local-2.5D animated hatching.
- Makes the image-generation credential optional; DeepSeek-only setups now complete through the local 2.5D fallback.
- Isolates the dominant uploaded subject and removes connected background plus unrelated surrounding components in the local path.
- Closes Settings after staging the editable `/create-desktop-pet` request so the conversation composer is immediately visible.
- Updates the native macOS helper, browser fallback, persisted custom-pet schema, packaged Skill, and release verification for animated atlases.

## 0.1.0-alpha.1

- Initial community preview.
- Adds the DeepSeek whale and four preset characters.
- Adds a transparent macOS desktop companion with hover and directional drag motion.
- Adds custom raster upload and a text-only-model-compatible desktop-pet creation Skill.
- Adds per-character size and motion settings plus Session activity states.
