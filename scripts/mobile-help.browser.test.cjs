'use strict';
// Run against the official generated files in the unprivileged PR build job.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const buildSelector = '.build-details';
const {version} = require('../app.config.json');

async function main() {
  const results = path.resolve(__dirname, '..', 'test-results', 'mobile-help');
  fs.mkdirSync(results, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const file of ['dist/index.html', 'dist/index.self-extract.html', 'wifi-share.html']) {
      for (const language of ['ja', 'en']) {
        for (const [width, height] of [[1360, 900], [821, 568], [820, 568], [521, 568], [520, 568], [360, 640], [320, 568], [393, 252]]) {
          const context = await browser.newContext({ viewport: { width, height }, locale: language, reducedMotion: 'reduce' });
          const page = await context.newPage();
          const errors = [], requests = [];
          page.on('pageerror', error => errors.push(error.message));
          page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
          page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
          const label = `${file} ${language} ${width}x${height}`;
          try {
            await page.goto(pathToFileURL(path.resolve(__dirname, '..', file)).href);
            await page.locator('#helpButton').waitFor();
            if (await page.locator('html').getAttribute('lang') !== language) await page.locator('#languageButton').click();
            assert.equal(await page.locator('[data-i18n="localBadge"]').textContent(), language === 'en' ? 'Fully local processing' : '完全ローカル処理', label);
            assert.equal(await page.locator('.local-badge').isVisible(), width > 820, label + ': smartphone badge visibility');
            if (width > 820) {
              assert.ok(await page.locator('.local-badge').evaluate(el => {
                const box = el.getBoundingClientRect();
                const range = document.createRange();
                range.selectNodeContents(el.querySelector('[data-i18n="localBadge"]'));
                return box.left >= 0 && box.right <= innerWidth && el.scrollWidth <= el.clientWidth + 1
                  && [...range.getClientRects()].every(rect => rect.left >= box.left - 1 && rect.right <= box.right + 1 && rect.top >= box.top - 1 && rect.bottom <= box.bottom + 1);
              }), label + ': badge text fits');
            }
            assert.equal(await page.locator('.page-intro h2').count(), 0, label + ': no visible hero title');
            assert.equal(await page.locator('#heroTitle').getAttribute('class'), 'sr-only', label + ': accessible off-screen h1');
            assert.equal(await page.locator('.page-intro [data-i18n="lead"]').innerText(), language === 'en' ? 'Make a QR code for your Wi-Fi.' : 'Wi-Fi接続用のQRコードを作れます。', label + ': concise intro');
            assert.ok((await page.locator('.page-intro [data-i18n="lead"]').innerText()).length <= 65, label + ': intro stays concise');
            assert.equal(await page.locator('#nfcButton svg rect').count(), 1, label + ': NFC tag icon');
            assert.equal(await page.locator('.saved-title-wrap svg circle').count(), 1, label + ': Wi-Fi signal icon');
            assert.equal(await page.locator('#saveProfileButton svg path').count(), 2, label + ': bookmark plus icon');
            assert.equal(await page.locator('main .sharing-guide').count(), 0, label + ': no sharing section under the app');
            assert.equal(await page.locator('.workspace-head p').count(), 0, label + ': intro is not repeated');
            assert.equal(await page.locator('#copySsidButton').isVisible(), false, label + ': secondary actions start collapsed');
            assert.equal(await page.locator('#savedCount').isVisible(), false, label + ': empty saved list has no count');
            assert.equal(await page.locator('#saveProfileButton').isVisible(), true, label + ': Save remains available');
            const shareOptions = page.locator('#shareOptions > summary');
            await shareOptions.press('Enter');
            assert.equal(await page.locator('#copySsidButton').isVisible(), true, label + ': keyboard opens secondary actions');
            await shareOptions.press('Space');
            assert.equal(await page.locator('#copySsidButton').isVisible(), false, label + ': keyboard closes secondary actions');
            assert.equal(await page.locator('#clearCurrentButton').evaluate(el => getComputedStyle(el).borderTopStyle), 'none', label + ': subtle clear button');
            const secondary = await page.locator('.alt-share #copySsidButton').evaluate(el => ({
              left: getComputedStyle(el).borderLeftWidth,
              bottom: getComputedStyle(el).borderBottomWidth,
              radius: getComputedStyle(el).borderTopLeftRadius
            }));
            assert.equal(secondary.left, '0px', label + ': no nested button boxes');
            assert.equal(secondary.bottom, '1px', label + ': subtle separators remain');
            assert.equal(secondary.radius, '0px', label + ': no nested action tiles');
            assert.equal(await page.locator('.page-intro').evaluate(el => getComputedStyle(el).paddingBottom === '12px'), width <= 520, label + ': compact smartphone intro');
            if (file === 'dist/index.html' && [1360, 320].includes(width)) {
              await page.screenshot({ path: path.join(results, `intro-${language}-${width}.png`) });
            }
            assert.equal(await page.locator('main').locator(buildSelector).count(), 0, label);
            assert.equal(await page.locator('footer').isVisible(), width > 820, label);
            assert.equal(await page.locator('#versionBadge, .version-badge').count(), 0, label);
            assert.equal(await page.locator('#footerVersion').textContent(), 'v' + version, label);
            assert.equal(await page.locator('.footer-link').getAttribute('href'), 'https://github.com/ttomohisa/htmlapps-wifi-share', label);
            assert.match(await page.locator('footer').textContent(), /MIT License/, label);

            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), label + ': page width');

            await page.locator('#helpButton').click();
            const body = page.locator('#helpDialog .dialog-body');
            assert.ok(await body.evaluate(el => Boolean(el.lastElementChild.querySelector('summary [data-i18n="buildInfo"]'))), label);
            assert.equal(await page.locator(buildSelector).count(), 1, label);
            assert.equal(await page.locator(buildSelector).isVisible(), true, label);
            assert.equal(await page.locator('#helpDialog .help-sharing-list > li').count(), 6, label + ': all sharing methods moved into Help');
            for (let i = 1; i <= 6; i++) {
              assert.equal(await page.locator(`#helpDialog [data-i18n="card${i}Title"]`).count(), 1, label);
              assert.ok((await page.locator(`#helpDialog [data-i18n="card${i}Body"]`).textContent()).length > 10, label);
            }
            for (const id of ['buildVersion', 'builtAt', 'appLicenseText', 'qrLicenseText']) assert.equal(await page.locator('#' + id).count(), 1, label);

            {
              const summary = page.locator(buildSelector + ' > summary');
              await summary.focus();
              await page.keyboard.press('Enter');
              assert.equal(await page.locator(buildSelector).getAttribute('open'), '', label);
              assert.equal(await summary.innerText(), language === 'en' ? 'About this app' : 'アプリ情報', label);
              assert.equal(await page.locator('#buildVersion').innerText(), version, label);
              assert.match(await page.locator('#builtAt').innerText(), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC$/, label);
            }
            await body.evaluate(el => { el.scrollTop = el.scrollHeight; });
            const finalItem = page.locator('#helpDialog button[data-bk-copy]');
            const finalBox = await finalItem.boundingBox(), bodyBox = await body.boundingBox();
            assert.ok(finalBox && bodyBox && finalBox.y >= bodyBox.y - 1 && finalBox.y + finalBox.height <= bodyBox.y + bodyBox.height + 1, label + ': final Help item reachable');
            const qrNotice = page.locator('#qrLicenseDetails > summary');
            await qrNotice.scrollIntoViewIfNeeded();
            const noticeBox = await qrNotice.boundingBox();
            assert.ok(noticeBox && noticeBox.y >= bodyBox.y - 1 && noticeBox.y + noticeBox.height <= bodyBox.y + bodyBox.height + 1, label + ': QR license summary reachable');
            await qrNotice.click();
            assert.match(await page.locator('#qrLicenseText').innerText(), /Copyright \(c\) 2009 Kazuhiko Arase/, label);
            await qrNotice.click();
            assert.ok(await body.evaluate(el => el.scrollWidth <= el.clientWidth + 1), label + ': Help width');
            const headerBox = await page.locator('#helpDialog .dialog-header').boundingBox();
            assert.ok(headerBox && headerBox.y >= 0 && headerBox.y + headerBox.height <= height, label + ': header visible');
            if (file === 'dist/index.html' && [1360, 320].includes(width)) {
              await page.screenshot({ path: path.join(results, `help-${language}-${width}.png`) });
            }
            const beforeScroll = await page.evaluate(() => scrollY);
            await page.mouse.move(2, Math.floor(height / 2));
            await page.mouse.wheel(0, 400);
            await page.waitForTimeout(100);
            assert.equal(await page.evaluate(() => scrollY), beforeScroll, label + ': background locked');
            await page.keyboard.press('Escape');
            assert.equal(await page.locator('#helpDialog').isVisible(), false, label + ': Escape');
            await page.locator('#helpButton').click();
            await page.locator('#closeHelpButton').click();
            assert.equal(await page.locator('#helpDialog').isVisible(), false, label + ': reopen and Close');
            await page.locator('#helpButton').click();
            await page.mouse.click(2, Math.floor(height / 2));
            assert.equal(await page.locator('#helpDialog').isVisible(), false, label + ': backdrop');
            assert.deepEqual(errors, [], label + ': console errors');
            assert.deepEqual(requests, [], label + ': external runtime requests');
            console.log('PASS ' + label);
          } catch (error) {
            await page.screenshot({ path: path.join(results, `failure-${file.replace(/[^a-z0-9]/gi, '-')}-${language}-${width}x${height}.png`) }).catch(() => {});
            throw error;
          } finally {
            await context.close();
          }
        }
      }
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
