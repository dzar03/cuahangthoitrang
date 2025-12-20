# WebBanHangBangNodeJs
Đồ án: Website Cửa Hàng Thời Trang (Node.js & MongoDB)
1. Giới thiệu tổng quan đề tài
Dự án tập trung xây dựng một hệ thống website thương mại điện tử chuyên biệt cho lĩnh vực thời trang. Website cho phép người dùng xem sản phẩm, quản lý giỏ hàng và đặt hàng trực tuyến. Hệ thống quản trị (Admin Panel) được xây dựng mạnh mẽ để quản lý danh mục, sản phẩm và người dùng một cách hiệu quả.

Công nghệ sử dụng:

Backend: Node.js, Express.js.

Frontend: EJS (Embedded JavaScript templates), Bootstrap, jQuery.

Database: MongoDB Atlas.

Authentication: Passport.js, Bcrypt.js (Mã hóa mật khẩu).

Deployment: Vercel.

2. Danh sách thành viên và phân công công việc
- Lê Trọng Đạt - 22810310170: Developer
- Nguyễn Bình Minh - 22810310053: làm báo cáo, tìm hiểu thông tin 

3. Hướng dẫn sử dụng
3.1 Thiết lập môi trường
Để chạy dự án ở môi trường cục bộ (Local), bạn cần thực hiện các bước sau:

3.2 Cài đặt Node.js: Đảm bảo máy tính đã cài đặt Node.js phiên bản 16.x trở lên.

3.3 Cài đặt thư viện: Mở Terminal và chạy lệnh: npm install

3.4 Cấu hình biến môi trường: Tạo file .env ở thư mục gốc và dán chuỗi kết nối MongoDB của bạn:
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/webbanhang

3.5 Chạy dự án
# Chạy bằng Node thông thường
npm start
# Hoặc chạy giả lập môi trường Vercel
vercel dev

3.6 Cập nhật Cơ sở dữ liệu
Dự án sử dụng MongoDB Atlas. Để đảm bảo dữ liệu hiển thị đúng:

Sử dụng MongoDB Compass kết nối với URI trong file .env.

Tên Database: webbanhang.

Tên Collection cho tài khoản: user.

Lưu ý: Nếu sử dụng tính năng Đăng ký Admin, mật khẩu sẽ tự động được mã hóa Bcrypt trước khi lưu.

3.7 Tài khoản Demo
Vai trò,Email,Mật khẩu
Admin,admin@gmail.com,123456 (hoặc mật khẩu bạn đã đăng ký)
