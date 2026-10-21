// 交互回归：分别点「方框」/「label 空白」/「卡片正文」，确认都能正确切换选中
const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/chromium-browser',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage();
  await page.goto('http://127.0.0.1:8770/?theme=light', { waitUntil: 'networkidle0' });

  const read = () => page.evaluate(() => ({
    sel: document.getElementById('sel-count').textContent,
    checked: [...document.querySelectorAll('input[data-check]')].filter((c) => c.checked).map((c) => c.dataset.check),
    cards: [...document.querySelectorAll('.card.is-selected')].map((c) => c.dataset.repo),
  }));

  const first = '.card:nth-of-type(1)';
  console.log('初始:', await read());

  // 1. 点可见方框
  await page.click(`${first} .check__box`);
  await new Promise((r) => setTimeout(r, 150));
  console.log('点方框:', await read());

  // 2. 再点一次应取消
  await page.click(`${first} .check__box`);
  await new Promise((r) => setTimeout(r, 150));
  console.log('再点方框:', await read());

  // 3. 点 label 空白区（方框外）
  await page.click(`${first} .check`);
  await new Promise((r) => setTimeout(r, 150));
  console.log('点 label:', await read());

  // 4. 点卡片正文
  await page.click(`${first} .card__desc`);
  await new Promise((r) => setTimeout(r, 150));
  console.log('点正文:', await read());

  // 5. 点操作按钮不应改变选中（归档按钮在演练模式下只提示）
  await page.click('.card:nth-of-type(2) .mini-btn[data-act="archive"]');
  await new Promise((r) => setTimeout(r, 400));
  console.log('点归档按钮:', await read());

  await browser.close();
})();
