// 交互截图：选中若干仓库 + 打开删除确认框，用于人工验收
const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium-browser',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  await page.goto('http://127.0.0.1:8770/?theme=light', { waitUntil: 'networkidle0' });

  // 选中「久弃」分类下前 3 个，并打开删除确认
  await page.click('.rail__item[data-filter="abandoned"]');
  await new Promise((r) => setTimeout(r, 300));
  const checks = await page.$$('.card .check');
  for (const c of checks.slice(0, 3)) await c.click();
  await new Promise((r) => setTimeout(r, 200));
  await page.screenshot({ path: 'shot-selected.png' });

  // 关掉演练，触发删除确认框
  await page.click('#dryrun');
  await page.click('[data-batch="delete"]');
  await new Promise((r) => setTimeout(r, 300));
  await page.screenshot({ path: 'shot-dialog.png' });

  await browser.close();
  console.log('ok');
})();
