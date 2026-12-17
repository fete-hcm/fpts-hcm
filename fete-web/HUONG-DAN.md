# Web truyền thông nội bộ FETE – Hướng dẫn quản trị

## Cấu trúc thư mục

```
index.html          Trang chủ (không cần sửa)
cam-on.html         Trang cảm ơn sau khi nhân viên gửi bài
images/logo.png     Logo FPTS
images/albums/      Nơi để ảnh sự kiện (mỗi sự kiện 1 thư mục)
data/events.json    12 sự kiện trong năm
data/posts.json     Các bài chia sẻ đã duyệt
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

## 2. Duyệt bài Góc chia sẻ (data/posts.json)

1. Vào Netlify → chọn project → mục **Forms** → form **goc-chia-se** để xem bài nhân viên gửi.
2. Nếu bài có ảnh: tải ảnh về, rồi tải lên GitHub vào thư mục `images/posts/`.
3. Thêm bài vào `data/posts.json` (nhớ dấu phẩy giữa các bài):

```json
[
  { "name": "Nguyễn Văn A – Phòng Môi giới", "date": "2027-01-20",
    "text": "Nội dung chia sẻ...", "image": "images/posts/ten-anh.jpg" },
  { "name": "Ban FETE", "date": "2026-12-16", "text": "...", "image": "" }
]
```

Bài không có ảnh thì để `"image": ""`.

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
