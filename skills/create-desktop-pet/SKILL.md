---
name: create-desktop-pet
description: Turn a plugin-staged character image into an installed DeepSeek Harness desktop pet without requiring a vision-capable model. Use when the user invokes /create-desktop-pet or asks to create, process, or install a custom desktop pet from an uploaded image.
---

# Create Desktop Pet

Create one polished, transparent desktop-pet asset from the image already staged by the Desktop Pet plugin. The source is intentionally not attached to the model request, so this workflow works with text-only DeepSeek models.

## Required workflow

1. Read the `draftId` from the user message. Never invent, reuse, or alter it.
2. Call `inspect_desktop_pet_draft` exactly once with that `draftId` before choosing any settings. Use its dimensions, transparency, edge-background consistency, and suggested defaults as the image analysis source of truth.
3. Use `suggestedName` and `suggestedDescription` unless the user supplied better text. Do not claim to recognize a character or visual detail that the inspection result does not name.
4. Follow `suggestedRemoveBackground` and `suggestedBackgroundTolerance` by default. Override them only when the user's explicit request requires it. Preserve useful transparency and avoid removing photographic backgrounds when the analysis reports low edge consistency.
5. Choose a default size from 56 to 120 pixels and a motion mode. Use `system` unless the user's request clearly calls for `full` or `still`.
6. Call `install_desktop_pet` exactly once with the final choices. The tool performs orientation correction, edge-connected background removal when requested, transparent-edge trimming, safe padding, square normalization, and installation.
7. After a successful tool result, tell the user that the pet has flowed back into the Desktop Pet list and can be selected or configured there. Do not write files into the workspace, request the image again, or paste a replacement image into the chat.

If the `draftId` is missing or inspection fails, explain the specific issue and do not call the install tool.
