---
name: create-desktop-pet
description: Turn a plugin-staged character image into an installed nine-state, multi-frame, 3D-look DeepSeek Harness desktop pet. Use when the user invokes /create-desktop-pet or asks to create, process, or install a custom desktop pet from an uploaded image.
---

# Create Desktop Pet

Create one polished Hatch v1 animated desktop pet from the image already staged by the Desktop Pet plugin. Host tools own the image bytes and image-generation request, so this workflow also works with text-only DeepSeek task models.

## Required workflow

1. Read the `draftId` from the user message. Never invent, reuse, or alter it.
2. Call `inspect_desktop_pet_draft` exactly once with that `draftId` before choosing any settings. Use its dimensions, transparency, edge-background consistency, and suggested defaults as the image analysis source of truth.
3. Call `hatch_desktop_pet_draft` exactly once. When an image-generation credential is configured, it preserves the source character while generating a consistent 3D-toy pose sheet for idle, directional movement, waving, jumping, failure, waiting, task-running, and review. Without that optional credential, it locally isolates the dominant subject from connected background and unrelated surrounding components, then applies connected depth layers and state-specific motion to compile a 2.5D atlas. Both paths produce the exact 1536×1872 Hatch v1 geometry.
4. Use `suggestedName` and `suggestedDescription` unless the user supplied better text. Do not claim to recognize a character or visual detail that the inspection result does not name.
5. Choose a default size from 56 to 120 pixels and a motion mode. Use `system` unless the user's request clearly calls for `full` or `still`.
6. Call `install_desktop_pet` exactly once with the final name, description, size and motion. Static installation is not supported: installation must follow a successful hatch result.
7. Read `renderMode` from the hatch or install result. Tell the user whether the installed pet used `generated-3d` or the automatic `local-2.5d` fallback, and that it has flowed back into the Desktop Pet list for selection or configuration. Do not write files into the workspace, request the image again, or paste a replacement image into the chat.

If the `draftId` is missing, inspection fails, or hatching fails, explain the specific issue and do not call the install tool. A missing image-generation credential is not an error; the hatch result reports `local-2.5d` and remains installable.
