/**
 * GÓC CHIA SẺ – FETE FPTS HCM
 * Google Sheet + Apps Script: nhận bài từ web và trả bài về cho web hiển thị.
 *
 * Cách dùng: xem HUONG-DAN.md, mục "Cài đặt Góc chia sẻ".
 * Lần đầu: chọn hàm "setup" ở thanh công cụ rồi bấm Run (Chạy) để cấp quyền và tạo bảng.
 */

// ====== CÀI ĐẶT (có thể sửa) ======
var SHEET_NAME = 'HomThu';                  // Tên tab chứa bài
var FOLDER_NAME = 'FETE - Anh Goc chia se';  // Thư mục Drive chứa ảnh nhân viên gửi
var ADMIN_EMAIL = '';                        // Email nhận thông báo khi có bài chờ duyệt / bị báo cáo. Để '' nếu không cần
var REPORT_LIMIT = 3;                        // Bị báo cáo đủ số lần này thì bài tự ẩn
var MAX_TEXT = 1500;                         // Số ký tự tối đa của một bài
var MAX_IMAGE_MB = 4;                        // Dung lượng ảnh tối đa (web đã tự nén ảnh trước khi gửi)
var MAX_POSTS_PER_10_MIN = 30;               // Chống spam: tổng số bài tối đa toàn hệ thống trong 10 phút
var MAX_POSTS_SHOWN = 200;                   // Số bài mới nhất hiển thị trên web

// Bài chứa các từ/cụm từ này sẽ KHÔNG hiện ngay mà chờ Ban FETE xem lại.
// Viết chữ thường, có dấu. Thêm bớt tuỳ ý.
var BLOCKED_WORDS = [
  'đm', 'dm', 'đmm', 'dmm', 'đcm', 'dcm', 'vcl', 'vkl', 'vl', 'clgt', 'đéo', 'địt', 'lồn', 'cặc', 'buồi',
  'đĩ', 'đụ', 'đù má', 'đụ má', 'mẹ mày', 'óc chó', 'chó má', 'khốn nạn', 'mất dạy', 'thằng ngu', 'con ngu', 'súc vật'
];
// ===================================

var HEADERS = ['ID', 'Thời gian', 'Họ tên', 'Phòng ban', 'Nội dung', 'Ảnh', 'Ẩn', 'Báo cáo'];
var TZ = 'Asia/Ho_Chi_Minh';

/** Chạy 1 lần: tạo tab, dòng tiêu đề, thư mục ảnh và cấp quyền. */
function setup() {
  var sh = getSheet_();
  getFolder_();
  Logger.log('Xong. Tab "' + sh.getName() + '" và thư mục Drive "' + FOLDER_NAME + '" đã sẵn sàng.');
}

/** Web gọi GET để lấy danh sách bài, hoặc báo cáo một bài (?action=report&id=...). */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action === 'report') return json_(report_(String(p.id || '')));
  return json_(listPosts_());
}

/** Web gọi POST để gửi bài mới. */
function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.website) return json_({ ok: true, pending: true }); // bẫy bot: ô ẩn bị điền

    var name = clean_(d.name, 60);
    var dept = clean_(d.dept, 60);
    var text = String(d.text || '').normalize('NFC').replace(/\r\n/g, '\n').trim();
    if (text.length < 5) return json_({ ok: false, error: 'Nội dung hơi ngắn, bạn viết thêm chút nhé.' });
    if (text.length > MAX_TEXT) return json_({ ok: false, error: 'Nội dung tối đa ' + MAX_TEXT + ' ký tự.' });

    if (!rateOk_()) return json_({ ok: false, error: 'Hệ thống đang nhận nhiều bài, bạn thử lại sau ít phút nhé.' });

    var imageUrl = '';
    if (d.image) {
      imageUrl = saveImage_(d.image);
      if (!imageUrl) return json_({ ok: false, error: 'Ảnh không hợp lệ hoặc quá lớn (tối đa ' + MAX_IMAGE_MB + 'MB).' });
    }

    var pending = hasBlocked_([name, dept, text].join(' '));
    var id = Utilities.getUuid().slice(0, 8);
    var now = new Date();

    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      getSheet_().appendRow([id, now, safe_(name), safe_(dept), safe_(text), imageUrl, pending ? 'CHỜ DUYỆT' : '', 0]);
    } finally {
      lock.releaseLock();
    }

    if (pending) notify_('Có bài chờ duyệt ở Góc chia sẻ', (name || 'Ẩn danh') + ':\n\n' + text);

    var post = pending ? null : { id: id, date: fmt_(now), name: name, dept: dept, text: text, image: imageUrl };
    return json_({ ok: true, pending: pending, post: post });
  } catch (err) {
    return json_({ ok: false, error: 'Có lỗi khi lưu bài, bạn thử lại nhé.' });
  }
}

// ---------- Hàm phụ ----------

function listPosts_() {
  var sh = getSheet_();
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var rows = sh.getRange(2, 1, n, HEADERS.length).getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 0 && out.length < MAX_POSTS_SHOWN; i--) {
    var r = rows[i];
    if (!r[0] || !String(r[4]).trim() || String(r[6]).trim()) continue; // không ID, không nội dung, hoặc đã ẩn
    out.push({ id: String(r[0]), date: r[1] instanceof Date ? fmt_(r[1]) : String(r[1]), name: unsafe_(r[2]), dept: unsafe_(r[3]), text: unsafe_(r[4]), image: String(r[5] || '') });
  }
  return out;
}

function report_(id) {
  if (!/^[\w-]{4,40}$/.test(id)) return { ok: false };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = getSheet_();
    var n = sh.getLastRow() - 1;
    if (n < 1) return { ok: false };
    var ids = sh.getRange(2, 1, n, 1).getValues();
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) !== id) continue;
      var row = i + 2;
      var count = (Number(sh.getRange(row, 8).getValue()) || 0) + 1;
      sh.getRange(row, 8).setValue(count);
      if (count >= REPORT_LIMIT && !String(sh.getRange(row, 7).getValue()).trim()) {
        sh.getRange(row, 7).setValue('BÁO CÁO');
        notify_('Một bài ở Góc chia sẻ đã tự ẩn do bị báo cáo', 'ID: ' + id + '\n\n' + sh.getRange(row, 5).getValue());
      }
      return { ok: true };
    }
    return { ok: false };
  } finally {
    lock.releaseLock();
  }
}

function saveImage_(dataUrl) {
  var m = /^data:(image\/(jpeg|png|webp|gif));base64,([A-Za-z0-9+\/=]+)$/.exec(String(dataUrl));
  if (!m) return '';
  var bytes = Utilities.base64Decode(m[3]);
  if (bytes.length > MAX_IMAGE_MB * 1024 * 1024) return '';
  var ext = m[2] === 'jpeg' ? 'jpg' : m[2];
  var file = getFolder_().createFile(Utilities.newBlob(bytes, m[1], Utilities.formatDate(new Date(), TZ, 'yyyyMMdd-HHmmss') + '.' + ext));
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return 'https://lh3.googleusercontent.com/d/' + file.getId() + '=w1600';
}

function hasBlocked_(s) {
  var t = ' ' + String(s).normalize('NFC').toLowerCase().split(/[^\p{L}\p{N}]+/u).join(' ') + ' ';
  for (var i = 0; i < BLOCKED_WORDS.length; i++) {
    if (t.indexOf(' ' + BLOCKED_WORDS[i].toLowerCase() + ' ') >= 0) return true;
  }
  return false;
}

function rateOk_() {
  var c = CacheService.getScriptCache();
  var k = 'n' + Math.floor(Date.now() / 600000);
  var v = Number(c.get(k) || 0) + 1;
  c.put(k, String(v), 660);
  return v <= MAX_POSTS_PER_10_MIN;
}

function notify_(subject, body) {
  if (!ADMIN_EMAIL) return;
  try { MailApp.sendEmail(ADMIN_EMAIL, subject, body + '\n\nMở Google Sheet để xem và xử lý: ' + SpreadsheetApp.getActive().getUrl()); } catch (e) {}
}

function getSheet_() {
  var ss = SpreadsheetApp.getActive();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#FC7321').setFontColor('#ffffff');
    sh.setColumnWidth(5, 420);
    sh.getRange('B:B').setNumberFormat('dd/MM/yyyy HH:mm');
    sh.getRange('C:E').setNumberFormat('@');
  }
  return sh;
}

function getFolder_() {
  var it = DriveApp.getFoldersByName(FOLDER_NAME);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
}

function clean_(v, max) { return String(v || '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, max); }
// Chặn công thức trong Sheet (nội dung bắt đầu bằng = + - @)
function safe_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }
function unsafe_(v) { return String(v == null ? '' : v); }
function fmt_(d) { return Utilities.formatDate(d, TZ, "yyyy-MM-dd'T'HH:mm"); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
