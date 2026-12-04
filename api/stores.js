const {
  STORES_SHEET,
  handleError,
  json,
  readRange,
} = require('../lib/sheets');

const CLOSED_STORE = /[（(]\s*已關店\s*[)）]/;

module.exports = async function storesHandler(req, res) {
  if (req.method !== 'GET') {
    return json(res, 405, { error: 'Method not allowed' });
  }

  try {
    const rows = await readRange(`'${STORES_SHEET}'!A2:C`);
    const seen = new Set();
    const stores = [];

    rows.forEach((row) => {
      const combined = String(row[2] || '').trim();
      const fallback = `${String(row[0] || '').trim()}${String(row[1] || '').trim()}`.trim();
      const store = combined || fallback;

      // 已關店的門市與 Admin 不給一般人員選；督導改從 /admin 登入
      if (!store || seen.has(store) || store === 'Admin' || CLOSED_STORE.test(store)) return;
      seen.add(store);
      stores.push(store);
    });

    return json(res, 200, stores);
  } catch (error) {
    return handleError(res, error);
  }
};
