'use strict';
// Public, synthetic credentials only. The test uses pinned test-only tooling.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const jsQR = require('jsqr');

async function inspect(browser, name, language, width) {
  const context = await browser.newContext({
    viewport: { width, height: width < 600 ? 760 : 900 },
    locale: language,
    acceptDownloads: true,
    reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  const errors = [], remote = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', q => { if (/^https?:/i.test(q.url())) remote.push(q.url()); });
  const label = name + ' / ' + language + ' / ' + width;
  const ssid = '合成;Guest', password = 'demo:password;123';
  try {
    await page.goto(pathToFileURL(path.resolve(__dirname, '..', name)).href);
    await page.locator('#ssidInput').waitFor();
    if ((await page.locator('html').getAttribute('lang')) !== language) {
      await page.locator('#languageButton').click();
    }
    await page.locator('#shareOptions > summary').click();
    await page.locator('#copySsidButton').click();
    assert.equal(await page.locator('#validationMessage').innerText(),
      language === 'ja' ? 'ネットワーク名（SSID）を入力してください。' : 'Enter the network name (SSID).', label + ': empty SSID');
    await page.locator('#ssidInput').fill(ssid);
    await page.locator('#passwordInput').fill(password);
    await page.locator('#showQrButton').click();
    assert.equal(await page.locator('#qrDialog').evaluate(d => d.open), true, label + ': QR shown');
    const pixels = await page.locator('#qrDialogCanvas').evaluate(canvas => {
      const image = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      return { width: canvas.width, height: canvas.height, data: Array.from(image.data) };
    });
    const decoded = jsQR(Uint8ClampedArray.from(pixels.data), pixels.width, pixels.height);
    assert.ok(decoded, label + ': QR decodes');
    assert.equal(decoded.data, 'WIFI:T:WPA;S:合成\\;Guest;P:demo\\:password\\;123;;', label + ': decoded payload');
    await page.locator('#outputFilename').fill('案内/Guest.png');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#saveQrButton').click()
    ]);
    assert.equal(download.suggestedFilename(), '案内-Guest.png', label + ': sanitized PNG filename');
    await download.path();
    await page.locator('#closeQrDialog').click();
    // Capture the actual app with public demo credentials, not its empty state.
    if (name === 'dist/index.html') {
      await page.locator('#ssidInput').fill(language === 'ja' ? 'ゲストWi-Fi' : 'Guest Wi-Fi');
      await page.locator('#passwordInput').fill('sample-password-2026');
      await page.locator('#showQrButton').click();
      await page.locator('#outputFilename').fill('guest-wifi.png');
      await page.locator('#outputFilename').evaluate(el => el.blur());
      // Omit a transient export toast from documentation screenshots.
      await page.locator('#appToast').evaluate(el => el.classList.remove('show'));
      const screenshotDir = path.join(__dirname, '..', 'test-results', 'mobile-help');
      fs.mkdirSync(screenshotDir, { recursive: true });
      const screenshotName = width <= 520 ? 'release-mobile.png'
        : language === 'ja' ? 'release-ja.png' : 'release-en.png';
      if (width <= 520) {
        await page.screenshot({ path: path.join(screenshotDir, screenshotName) });
      } else {
        await page.locator('#closeQrDialog').click();
        await page.screenshot({ path: path.join(screenshotDir, screenshotName) });
      }
      if (width <= 520) await page.locator('#closeQrDialog').click();
      await page.locator('#ssidInput').fill(ssid);
      await page.locator('#passwordInput').fill(password);
      await page.locator('#showQrButton').click();
      await page.locator('#closeQrDialog').click();
    }
    await page.locator('#saveProfileButton').click();
    assert.equal(await page.locator('#saveProfileDialog').evaluate(d => d.open), true, label + ': Save dialog');
    await page.locator('#profileNameInput').fill('Sample network');
    await page.locator('#confirmSaveProfile').click();
    assert.equal(await page.locator('.saved-card').count(), 1, label + ': one saved Wi-Fi');
    assert.equal(await page.locator('#savedCount').isVisible(), true, label + ': saved count is shown');
    await page.locator('#passwordToggle').click();
    assert.equal(await page.locator('#passwordInput').getAttribute('type'), 'text', label + ': explicit reveal');
    await page.locator('.saved-load').click();
    assert.equal(await page.locator('#passwordInput').getAttribute('type'), 'password', label + ': saved password remasked');
    assert.equal(await page.locator('#passwordInput').inputValue(), password, label + ': loaded password');
    await page.locator('#printLayoutButton').click();
    assert.equal(await page.locator('#printDialog').evaluate(d => d.open), true, label + ': print dialog');
    assert.equal(await page.locator('#printPasswordCheckbox').isChecked(), false, label + ': no password-text consent');
    assert.equal(await page.locator('#printSheetPasswordRow').evaluate(el => el.hidden), true, label + ': no password text');
    assert.match(await page.locator('[data-i18n="printPasswordHint"]').innerText(), language === 'ja' ? /QRコードにはパスワード/ : /QR code still contains the password/);
    if (name === 'dist/index.html') {
      await page.locator('#printFormat').selectOption('cards');
      const preview = page.locator('#printPreviewCards .print-business-card');
      assert.equal(await preview.count(), 8, label + ': eight cards in preview');
      assert.equal(await page.locator('#printSheetCards .print-business-password').count(), 0, label + ': no password text in cards');
      const card = page.locator('#printSheetCards canvas').first();
      const rgba = await card.evaluate(canvas => {
        const {width,height}=canvas;
        return {width,height,data:Array.from(canvas.getContext('2d').getImageData(0,0,width,height).data)};
      });
      assert.equal(jsQR(Uint8ClampedArray.from(rgba.data),rgba.width,rgba.height)?.data, decoded.data, label + ': card retains the current QR payload');
      if (width >= 1000) {
        const pdf = await page.pdf({preferCSSPageSize:true,printBackground:true});
        assert.equal([...pdf.toString('latin1').matchAll(/\/Type\s*\/Page\b/g)].length, 1, label + ': cards fit one A4 PDF page');
      }
      await page.locator('#printPasswordCheckbox').check();
      assert.equal(await page.locator('#printSheetCards .print-business-password').count(), 8);
      await page.locator('#printPasswordCheckbox').uncheck();
      await page.locator('#printFormat').selectOption('poster');
      assert.ok(await page.locator('#printPreviewPoster').isVisible());
      assert.equal(await page.locator('#printSheetCards .print-business-card').count(), 0);
    }

    await page.locator('#cancelPrint').click();
    await page.locator('#clearCurrentButton').click();
    assert.equal(await page.locator('#appConfirmDialog').evaluate(d => d.open), true, label + ': clear confirmation');
    await page.locator('#appConfirmCancel').click();
    assert.equal(await page.locator('#ssidInput').inputValue(), ssid, label + ': cancel retains current credentials');
    await page.locator('#clearCurrentButton').click();
    await page.locator('#appConfirmOk').click();
    assert.equal(await page.locator('#ssidInput').inputValue(), '', label + ': clear resets SSID');
    assert.equal(await page.locator('#passwordInput').inputValue(), '', label + ': clear resets password');
    assert.equal(await page.locator('#savedCount').innerText(), '1', label + ': saved profiles unaffected');
    await page.reload();
    assert.equal(await page.locator('#savedCount').innerText(), '1', label + ': profile persists');
    assert.equal(await page.locator('html').getAttribute('lang'), language, label + ': language persists');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ': no horizontal scroll');
    assert.deepEqual(errors, [], label + ': no browser errors');
    assert.deepEqual(remote, [], label + ': no runtime requests');
    console.log('PASS ' + label);
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = await chromium.launch();
  try {
    for (const name of ['dist/index.html', 'dist/index.self-extract.html', 'wifi-share.html']) {
      for (const language of ['ja', 'en']) {
        await inspect(browser, name, language, language === 'ja' ? 390 : 1360);
      }
    }
    // Also capture a Japanese desktop view; mobile QA uses 390px separately.
    await inspect(browser, 'dist/index.html', 'ja', 1360);

  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
