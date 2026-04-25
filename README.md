# 📦 Household Inventory Manager

Ứng dụng quản lý kho đồ dùng gia đình xây dựng bằng **Express.js + MongoDB + EJS + Tailwind CSS**.

## 🛠️ Tech Stack

| Công nghệ | Mục đích |
|---|---|
| Express.js | Web framework |
| MongoDB + Mongoose | Database |
| EJS | View template engine |
| Tailwind CSS | CSS framework |
| JWT + Cookie | Authentication |
| bcrypt | Password hashing |
| Joi | Validation |
| Multer | File upload |
| Morgan | HTTP logger |
| Nodemon | Dev auto-reload |
| dotenv | Environment variables |
| ExcelJS | Xuất báo cáo Excel |
| PDFKit | Xuất báo cáo PDF |
| Socket.io | Realtime notifications |

## 🚀 Cài đặt & chạy

```bash
# 1. Cài dependencies
npm install

# 2. Tạo file .env
cp .env.example .env
# 3. Chạy development
npm run dev
```

Mở trình duyệt: **http://localhost:3000**

## 🔐 Tạo tài khoản Admin

1. Vào `/auth/register` đăng ký tài khoản
2. Vào MongoDB Atlas → Browse Collections → `users`
3. Sửa `role: "member"` thành `role: "admin"`
4. Đăng nhập lại — sidebar sẽ hiện thêm menu Admin

## ✅ Tính năng

| Tính năng | Mô tả |
|---|---|
| 🔐 Đăng nhập/Đăng ký | JWT + Cookie + bcrypt |
| 🏠 Dashboard | Thống kê + biểu đồ Chart.js |
| 📦 Quản lý vật dụng | CRUD + upload ảnh |
| 📤 Nhập/Xuất kho | Ghi lịch sử tự động |
| 📋 Lịch sử giao dịch | Lọc theo loại/vật dụng |
| ⚠️ Cảnh báo tồn kho | Badge realtime |
| 🔍 Tìm kiếm nâng cao | Lọc theo danh mục/vị trí/trạng thái/sắp xếp |
| 📄 Phân trang | 10 item/trang |
| 📊 Xuất Excel | Danh sách vật dụng + giao dịch |
| 📄 Xuất PDF | Báo cáo vật dụng |
| 🔔 Realtime | Toast thông báo giao dịch + hết hàng |
| 👤 Profile | Cập nhật thông tin + đổi mật khẩu |
| 👥 Quản lý User | Admin tạo/xóa/đổi role người dùng |

## 📁 Cấu trúc dự án

```
src/
├── bin/www.js
├── app.js
├── models/          User, Item, Category, Location, Transaction
├── controllers/     auth, dashboard, item, category, location,
│                    transaction, profile, export, user
├── services/        auth, item, transaction, export
├── routes/          9 route files
├── middlewares/     auth, role
├── helpers/         jwt, upload, socket
├── views/
│   ├── partials/    sidebar, navbar, alert
│   ├── auth/        login, register
│   ├── dashboard/
│   ├── items/       index, create, edit, show
│   ├── categories/
│   ├── locations/
│   ├── transactions/ index, create
│   ├── profile/
│   └── users/
└── public/          stylesheets, images, javascripts
```
