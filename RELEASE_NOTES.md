# 奶龙桌宠 Alpha 2 · v0.1.0-alpha.2

This prerelease upgrades Nailong Desktop Pet from static character images to complete Hatch v1 animation atlases. It is an unofficial community plugin for DeepSeek Harness; Nailong (奶龙) remains the lead character and visual identity.

## Highlights

- All five bundled characters now use transparent 1536×1872 Hatch v1 atlases with nine semantic states and 57 active frames.
- Custom uploads now become animated pets through one unified flow: generated 3D when an optional image-generation credential is available, or automatic local 2.5D otherwise.
- The local path isolates the dominant subject and removes connected background plus unrelated surrounding components before building the atlas.
- A DeepSeek API key is sufficient for the default flow. Missing `OPENAI_API_KEY` no longer blocks hatching or installation.
- After **Create pet**, Settings closes automatically and the editable `/create-desktop-pet` request is shown in the conversation composer.
- The browser preview and universal macOS helper both play idle, movement, waving, jumping, failure, waiting, task-running, and review states.

## Install

```sh
dsh plugin --profile web add github:2002yxy/dsh-nailong-desktop-pet#v0.1.0-alpha.2
```

Restart DeepSeek Harness if the plugin does not appear immediately.

## Remove or roll back

```sh
dsh plugin --profile web remove dsh-desktop-pet
```

To roll back, reinstall `#v0.1.0-alpha.1` explicitly.

## Compatibility and known limitations

- Tested with the DeepSeek Harness revision recorded in `COMPATIBILITY.md`.
- The native helper supports macOS 13+ on Apple Silicon and Intel.
- The macOS helper is currently unsigned and unnotarized; macOS may require explicit approval before first launch.
- Non-macOS systems use an in-Harness fallback that cannot move outside the Harness window.
- Generated 3D rendering depends on a separately configured image-generation credential. Without it, hatching automatically uses the animated local 2.5D path.
- Native clicking activates Harness but does not yet deep-link to a specific Session.
- Preferences do not sync across devices.
- Bundled preset artwork provenance and redistribution rights remain the publisher's responsibility; see `THIRD_PARTY_NOTICES.md`.

This is an unofficial Alpha intended for testing and feedback, not a DeepSeek release.
