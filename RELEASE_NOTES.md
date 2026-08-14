# Nailong Desktop Pet · v0.1.0-alpha.1

This is the first public preview of Nailong Desktop Pet, an unofficial community plugin for DeepSeek Harness. Nailong (奶龙) is the project's lead character and visual identity.

## Highlights

- Transparent, borderless macOS desktop companion that can move across applications and Spaces.
- Five bundled character presets, including the DeepSeek whale.
- Hover and directional drag motion, saved position, and per-character size and motion settings.
- Custom-pet creation from PNG, JPEG, WebP, GIF, AVIF, or BMP through the packaged `/create-desktop-pet` Skill.
- Text-only-model-compatible local image processing and automatic return to the pet gallery.

## Install

```sh
dsh plugin --profile web add github:2002yxy/dsh-nailong-desktop-pet#v0.1.0-alpha.1
```

Restart DeepSeek Harness if the plugin does not appear immediately.

## Remove or roll back

```sh
dsh plugin --profile web remove dsh-desktop-pet
```

## Compatibility and known limitations

- Tested with the DeepSeek Harness revision recorded in `COMPATIBILITY.md`.
- The native helper supports macOS 13+ on Apple Silicon and Intel.
- The macOS helper is currently unsigned and unnotarized; macOS may require explicit approval before first launch.
- Non-macOS systems use an in-Harness fallback that cannot move outside the Harness window.
- Custom pets currently produce one static PNG; animated output and multi-state sprite packs are not included yet.
- Native clicking activates Harness but does not yet deep-link to a specific Session.
- Preferences do not sync across devices.
- Bundled preset artwork provenance and redistribution rights remain under review; see `THIRD_PARTY_NOTICES.md`.

This is an unofficial Alpha intended for testing and feedback, not a DeepSeek release.
