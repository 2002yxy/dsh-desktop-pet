# 奶龙桌宠 · v0.1.0

This is the first stable release of Nailong Desktop Pet, an unofficial community plugin for DeepSeek Harness. Nailong (奶龙) is the lead character and visual identity.

## Highlights

- Five transparent Hatch v1 animated characters with nine semantic states and 57 active frames.
- One custom-pet flow with generated 3D output when an optional image-generation credential is available and an automatic animated local 2.5D fallback otherwise.
- Local dominant-subject isolation removes connected backgrounds and unrelated surrounding components before animation.
- A DeepSeek API key is sufficient for the default flow; missing `OPENAI_API_KEY` does not block hatching or installation.
- **Create pet** closes Settings automatically and exposes the editable `/create-desktop-pet` request in the conversation composer.
- The browser fallback and universal macOS helper both play idle, movement, waving, jumping, failure, waiting, task-running, and review states.
- The macOS helper is Developer ID-signed with Hardened Runtime and a secure timestamp, notarized by Apple, and stapled for offline Gatekeeper verification.

## Install

```sh
dsh plugin --profile web add github:2002yxy/dsh-nailong-desktop-pet#v0.1.0
```

Restart DeepSeek Harness if the plugin does not appear immediately.

## Remove or roll back

```sh
dsh plugin --profile web remove dsh-desktop-pet
```

To roll back, reinstall `#v0.1.0-alpha.2` explicitly.

## Compatibility and remaining limitations

- Tested with the DeepSeek Harness revision recorded in `COMPATIBILITY.md`.
- The native helper supports macOS 13+ on Apple Silicon and Intel.
- Non-macOS systems use an in-Harness fallback that cannot move outside the Harness window.
- Generated 3D rendering depends on a separately configured image-generation credential. Without it, hatching automatically uses the animated local 2.5D path.
- Native clicking activates Harness but does not yet deep-link to a specific Session.
- Preferences do not sync across devices.
- Bundled preset artwork provenance and redistribution rights remain the publisher's responsibility; see `THIRD_PARTY_NOTICES.md`.

This is an independent community release, not an official DeepSeek product.
