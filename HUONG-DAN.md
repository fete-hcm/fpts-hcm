# Web truyền thông nội bộ FETE – Hướng dẫn quản trị

## Cấu trúc thư mục

```
index.html          Trang chủ (không cần sửa)
images/logo.png     Logo FPTS
images/albums/      Nơi để ảnh sự kiện (mỗi sự kiện 1 thư mục)
data/events.json    12 sự kiện trong năm
data/posts.json     Bài ghim của Ban FETE (bài nhân viên gửi nằm trong Google Sheet)
apps-script/Code.gs Code Apps Script cho Góc chia sẻ
data/albums.json    Danh sách album ảnh
```

Mọi nội dung trên web đều nằm trong 3 file ở thư mục `data/`. Muốn cập nhật web, bạn chỉ cần sửa các file này trên GitHub. Netlify sẽ tự đăng bản mới sau khoảng 1 phút.

## 1. Cập nhật thông tin sự kiện (data/events.json)

Mỗi tháng là một dòng. Điền thêm thời gian, địa điểm, người phụ trách vào các ô đang để trống `""`:

```json
{ "month": 1, "theme": "dau-an", "title": "KHỞI TẠO DẤU ẤN – ĐỒNG PHỤC 20 NĂM",
  "time": "17h00, 15/01/2027", "place": "Hội trường tầng 5", "owner": "Chị Lan – FETE" },
```

Web tự đọc ngày hiện tại nên sang ngày 1 tháng mới sẽ tự hiện sự kiện của tháng đó. Bạn không cần làm gì thêm.

## 2. Góc chia sẻ (bài hiện ngay, lưu trong Google Sheet)

Nhân viên gửi bài bằng ô "Góc chia sẻ" ở đầu trang. Bài được lưu vào Google Sheet và hiện ngay trên web, không cần duyệt. Ảnh kèm theo được lưu trong Google Drive.

### Cài đặt lần đầu (khoảng 10 phút)

1. Dùng tài khoản Google của Ban FETE, tạo một Google Sheet mới, đặt tên ví dụ **Góc chia sẻ FETE**.
2. Trong Sheet, vào **Tiện ích mở rộng → Apps Script**. Xoá hết code có sẵn, dán toàn bộ nội dung file `apps-script/Code.gs`.
3. (Tuỳ chọn) Ở đầu code, điền email Ban vào `ADMIN_EMAIL` để nhận thư khi có bài chờ duyệt hoặc bị báo cáo.
4. Bấm **Lưu**. Ở thanh công cụ, chọn hàm **setup** rồi bấm **Chạy**. Google sẽ hỏi cấp quyền: chọn tài khoản → **Nâng cao** → **Đi tới … (không an toàn)** → **Cho phép**. Đây là script của chính bạn nên an toàn.
5. Bấm **Triển khai → Tùy chọn triển khai mới**. Chọn loại **Ứng dụng web**, và đặt:
   - Thực thi dưới dạng: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**
6. Bấm **Triển khai**, rồi sao chép **URL ứng dụng web** (kết thúc bằng `/exec`).
7. Trên GitHub, mở `index.html` và tìm dòng `var API = 'DAN_LINK_APPS_SCRIPT_VAO_DAY';`. Thay phần chữ giữa hai dấu nháy bằng link vừa sao chép, rồi bấm **Commit changes**. Khoảng 1 phút sau, web sẽ chạy.

Gửi thử một bài: bài phải hiện ngay trên web và xuất hiện thêm một dòng mới trong tab **HomThu**.

### Quản lý bài hằng ngày (trong tab HomThu)

| Muốn làm gì | Cách làm |
|---|---|
| Ẩn một bài | Gõ `x` vào cột **Ẩn** của bài đó |
| Hiện lại bài | Xoá nội dung ô **Ẩn** |
| Xoá hẳn bài | Xoá cả dòng |
| Sửa lỗi chính tả | Sửa trực tiếp ở cột **Nội dung** |

Web sẽ tự cập nhật trong vòng 30 giây.

- Bài có từ ngữ thô tục sẽ tự ghi `CHỜ DUYỆT` ở cột Ẩn và chưa hiện lên web. Nếu bài ổn, bạn chỉ cần xoá chữ đó.
- Mỗi bài có nút **⚑ Báo cáo**. Khi bị báo cáo đủ 3 lần, bài tự ẩn và cột Ẩn ghi `BÁO CÁO`.
- Danh sách từ cấm nằm trong biến `BLOCKED_WORDS` ở đầu `Code.gs`, có thể thêm bớt tuỳ ý.

**Lưu ý:** Mỗi lần sửa `Code.gs`, phải vào **Triển khai → Quản lý các bản triển khai → biểu tượng bút chì → Phiên bản: Phiên bản mới → Triển khai** thì thay đổi mới có hiệu lực. Làm theo cách này, link `/exec` được giữ nguyên.

File `data/posts.json` vẫn dùng được để ghim bài của Ban FETE (ví dụ bài chào mừng).

## 3. Thêm album ảnh (data/albums.json)

1. Trên GitHub, mở thư mục `images/albums/`, bấm **Add file → Upload files**.
2. Kéo thả ảnh vào. Trong ô tên file, gõ thêm tên thư mục phía trước, ví dụ `thang-01/`, để tạo thư mục riêng cho sự kiện.
3. Thêm album vào `data/albums.json`:

```json
[
  {
    "title": "Khởi tạo dấu ấn – Đồng phục 20 năm",
    "month": 1,
    "theme": "dau-an",
    "cover": "images/albums/thang-01/anh-1.jpg",
    "photos": [
      "images/albums/thang-01/anh-1.jpg",
      "images/albums/thang-01/anh-2.jpg"
    ]
  }
]
```

Mã chủ đề dùng trong `theme`: `dau-an`, `ky-uc`, `gan-ket`, `tiep-noi`.

Mẹo: nên giảm dung lượng ảnh xuống dưới 500KB/ảnh (ví dụ bằng squoosh.app) để web tải nhanh. Đặt tên file không dấu, không khoảng trắng.

## Lưu ý khi sửa file JSON

- Giữ nguyên dấu ngoặc kép `"`, dấu phẩy `,` giữa các mục, và dấu ngoặc `[ ]`, `{ }`.
- Mục cuối cùng không có dấu phẩy phía sau.
- Nếu sửa xong mà web bị trống một phần, thường là do thiếu hoặc thừa dấu phẩy. Dán nội dung file vào jsonlint.com để tìm lỗi.
