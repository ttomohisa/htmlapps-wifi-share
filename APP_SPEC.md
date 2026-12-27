# APP_SPEC.md

## v1.1.5 — Compact sharing controls and A4 cards

- Keep Show QR code visible as the primary action. Put other sharing actions in a collapsed, keyboard-accessible disclosure. Show the saved count and list only when there are saved entries; keep explicit Save available.
- Keep one short introductory sentence. Omit the redundant PNG filename hint without changing the label, default, or export behavior.
- Remove the header version badge; keep version, build timestamp and bundled licenses in Help → About this app, with a desktop-only footer.
- Offer the original single A4 sign and a 2 × 4 A4 sheet of 91 × 55 mm cards. Default to the single sign with password text off. Protected-network QR codes retain their credentials in both layouts. An edited or cleared network invalidates the prepared print output.
- On main, build and test before publishing the versioned tag and GitHub Release with readable HTML, self-extract HTML, and ZIP.

## v1.1.4 — Credential sharing, NFC cancel safety, and compact instructions

- Cancel any pending Web NFC write on explicit dialog dismissal, Escape, or pagehide using AbortSignal; keep writes single-flight and never report cancellation as a failure.
- Share QR images as image files only. If file sharing is unavailable, guide the user to save the PNG rather than silently exposing the password as share text.
- Reject SSIDs longer than 32 UTF-8 bytes and invalid WPA passphrase lengths; accept 64-character hex PSKs. Keep WEP and open-network behavior unchanged.
- Keep all explicitly saved Wi-Fi profiles visible on reload instead of silently truncating the list after 50 entries.
- Add executable regressions for these cases and publish a tagged GitHub Release after the versioned main-branch build succeeds.
- Show a one-sentence bilingual hero description of creating a Wi-Fi QR code, without a visible heading; retain an off-screen semantic h1. Tighten the space before the form.
- Show the local-processing badge only above the 820px smartphone breakpoint; do not remove its text or desktop visibility.
- Move all six sharing-method descriptions from the bottom expandable guide into the scrollable “How to use & notes” dialog, preserving every method in Japanese and English. Keep About this app last.
- Remove the redundant automatic-saving sentence from the saved-profiles empty state without changing consent or actual persistence.
- Make Clear current Wi-Fi visually subdued and require localized confirmation; Cancel, Close, Escape, and backdrop dismissal retain all current data.
- Show secondary sharing actions as divided rows inside the single workspace border instead of nested bordered tiles; keep every action and accessible tap targets.
- Use “SSIDとパスワードをセットで共有できます。” / “Share the SSID and password together.” as the workspace subtitle.
- A versioned main merge must run build/tests before creating the new v1.1.4 tag and GitHub Release with readable HTML, self-extract HTML, and ZIP.
- Use simple SVG icons for NFC tag writing (tag with N mark), saved Wi-Fi (unframed signal), and Save this Wi-Fi (bookmark plus), preserving labels and behavior.
- Remask stored passwords when a profile is loaded. An empty SSID must not show copy success.
- QR PNG download and QR-image share must abort if Wi-Fi details change during asynchronous encoding. Show a localized retry message.


## v1.1.3 — Short-viewport dialog reachability

- Keep root and body scroll locked on screen while any native modal is open; native print styling and lifecycle remain unchanged.
- Save Wi-Fi, Print layout, and saved-profile deletion confirmation use open-only bounded flex columns. Headers stay visible; their bodies scroll through the existing final actions with safe-area padding. Closed dialogs retain native hidden behavior.
- Preserve Help, QR, large-display, and NFC shell layouts, dismissal/focus behavior, Wi-Fi storage, QR generation/export, and the existing shield privacy icons.
- Run responsive structural/CSS guards and existing behavior tests on source, readable, decoded self-extract, and root download variants. Native browser QA must verify short/narrow JA/EN scroll reachability, background lock, dismissal, reopening, and keyboard focus separately.

## v1.1.2 — Icon normalization

- Canonical background and matching artwork green: `#16624f`; background x/y radii exactly 25% of their respective dimensions.
- Preserve artwork, padding, app behavior, and synchronized header/favicon/download/loader representations.

## 1. Product identity

- **Working name:** Wi-Fi Share / Wi-Fi共有
- **Purpose:** Share one Wi-Fi network quickly from a phone without making the other person type the password.
- **Primary users:** Smartphone users sharing home, office, guest, or event Wi-Fi.
- **Release artifacts:** `dist/index.html` and `dist/index.self-extract.html`

## 2. Problem and outcome

Wi-Fi passwords are often long and error-prone to dictate or type. In one session, the user enters an SSID and password, then shares the connection information by the method that fits the recipient device.

The app is intentionally Wi-Fi-specific. It is not a general-purpose QR generator. Local processing matters because SSIDs and passwords are credentials that should not be uploaded just to create a QR code.

## 3. Core user flow

1. Enter the network name (SSID).
2. Enter the password and choose WPA/WPA2/WPA3, WEP, or no password.
3. Optionally mark the SSID as hidden.
4. Share primarily by QR code, with system share, copy, large display, print layout, and supported NFC tags as alternatives.
5. To reset the current form and generated output, choose Clear current Wi-Fi and confirm the dialog; cancelling preserves the details. Alternatively, close the page when finished. Wi-Fi credentials are not persisted automatically.

## 4. Functional requirements

- Build ZXing-compatible `WIFI:` payloads.
- Escape `\`, `;`, `,`, `:` and `"` where required by the Wi-Fi QR text format.
- Support WPA/WPA2/WPA3 Personal through the interoperable `T:WPA` QR value, WEP, and open networks.
- Support hidden SSIDs with `H:true`.
- Render a high-contrast QR with a quiet zone.
- Provide a full-screen QR dialog suitable for showing to another phone.
- Keep the screen awake while QR or large-display dialogs are open when Screen Wake Lock is available.
- Copy SSID or password individually with Clipboard API plus a compatibility fallback; copying an empty SSID shows a validation error.
- Use Web Share API when available. Share text, and include a generated PNG QR file when the browser supports file sharing.
- Provide a large-display mode showing SSID and password for manual entry on another device.
- Save the QR as PNG on explicit user action. The QR dialog provides a labeled Japanese/English PNG filename field shared by Save and QR image Share.
- Default to `wifi-<sanitized SSID>.png`; follow SSID changes until the user edits the name. Preserve deliberate edits across QR regeneration, dialog reopen, and SSID changes for the current page session only.
- Normalize exported filenames to one `.png` extension, replace invalid filename/control characters, handle reserved device names, limit the stem length, and fall back to the current SSID-derived name for blank/dot-only input. Filename edits do not alter QR data or invalidate the preview.
- Keep active SSID/password validation in the selected UI language when switching languages, without changing validation rules or moving focus.
- Provide two A4 print layouts: one large sign (default), or eight 91 × 55 mm cards with cutting borders. Both contain the current SSID and QR code. Printing the password as readable text is opt-in and off by default; protected-network QR codes still contain the password. Reset the print format and consent when reopening for a new preparation.
- Clear current Wi-Fi resets SSID/password, restores WPA and hidden-off, remasks the password, clears validation and transient QR/large-display/print output, and focuses SSID. It preserves saved profiles, language, and deliberate PNG filename edits without writing credentials to storage.
- All credential edits and saved-profile loads invalidate old QR/large-display/print output and reset print-password consent. Loading a saved profile must also mask the password. Print layout must be explicitly prepared for the current details; native printing before preparation shows only a localized instruction. An unchanged prepared layout remains printable after closing its dialog.
- Clearing current Wi-Fi does not provide secure memory erasure or recall content already copied, shared, downloaded, or printed.
- On supported Web NFC environments, write an Android-compatible Wi-Fi WSC NDEF MIME record (`application/vnd.wfa.wsc`) to an NFC tag after explicit confirmation.
- Treat NFC tag writing as Experimental, require HTTPS/Web NFC support, and reject WEP or hidden SSID configurations that are not safely representable in the implemented WSC path.
- Switch Japanese and English without reload. The header language control displays EN / JA with a localized target-language label and tooltip. Help and its Close control keep localized labels and tooltips.
- Persist language preference automatically. Persist Wi-Fi profiles only after explicit user action.

## 5. Data and privacy

- SSID and password remain in page memory.
- Credentials are saved to localStorage only when the user explicitly chooses to save a Wi-Fi profile.
- The app performs no runtime network requests.
- There is no login, analytics, telemetry, or server-side storage.
- OS share and file save occur only after explicit user action.

## 6. Non-goals

- Reading the currently connected SSID or Wi-Fi password from the OS.
- Directly changing Wi-Fi settings from the web page.
- Bluetooth or NFC peer-to-peer phone-to-phone credential transfer.
- NFC tag writing on unsupported browsers, WEP, hidden SSIDs, Enterprise/EAP, or guaranteed WPA3-only connectivity.
- Enterprise/EAP Wi-Fi provisioning.
- Generic URL, contact, payment, or arbitrary QR generation.
- Cloud sync or account management.

## 7. UX and accessibility

- Hide only the informational page footer at 820px and below. Functional actions remain unchanged.
- The header has no version badge. About this app is the last item inside Help’s scrollable body. On every screen size it shows the version, MIT license, UTC build time, and the bundled QR encoder license. Keyboard activation inside Help is not a backdrop click.
- Keep “Fully local processing” for 完全ローカル処理. The desktop footer lists the version, MIT License, and a GitHub link.

- Mobile-first from 320px upward.
- QR is the primary CTA; alternative methods are visually secondary.
- Touch targets are at least 44px.
- Inputs disable autocorrect, spellcheck, and unwanted capitalization.
- Password is masked by default with an explicit visibility toggle.
- Dialogs fit narrow phones and safe areas.
- No horizontal scrolling at 320px.
- Visible focus, proper labels, `aria-live` feedback, Escape-closeable dialogs.
- SVG icons only; no emoji UI icons.

## 8. Browser target

Current stable Chrome/Edge desktop and Android, Safari on iPhone/macOS, and Firefox where the required APIs are available. Core QR generation must work without Web Share, Clipboard, or Wake Lock. Direct `file://` opening is required for QR generation, copy fallback, large display, and PNG save; secure-context-only APIs may be unavailable there.

## 9. Acceptance criteria

- `build-standalone.ps1` produces readable and self-extract variants. A default build also refreshes `wifi-share.html` byte-for-byte from the readable variant; custom `-OutputPath` builds leave the root download untouched.
- No unresolved build placeholder remains.
- No external script, stylesheet, frame, module import, font, or image URL is required at runtime.
- Runtime CSP contains `connect-src 'none'`.
- Wi-Fi credentials never leave the page except through explicit OS share/copy/save actions.
- WPA, WEP, open, hidden SSID, Japanese text, and reserved-character payload tests pass.
- QR images decode back to the exact generated `WIFI:` payload. Async PNG encoding must not export obsolete QR credentials after a network edit. Edited names, blank fallback, repeated extensions, Japanese/unsafe names, dialog reopen, input invalidation, and validation language switching pass automated regression checks for source and generated downloads.
- Clear/repeated-clear, all credential edits, profile reload, print preparation and native-beforeprint freshness guards pass in Japanese and English across source, readable, decoded self-extract, and root download artifacts. Saved profile storage and deliberate filename edits remain unchanged.
- Japanese and English UI fit at 360px without horizontal scroll.
- `assets/favicon.svg` and the upper-left app icon are the same design.

## 10. Version scope

- v0.1.0: QR payload + generation core
- v0.2.0: smartphone QR UX + Wake Lock
- v0.3.0: clipboard sharing
- v0.4.0: Web Share API
- v0.5.0: large-display mode
- v0.6.0: PNG QR save and QR-image sharing
- v0.7.0: explicitly saved Wi-Fi profiles
- v0.8.0: UI / UX polish, stale-QR prevention, compact mobile guidance, unsupported-share fallback
- v0.9.0: release-candidate regression, compatibility review, and documentation alignment
- v1.0.0: final release regression and release metadata
- v1.1.0: QR-focused copy refresh, A4 print layout, and Experimental Web NFC tag writing

### Focused browser layout regression

The existing unprivileged PR preview job installs pinned test-only Playwright 1.58.2 outside the repository and runs Chromium against readable, decoded self-extract, and root-download pages in Japanese and English. Cover desktop, the 520px boundary, narrow/short Help, keyboard disclosure and dismissal, final build-field reachability, badge/page overflow, console errors, and unexpected runtime network requests. Preserve four bounded screenshots and failure evidence. These targeted layout checks do not replace the separate main-flow release acceptance tests.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.1.6 — Interaction requirements

The QR preview now has a name for assistive technology.

## v1.1.7 — Interaction requirements

When a profile cannot be saved, the error stays visible inside the save dialog. The display name is preserved so you can retry.

## v1.1.8 — Interaction requirements

Saving keeps networks added in other tabs. If a selected entry changes before loading, updating or deleting it, the action stops and the list refreshes.
