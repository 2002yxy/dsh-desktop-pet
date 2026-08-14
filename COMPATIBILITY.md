# Compatibility

This Alpha targets DeepSeek Harness `0.1.0-rc.5` source builds and the matching `master` plugin APIs as of 2026-08-14. DeepSeek Harness is in developer preview and may introduce breaking plugin changes.

| Surface | Alpha support |
| --- | --- |
| macOS 13+, Apple Silicon | Native transparent desktop companion |
| macOS 13+, Intel | Native transparent desktop companion |
| Other desktop platforms | In-Harness transparent fallback |
| DeepSeek-V4-Pro / V4-Flash | Supported; uploaded image bytes stay in the Host plugin |

The package fails with an explicit message when the installed Harness runtime cannot create a task-backed custom pet. Pin both Harness and this plugin while evaluating the Alpha.
