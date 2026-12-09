// 교회개척을 위한 일지: 웹 폼에서 보낸 기록을 '일지' 시트 맨 위(2행)에 넣습니다.
// 시트 메뉴 [확장 프로그램 > Apps Script]에 이 코드를 붙여 넣고 웹 앱으로 배포합니다.

const SHEET_NAME = '일지';
const COLS = ['createdAt','date','type','text','verse','p_initial','p_area','p_prayer','p_next',
  'm_who','m_heard','m_lead','c_who','c_result','up','in','out','prayer','id'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.getActive().getSheetByName(SHEET_NAME);
    const entries = JSON.parse(e.postData.contents).entries || [];
    const last = sheet.getLastRow();
    const known = new Set(last > 1 ? sheet.getRange(2, 19, last - 1, 1).getValues().flat().map(String) : []);
    const saved = [];
    // 오래된 것부터 넣어야 가장 최근 글이 맨 위에 옵니다.
    entries.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt)).forEach(en => {
      if (!known.has(en.id)) {
        sheet.insertRowBefore(2);
        sheet.getRange(2, 1, 1, COLS.length).setValues([COLS.map(k => en[k] || '')]);
        known.add(en.id);
      }
      saved.push(en.id);
    });
    return ContentService.createTextOutput(JSON.stringify({ ok: true, saved }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('ok');
}
