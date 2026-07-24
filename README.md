# Ứng dụng nộp Biên bản Tổng kiểm kê (TKK)

Kiến trúc: React (Vite) chạy trên GitHub Pages → gọi API → Google Apps Script (backend) → đọc/ghi Google Sheet + lưu file vào Google Drive của bạn.

## Phần 1 — Thiết lập backend (Google Apps Script)

1. Mở Google Sheet database của bạn → menu **Extensions → Apps Script**.
2. Xóa hết nội dung file `Code.gs` mặc định, dán toàn bộ nội dung file `apps-script/Code.gs` (thư mục `apps-script` nằm cùng cấp với thư mục `webapp` này, tức lùi ra 1 cấp thư mục cha) vào.
3. Ở thanh công cụ trên cùng, chọn function **`setupSheets`** trong dropdown → bấm **Run** (▶). Lần đầu chạy Google sẽ hỏi cấp quyền — bấm **Advanced → Go to (tên project) → Allow**.
   - Sau khi chạy xong, Sheet sẽ tự có 3 tab: `Users`, `DanhMucCH`, `Data` kèm đúng tiêu đề cột.
4. Vào tab **Users**, thêm tài khoản cho 40 người: cột `username`, `password` (gõ trực tiếp), `fullname`, `active` (để trống hoặc ghi `yes`).
5. Vào tab **DanhMucCH**, nhập danh sách cửa hàng: `Ma_CH`, `Ten_cua_hang`, `Mien`. Khi công ty mở cửa hàng mới, chỉ cần thêm dòng vào đây.
6. Bấm **Deploy → New deployment**:
   - Chọn loại **Web app**.
   - Execute as: **Me**.
   - Who has access: **Anyone**.
   - Bấm **Deploy**, cấp quyền nếu được hỏi.
   - Copy URL dạng `https://script.google.com/macros/s/xxxxxxxx/exec`.

> Lưu ý bảo mật: vì chọn "Anyone" nên về lý thuyết ai cũng gọi được API này, nhưng muốn xem/ghi dữ liệu vẫn phải đăng nhập đúng username/password trong tab Users. File `Kho luu tru Bien ban TKK` sẽ tự được tạo trong Drive của bạn ở lần nộp biên bản đầu tiên (thư mục Năm/Tháng cũng tự tạo).

Mỗi khi sửa code trong Apps Script editor, phải bấm **Deploy → Manage deployments → Edit (icon bút chì) → Version: New version → Deploy** thì thay đổi mới có hiệu lực trên URL cũ.

## Phần 2 — Chạy thử ở máy local

1. Cài [Node.js](https://nodejs.org) (bản LTS) nếu máy chưa có.
2. Mở terminal tại thư mục `webapp/`, chạy:
   ```
   npm install
   ```
3. Copy file `.env.example` thành `.env.production` (đúng tên này), dán URL Apps Script đã deploy ở Phần 1 vào:
   ```
   VITE_APPS_SCRIPT_URL=https://script.google.com/macros/s/xxxxxxxx/exec
   ```
4. Chạy thử:
   ```
   npm run dev
   ```
   Mở link hiện ra (thường là `http://localhost:5173`), đăng nhập bằng 1 tài khoản đã thêm ở tab Users, thử tìm Site và nộp thử 1 file để kiểm tra toàn bộ luồng hoạt động đúng chưa.

## Phần 3 — Đưa lên GitHub Pages

1. Repo đã tạo: `https://github.com/bichvtn93-maker/cap-nhat-KQKK.git` — `vite.config.js` đã được đặt sẵn `base: '/cap-nhat-KQKK/'` khớp tên repo này.
2. Trong thư mục `webapp/`, chạy:
   ```
   git init
   git add .
   git commit -m "Khoi tao ung dung TKK"
   git branch -M main
   git remote add origin https://github.com/bichvtn93-maker/cap-nhat-KQKK.git
   git push -u origin main
   ```
4. Trên GitHub, vào repo → **Settings → Pages** → mục **Source**, chọn **GitHub Actions** (không chọn "Deploy from a branch").
5. Vào tab **Actions** của repo, sẽ thấy workflow "Deploy to GitHub Pages" tự chạy sau khi push. Đợi chạy xong (dấu tích xanh).
6. Vào lại **Settings → Pages**, sẽ thấy đường link dạng `https://<username>.github.io/<ten-repo>/` — đây là link gửi cho 40 người dùng.

> File `.env.production` chứa URL Apps Script sẽ được đóng gói vào bản build khi Actions chạy `npm run build`, nên không cần cấu hình gì thêm trên GitHub.

## Cấu trúc thư mục

```
Lưu trữ Biên bản kết quả kiểm kê/
  apps-script/
    Code.gs                  # code backend, dán vào Apps Script editor (Phần 1)
  webapp/                    # đây là thư mục repo sẽ đẩy lên GitHub (Phần 3)
    src/
      api.js                 # gọi Apps Script (login, searchSite, submit)
      App.jsx                # điều hướng Login <-> Form theo trạng thái đăng nhập
      components/Login.jsx
      components/SubmitForm.jsx
    vite.config.js           # nhớ sửa `base` theo tên repo GitHub
    .env.production          # chứa VITE_APPS_SCRIPT_URL (bạn tự tạo, xem .env.example)
```

## Xử lý sự cố thường gặp

- **Lỗi CORS / fetch failed**: kiểm tra lại URL trong `.env.production` phải kết thúc bằng `/exec`, và deployment Apps Script phải để "Who has access: Anyone".
- **Đăng nhập báo "Khong tim thay tai khoan"**: kiểm tra đúng cột `username` trong tab Users, không có khoảng trắng thừa.
- **Tìm Site báo "Khong tim thay"**: kiểm tra mã ở ô đang gõ có khớp chính xác cột `Ma_CH` trong tab DanhMucCH (không phân biệt hoa/thường).
- **Nộp bị lỗi/timeout với file to**: Apps Script giới hạn dung lượng 1 lần gọi khoảng 50MB (đã mã hóa base64), nếu ảnh quá nặng nên nén bớt trước khi chọn.
