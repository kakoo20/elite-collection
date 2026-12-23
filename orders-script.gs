function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var o = JSON.parse(e.postData.contents);
    var book = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = book.getSheetByName('Orders') || book.insertSheet('Orders');
    if (sheet.getLastRow() === 0) sheet.appendRow(['Date', 'Order ID', 'Name', 'Phone', 'Wilaya', 'Address', 'Items', 'Subtotal', 'Discount', 'Total', 'Promo code', 'Note', 'Email', 'Status']);
    if (!sheet.getRange('B:B').createTextFinder(String(o.id)).matchEntireCell(true).findNext()) {
      // The leading apostrophe keeps phone zeros and blocks formulas typed by strangers.
      var safe = function (v) { v = String(v || '').slice(0, 500); return /^[=+\-@0]/.test(v) ? "'" + v : v; };
      sheet.appendRow([new Date(), safe(o.id), safe(o.name), safe(o.phone), safe(o.wilaya), safe(o.address), safe(o.items),
        Number(o.subtotal) || 0, Number(o.discount) || 0, Number(o.total) || 0, safe(o.code), safe(o.note), safe(o.email), 'New']);
    }
    return ContentService.createTextOutput('{"ok":true}').setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
