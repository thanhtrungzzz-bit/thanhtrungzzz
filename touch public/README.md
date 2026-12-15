# DRAGON TRAVEL — Complete v2

Bộ website hoàn chỉnh dùng Node.js + Express, có trang nhập KEY, xác thực ở máy chủ, phiên đăng nhập bằng cookie HttpOnly và giao diện thư viện ảnh/video responsive.

## Đưa lên Render

1. Upload toàn bộ nội dung thư mục này lên GitHub repository.
2. Render → New → Web Service → kết nối repository.
3. Runtime: Node.
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Render → Environment, thêm:

   - `SITE_PASSWORD`: KEY bạn muốn dùng để đăng nhập.
   - `SESSION_SECRET`: chuỗi ngẫu nhiên bí mật dài ít nhất 32 ký tự.

7. Save Changes và Deploy.

## Cấu trúc bắt buộc

```text
package.json
server.js
README.md
.gitignore
public/
  index.html
```

## Lưu ý

- Không đặt KEY trong HTML hoặc commit KEY lên GitHub.
- Đổi KEY bằng cách cập nhật `SITE_PASSWORD` trong Render Environment rồi deploy/restart.
- Cookie phiên đăng nhập được bảo vệ bằng HttpOnly và Secure khi chạy qua HTTPS.
- Video chỉ được xem trước trong trình duyệt trên thiết bị; chưa có chức năng upload/lưu video lên máy chủ.
- Ảnh mẫu lấy từ Unsplash và Google Fonts nên cần Internet để tải.
