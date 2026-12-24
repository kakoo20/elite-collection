function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (!e.postData || e.postData.contents.length > 10000) throw new Error('invalid');
    var o = JSON.parse(e.postData.contents);
    if (o.hp_field) throw new Error('invalid'); // only bots fill the hidden field
    var rawPhone = String(o.phone || '').trim();
    if (!/^[+\d\s\-()]{8,20}$/.test(rawPhone)) throw new Error('invalid');
    var phone = rawPhone.replace(/\D/g, '');
    if (!o.name || !o.address || !o.wilaya || phone.length < 8 || !/^EL-[A-Z0-9]+$/.test(o.id)) throw new Error('invalid');
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName('Orders') || book.insertSheet('Orders');
    if (sheet.getLastRow() === 0) sheet.appendRow(['Date', 'Order ID', 'Name', 'Phone', 'Wilaya', 'Address', 'Items', 'Subtotal', 'Discount', 'Total', 'Promo code', 'Note', 'Email', 'Status']);
    if (!sheet.getRange('B:B').createTextFinder(String(o.id)).matchEntireCell(true).findNext()) {
      var cache = CacheService.getScriptCache(), all = 'all' + Math.floor(Date.now() / 600000), n = Number(cache.get(all)) || 0;
      if (n >= 60 || cache.get(phone)) throw new Error('rate');
      priceAndReserveStock(book, o);
      // The leading apostrophe keeps phone zeros and blocks formulas typed by strangers.
      var safe = function (v, max) { v = String(v || '').trim().slice(0, max || 500); return /^[=+\-@0]/.test(v) ? "'" + v : v; };
      sheet.appendRow([new Date(), safe(o.id), safe(o.name), safe(o.phone), safe(o.wilaya), safe(o.address), safe(o.items, 5000),
        Number(o.subtotal) || 0, Number(o.discount) || 0, Number(o.total) || 0, safe(o.code), safe(o.note), safe(o.email), 'New']);
      cache.put(all, String(n + 1), 600);
      cache.put(phone, '1', 30);
    }
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    console.error(err);
    return ContentService.createTextOutput(JSON.stringify({ok: false, error: ['invalid', 'rate', 'limit', 'Out of stock'].indexOf(err.message) > -1 ? err.message : 'server'})).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

var DOCS = 'https://firestore.googleapis.com/v1/projects/elite-collection-86f28/databases/(default)/documents/';
function val(v) {
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) return obj(v.mapValue.fields || {});
  return null;
}
function obj(f) { var o = {}; Object.keys(f).forEach(function (k) { o[k] = val(f[k]); }); return o; }
function getDocument(path) {
  var res = UrlFetchApp.fetch(DOCS + path, {muteHttpExceptions: true});
  if (res.getResponseCode() === 404) return null;
  if (res.getResponseCode() !== 200) throw new Error('catalog unavailable');
  return obj(JSON.parse(res.getContentText()).fields || {});
}

// Tracks sold quantities per product|size in a 'Stock' sheet inside LockService so stock cannot be oversold.
function getStockSheet(book) {
  var s = book.getSheetByName('Stock') || book.insertSheet('Stock');
  if (s.getLastRow() === 0) s.appendRow(['Key', 'Sold']);
  return s;
}

// Prices the order from the live catalog and atomically reserves stock; browser totals are ignored.
function priceAndReserveStock(book, o) {
  var cfg = getDocument('storeConfig/main'), lines = o.lines, sub = 0, used = {};
  if (!cfg || !Array.isArray(lines) || !lines.length || lines.length > 30) throw new Error('bad order');
  var stockSheet = getStockSheet(book);
  var stockRows = stockSheet.getDataRange().getValues();
  var soldMap = {}, rowIdxMap = {};
  for (var i = 1; i < stockRows.length; i++) {
    var k = String(stockRows[i][0]);
    soldMap[k] = Number(stockRows[i][1]) || 0;
    rowIdxMap[k] = i + 1;
  }
  var updates = [];
  o.items = lines.map(function (l) {
    var p = cfg.products.filter(function (x) { return x.id === l.id; })[0], q = Number(l.q), key = l.id + '|' + l.s;
    if (!p || used[key] || p.tags.indexOf('SOLD OUT') > -1 || q % 1 !== 0 || q < 1) throw new Error('bad item');
    if (q > 5) throw new Error('limit');
    var avail = (Number(p.stock[l.s]) || 0) - (soldMap[key] || 0);
    if (q > avail) throw new Error('Out of stock');
    used[key] = true;
    updates.push({key: key, newSold: (soldMap[key] || 0) + q});
    sub += (p.sale > 0 && p.sale < p.p ? p.sale : p.p) * q;
    return p.n + ' (' + l.s + ') x' + q;
  }).join(', ');
  var c = /^[A-Z0-9_-]{1,30}$/.test(o.code) ? getDocument('codes/' + o.code) : null;
  if (c && (!c.on || (c.exp && new Date(c.exp + 'T23:59:59') < new Date()) || sub < c.min)) c = null;
  o.subtotal = sub;
  o.discount = c ? Math.round(Math.min(sub, c.type === '%' ? sub * c.val / 100 : c.val) * 100) / 100 : 0;
  o.total = sub - o.discount;
  o.code = c ? c.code : '';
  // Commit stock reservations
  updates.forEach(function (u) {
    if (rowIdxMap[u.key]) stockSheet.getRange(rowIdxMap[u.key], 2).setValue(u.newSold);
    else stockSheet.appendRow([u.key, u.newSold]);
  });
}

// Run this once from the editor: it asks for permissions and checks the catalog.
function setup() {
  SpreadsheetApp.getActiveSpreadsheet().getName();
  var cfg = getDocument('storeConfig/main');
  console.log(cfg ? 'OK: ' + cfg.products.length + ' products found' : 'PROBLEM: catalog not found');
}
