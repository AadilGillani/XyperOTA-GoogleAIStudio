# Production APK Release Workflow

Workflow file: `.github/workflows/release-apk.yml`

> **Note:** This workspace contains the React/Vite web edition (`xyperota-web`). Run this workflow on your Android repository or branch that includes `gradlew` and `app/build.gradle.kts` (or `app/build.gradle`). If triggered on a web-only branch, the preflight check exits immediately with a clear error message.

## Required GitHub Secrets

Add these under **GitHub Repository → Settings → Secrets and variables → Actions → New repository secret**. Never commit your keystore or paste passwords into code or chat.

| Secret Name | Purpose |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Base64-encoded release `.jks` / `.keystore` file |
| `ANDROID_KEYSTORE_PASSWORD` | Password for the keystore |
| `ANDROID_KEY_ALIAS` | Alias name of the signing key inside the keystore |
| `ANDROID_KEY_PASSWORD` | Password for the signing key alias |

### Optional Repository Variable (Recommended)

Under **Settings → Secrets and variables → Actions → Variables**:

| Variable Name | Purpose |
| --- | --- |
| `EXPECTED_SIGNER_SHA256` | Expected signing certificate SHA-256 fingerprint (with or without colons). If set, the workflow verifies every built APK and aborts on mismatch so existing installs are never broken. |

## Base64-Encoding Your Keystore Locally

**macOS / Linux:**
```bash
base64 -w 0 release.jks   # Linux
base64 -i release.jks | tr -d '\n'   # macOS
```

**Windows (PowerShell):**
```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("release.jks"))
```

## Triggering a Release

- **Automatic on tag push:**
  ```bash
  git tag v0.9.1
  git push origin v0.9.1
  ```
  Tags containing `-alpha`, `-beta`, `-rc`, `-pre`, or `-test` (for example `v0.9.1-test62`) are automatically published as GitHub **pre-releases** so they are not marked as Latest stable.
- **Manual run:** Open the **Actions** tab → **Build & Release Production APK** → **Run workflow**, choose the tag, variant (`both`, `full`, or `play`), and whether to create a draft or pre-release.

## What the Workflow Produces

- Builds available release variants (`:app:assembleFullRelease`, `:app:assemblePlayRelease`, or `:app:assembleRelease`)
- Runs `zipalign` and `apksigner` (v1 + v2 + v3 signing) using the temporary decoded keystore
- Verifies signature integrity and optional `EXPECTED_SIGNER_SHA256` match
- Outputs `xyperota-<tag>-<variant>.apk` and `SHA256SUMS.txt`
- Uploads a 30-day workflow artifact and publishes the files to GitHub Releases with auto-generated release notes
- Always deletes the decoded keystore from the runner at the end of the job
