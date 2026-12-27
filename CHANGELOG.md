# Changelog

## [1.1.8] - Unreleased

- Saving keeps networks added in other tabs. If a selected entry changes before loading, updating or deleting it, the action stops and the list refreshes.

## [1.1.7] - 2026-12-27

- When a profile cannot be saved, the error stays visible inside the save dialog. The display name is preserved so you can retry.

## [1.1.6] - 2026-12-27

- The QR preview now has a name for assistive technology.

## [1.1.5] - 2026-12-10

- Place the version and app license in the desktop footer. Make version details, source and the license available offline in Help on phones and desktops.
- Add a version-only copy action with a manual fallback when clipboard access is denied.

- Shorten the intro and tuck secondary actions under More ways to share. Hide the saved list until it contains an entry.
- Print eight business-card-size Wi-Fi signs on A4, and clarify that turning off password text does not remove it from a protected network’s QR code.
- Remove the header version badge. Put version, licenses and build time in App information, and align the desktop footer with Large Print Tiler.
- Remove the extra hint below the editable PNG filename; filename handling is unchanged.
- Document both A4 print layouts and refresh the screenshots.

## [1.1.4] - 2026-11-23

- Let users edit and safely normalize PNG filenames for QR image downloads and sharing.
- Prevent changed Wi-Fi details from leaving stale QR or password data in print layouts; browser printing requires a current prepared layout.
- Update validation messages on language switches without clearing inputs.
- Regenerate the root standalone HTML from the readable build, and test all four artifact variants for parity.
- Refresh Japanese, English, and mobile screenshots from live Chromium output using synthetic Wi-Fi details.
- Retain the bundled QR encoder's complete MIT license notice inside standalone HTML and repository notices.

- Cancel stale QR PNG downloads and image shares when credentials change during asynchronous encoding.
- Mask saved passwords upon loading; reject empty SSID copy attempts.
- Align the Japanese README, security and offline-verification documentation with the actual app.
- Include Help copy and icon checks in the release regression suite.
- Shorten the Japanese and English opening copy to one sentence about creating a Wi-Fi QR code.
- Redraw NFC tag, saved Wi-Fi, and save-profile SVG icons with distinct simpler shapes, without changing controls.
- Make current Wi-Fi clearing a quiet secondary action with a bilingual confirmation; cancelling preserves data.
- Restyle alternative sharing as simple divided rows, without nested action boxes, and improve narrow-screen layout.
- Shorten the Wi-Fi details subtitle in Japanese and English.
- Cover versioned tag and GitHub Release workflow in regression checks.
- Replace the prominent hero headline with shorter Japanese/English instructions and reduce the surrounding whitespace.
- Hide the local-processing badge on smartphones while retaining it on larger screens; move all six sharing-method explanations into Help.
- Shorten the saved Wi-Fi empty-state copy in Japanese and English without changing storage behavior.
- Cancel pending NFC writes when the NFC dialog closes, Escape is pressed, or the page is left.
- Never fall back from QR-image sharing to sharing plaintext credentials; guide unsupported devices to save the PNG.
- Validate SSID UTF-8 byte length and WPA passphrase/hex key length before generating QR or saving.
- Do not silently drop saved Wi-Fi entries past 50 when reloading.
- Add regression coverage and a versioned-release workflow that runs after merging into main.
- Include previously unreleased mobile Help layout and footer refinements.
- Hide the informational footer at 520px and below and move existing build details to the end of Help, available at every width.
- Preserve keyboard disclosure access without accidental backdrop dismissal; keep functional controls and existing local-processing wording unchanged.

## 1.1.3 - 2026-10-11

- Keep the background page still while native modals are open, without changing native print styles or lifecycle.
- Keep Save Wi-Fi, Print layout, and deletion-confirmation headers visible while scrolling their content and final actions on short screens.
- Preserve the existing local-processing shield icons and QR, Help, large-display, and NFC behavior; add source/readable/self-extract/root-download dialog-layout regressions and bilingual guidance.
- ダイアログ表示中の背景スクロールと、高さの低い画面でWi-Fi保存・印刷・削除確認の最後の操作ボタンへ進めない問題を修正。本文だけをスクロールし、閉じるボタンを上部に保持します。

## 1.1.2 - 2026-10-09

- Normalize icon brand color and exact 25% background corner radii without changing artwork.
- Rebuild matching header, favicon, download alias, and self-extract representations.

## [1.1.1] - 2026-10-07

### Fixed
- Standardized the header language control to EN / JA with a localized target-language label and tooltip.
- Added repeated language-switch and Help regressions across source, readable, self-extract, and root-download artifacts.

## [1.1.0] - 2026-09-10

### Added
- Added an A4 print layout for Wi-Fi signs, centered on the QR code and SSID with optional password printing disabled by default.
- Added Experimental Web NFC tag writing using an Android-compatible `application/vnd.wfa.wsc` NDEF record on supported secure-context browsers.
- Added NFC compatibility guidance and explicit tag-overwrite / credential-exposure warnings.

### Changed
- Changed the header copy from “Four ways to share Wi-Fi” to “Share Wi-Fi by QR code and more” / `Wi-Fi情報をQRコード等で共有`.
- Expanded the sharing guide to include print and NFC without changing QR as the primary action.

## [1.0.0] - 2026-09-09

### Release
- Promoted Wi-Fi Share from release candidate to the first stable release.
- Completed final regression across QR generation, saved profiles, copy/share flows, mobile layouts, localization, CSP, and standalone/self-extract artifacts.
- Rewrote the English and Japanese READMEs to match the Browser Kitty repository style and current v1.0.0 behavior.
- Refreshed Japanese, English, and mobile screenshots from the v1.0.0 UI.
- Kept the v0.9.0 product behavior unchanged; no new product features were added for the stable release.

## [0.9.0] - 2026-09-09

### Release candidate
- Ran full QR, mobile layout, saved-profile, copy/share fallback, localization, CSP, and standalone regression checks.
- Fixed saved Wi-Fi profiles not being rendered after a page reload and re-render them when the UI language changes.
- Increased SSID/password copy buttons to the 44px minimum touch target.
- Rechecked Wi-Fi QR payloads for WPA, WEP, open, hidden, Japanese, and reserved-character cases.
- Aligned `APP_SPEC.md` with the current individual SSID/password copy UI.
- Clarified that Web Share is optional and secure-context/browser dependent.
- Kept the v0.8.0 interaction model unchanged; no new product features were added.

## [0.8.0] - 2026-09-09

- Refined mobile layout and reduced redundant scrolling.
- Hide system-share actions when Web Share is unavailable instead of leaving disabled buttons.
- Prevent stale QR previews and QR-image sharing after Wi-Fi details are edited.
- Added clearer inline validation state for SSID and password fields.
- Moved the current Wi-Fi save action ahead of the saved list.
- Collapsed the four-method explanation into an optional guide section.
- Improved small-screen QR and save dialogs.

## [0.7.0] - 2026-09-09

### Added
- Explicitly save Wi-Fi profiles in this browser on the current device.
- Load saved profiles without displaying stored passwords in the saved list.
- Delete individual saved profiles or clear all saved profiles with confirmation.
- Optional display names for saved Wi-Fi profiles.

### Changed
- Privacy copy now distinguishes browser-local saved profiles from unsaved form input.

## [0.6.2] - 2026-09-09

### Changed
- Restored the compact privacy badge label to `完全ローカル処理` / `Fully local processing`.
- Removed the SSID + password explainer card and combined Wi-Fi-info copy action.
- Promoted separate SSID and password copy buttons into the main alternate-sharing area.
- Unified the QR-image share button with the standard connected-nodes share icon.

## [0.6.1] - 2026-09-09

### Changed
- Reworded the header and privacy badge to describe Wi-Fi sharing directly.
- Updated the system share button to use a standard connected-nodes share icon.
- Grouped SSID and password as one set of Wi-Fi details for share, copy, and large-display actions while keeping individual copy shortcuts.

## [0.6.0] - 2026-09-09

### Added
- Wi-Fi QR generation for WPA/WPA2/WPA3, WEP, open, and hidden networks.
- Mobile full-screen QR view and Screen Wake Lock integration.
- SSID/password clipboard actions with fallback.
- Web Share API integration.
- Large-display mode for manual entry.
- PNG save and QR-image sharing support.
- Japanese and English UI.

### Privacy
- Wi-Fi credentials are not persisted automatically and runtime network access remains blocked.

