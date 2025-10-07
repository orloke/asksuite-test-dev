const express = require('express');
const puppeteer = require('puppeteer');
const { isValidDate } = require('../../validators/index');

const router = express.Router();

router.post('/', async (req, res) => {
  const { checkin, checkout } = req.body;

  if (!checkin || !checkout) {
    return res.status(400).json({ error: 'Missing checkin or checkout date' });
  }

  if (!isValidDate(checkin) || !isValidDate(checkout)) {
    return res
      .status(400)
      .json({ error: 'Invalid date format. Use YYYY-MM-DD.' });
  }

  if (new Date(checkin) >= new Date(checkout)) {
    return res.status(400).json({ error: 'Check-out must be after check-in.' });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const checkinDate = new Date(checkin);
  checkinDate.setHours(24, 0, 0, 0);

  if (checkinDate < today) {
    return res.status(400).json({ error: 'Check-in cannot be in the past.' });
  }

  const url = `https://reservations.fasthotel.me/188/214?entrada=${checkin}&saida=${checkout}&adultos=1#acomodacoes`;

  let browser;
  try {
    browser = await puppeteer.launch({ headless: true });
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });

    const rooms = await page.evaluate(() => {
      const elements = document.querySelectorAll('.row.borda-cor[data-codigo]');
      return Array.from(elements).map((el) => ({
        name: el.querySelector('[data-campo="titulo"]')?.innerText || '',
        description: el.querySelector('.quarto.descricao')?.innerText || '',
        price: el.querySelector('[data-campo="valor"]')?.innerText || '',
        image:
          el.querySelector('[data-fancybox="images"]')?.getAttribute('href') ||
          '',
      }));
    });

    if (!rooms.length) {
      return res
        .status(404)
        .json({ error: 'No rooms found for the selected dates.' });
    }

    await browser.close();
    res.json(rooms);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to scrape data' });
  } finally {
    if (browser) await browser.close();
  }
});

module.exports = router;
