/**
 * قاعدة بيانات نظام تسجيل حضور موظفي قسم تربية الحجاج (Google Sheets Backend)
 * الصق هذا الكود داخل: Google Sheet -> Extensions -> Apps Script
 * ثم: Deploy -> New deployment -> Web app -> Execute as: Me -> Who has access: Anyone
 */

const SHEET_STORE = 'DB_STORE';
const SHEET_EMP = 'الموظفين_واليوزرات';
const SHEET_ARCH = 'الأرشيف_اليومي';

function getOrCreateSheet(ss, name) {
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  return sh;
}

function doGet(e) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const store = getOrCreateSheet(ss, SHEET_STORE);
  const raw = store.getRange('A1').getValue();
  let payload = null;
  if (raw) {
    try { payload = JSON.parse(raw); } catch (err) { payload = null; }
  }
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, payload: payload }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const payload = body.payload || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1) حفظ النسخة الكاملة للنظام لضمان عدم ضياع أي حساب أو سجل
    const store = getOrCreateSheet(ss, SHEET_STORE);
    store.getRange('A1').setValue(JSON.stringify(payload));
    store.getRange('A2').setValue('آخر تحديث: ' + new Date().toLocaleString('ar-IQ'));

    // 2) تحديث جدول الموظفين واليوزرات لسهولة القراءة داخل Google Sheets
    if (Array.isArray(payload.employees)) {
      const empSh = getOrCreateSheet(ss, SHEET_EMP);
      empSh.clear();
      const rows = [['الرقم الوظيفي', 'الاسم الرباعي', 'العنوان الوظيفي', 'الشعبة', 'اسم المستخدم', 'كلمة المرور', 'الهاتف', 'الحالة']];
      payload.employees.forEach(function (emp) {
        rows.push([
          emp.code || '', emp.name || '', emp.jobTitle || '', emp.division || '',
          emp.username || '', emp.password || '', emp.phone || '', emp.status || 'active'
        ]);
      });
      empSh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    }

    // 3) تحديث جدول الأرشيف اليومي
    if (Array.isArray(payload.archive)) {
      const archSh = getOrCreateSheet(ss, SHEET_ARCH);
      archSh.clear();
      const aRows = [['التاريخ', 'الاسم الرباعي', 'الشعبة', 'الحضور', 'الانصراف', 'الحالة', 'ملاحظات']];
      payload.archive.forEach(function (r) {
        aRows.push([
          r.date || '', r.empName || '', r.division || '',
          r.timeIn || '', r.timeOut || '', r.status || '', r.note || ''
        ]);
      });
      archSh.getRange(1, 1, aRows.length, aRows[0].length).setValues(aRows);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, savedAt: new Date().toISOString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
