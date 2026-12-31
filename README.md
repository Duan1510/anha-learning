# 🏰 Vương Quốc Khu Vườn Phép Màu

Trang web học tập & giải trí chuẩn bị vào lớp 1 cho bé 5 tuổi (hỗ trợ **nhiều bé**, **đăng nhập phụ huynh**, **lưu lịch sử từng bài học**, và tự động đổi bài mới mỗi ngày qua **Supabase**).

## 1. Dùng thử ngay (chưa cần cấu hình Supabase)
Nhấp đúp vào file `index.html` để mở bằng trình duyệt.
Khi chưa dán key Supabase, web tự chạy ở **Chế độ lưu trên máy** nhưng vẫn có đầy đủ:
- Trang Đăng nhập / Đăng ký phụ huynh
- Tạo nhiều hồ sơ bé riêng biệt (avatar, tên, năm sinh)
- Lưu lịch sử từng chữ, từng tiếng ghép vần, câu đọc hiểu, truyện kể, thẻ khám phá & bài toán
- Tự sinh **“Nhiệm vụ hôm nay”** ưu tiên bài chưa học, tránh lặp bài hôm qua
- Báo cáo học tập 7 ngày gần nhất trong Góc Bố Mẹ

## 2. Kết nối Supabase Cloud (3 phút — đồng bộ laptop ↔ iPad ↔ điện thoại)
1. Truy cập https://supabase.com → đăng nhập → **New Project** (gói Free).
2. Vào **SQL Editor** → mở file `supabase/schema.sql` → copy toàn bộ nội dung dán vào → bấm **Run**.
3. Vào **Authentication → Providers → Email** → có thể tắt *"Confirm email"* nếu muốn đăng ký xong vào chơi ngay cho tiện trong gia đình.
4. Vào **Project Settings → API** → copy **Project URL** và **anon public key**.
5. Mở file `js/config.js`, dán vào `SUPABASE_URL` và `SUPABASE_ANON_KEY`:
   ```js
   window.APP_CONFIG = {
     SUPABASE_URL: 'https://xxxx.supabase.co',
     SUPABASE_ANON_KEY: 'eyJhbGciOi...'
   };
   ```
6. Tải lại trang `index.html` — dữ liệu từ giờ sẽ lưu trực tiếp lên PostgreSQL Cloud và đồng bộ cho mọi thiết bị!

## 3. Đưa lên mạng để mở trên iPad/điện thoại dễ dàng
Anh có thể đưa cả thư mục này lên **GitHub Pages**, **Netlify** hoặc **Vercel** (đều miễn phí) để bé mở bằng link web trên mọi thiết bị.
