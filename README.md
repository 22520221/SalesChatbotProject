# SalesChatbotProject

Website bán hàng tích hợp Chatbot tư vấn sản phẩm, hỗ trợ khách hàng tra cứu thông tin sản phẩm, chính sách và đơn hàng.

## 1. Giới thiệu dự án

**SalesChatbotProject** là dự án xây dựng hệ thống thương mại điện tử kết hợp chatbot nhằm hỗ trợ hoạt động bán hàng và chăm sóc khách hàng.

Hệ thống gồm các thành phần chính:

- **Backend:** Xây dựng RESTful API bằng Node.js và Express.
- **Database:** SQL Server dùng để lưu trữ dữ liệu.
- **Frontend:** Website bán hàng được xây dựng bằng React và Vite.
- **Chatbot:** Hỗ trợ tư vấn sản phẩm và giải đáp thắc mắc của khách hàng thông qua Messenger.

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Backend | Node.js, Express.js |
| Frontend | React, Vite |
| Database | Microsoft SQL Server |
| Kết nối Database | mssql |
| Authentication | JWT, bcryptjs |
| HTTP Client | Axios |
| Routing | React Router |
| Giao diện | CSS, Lucide React |
| Quản lý giỏ hàng | React Context, LocalStorage |
| Quản lý mã nguồn | Git, GitHub |

## 3. Cấu trúc dự án

```text
SalesChatbotProject/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── app.js
│   │
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── contexts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## 4. Database

Dự án sử dụng SQL Server với cơ sở dữ liệu `SalesChatbotDB`.

Các bảng dữ liệu chính:

1. Categories – Danh mục sản phẩm.
2. Products – Sản phẩm.
3. Customers – Khách hàng.
4. Addresses – Địa chỉ giao hàng.
5. Orders – Đơn hàng.
6. OrderItems – Chi tiết đơn hàng.
7. Payments – Thanh toán.
8. Policies – Chính sách bán hàng.
9. AdminUsers – Tài khoản quản trị.
10. MessengerConversations – Hội thoại Messenger.
11. MessengerMessages – Tin nhắn Messenger.

## 5. Các chức năng đã hoàn thành

### 5.1. Backend – Node.js và Express

- [x] Khởi tạo Backend bằng Node.js và Express.
- [x] Kết nối SQL Server.
- [x] Categories CRUD API.
- [x] Products CRUD API.
- [x] Customers CRUD API.
- [x] Addresses CRUD API.
- [x] Orders CRUD API.
- [x] OrderItems CRUD API.
- [x] Payments CRUD API.
- [x] Admin Authentication API.
- [x] Policies CRUD API.
- [x] Customer Register API.
- [x] Customer Login API.
- [x] Customer JWT Middleware.

### 5.2. Frontend – React

- [x] Khởi tạo dự án React bằng Vite.
- [x] Xây dựng Header và Footer.
- [x] Xây dựng trang chủ.
- [x] Hiển thị danh mục sản phẩm.
- [x] Hiển thị danh sách sản phẩm từ Backend API.
- [x] Tìm kiếm và lọc sản phẩm.
- [x] Trang chi tiết sản phẩm.
- [x] Chọn số lượng sản phẩm.
- [x] Thêm sản phẩm vào giỏ hàng.
- [x] Quản lý giỏ hàng bằng React Context.
- [x] Lưu giỏ hàng bằng LocalStorage.
- [x] Thiết lập điều hướng bằng React Router.

## 6. Các chức năng đang phát triển

### 6.1. Website khách hàng

- [ ] Hoàn thiện kiểm thử Customer JWT Middleware.
- [ ] Hoàn thiện API lấy thông tin khách hàng hiện tại (`GET /api/customers/me`).
- [ ] Giao diện đăng ký tài khoản.
- [ ] Giao diện đăng nhập.
- [ ] Quản lý trạng thái đăng nhập và đăng xuất.
- [ ] Trang thông tin cá nhân.
- [ ] Quản lý địa chỉ giao hàng.
- [ ] Hiển thị chính sách từ Policies API.
- [ ] Hoàn thiện quy trình đặt hàng.
- [ ] Tích hợp thanh toán.
- [ ] Lịch sử và chi tiết đơn hàng.

### 6.2. Admin Dashboard

- [ ] Giao diện đăng nhập Admin.
- [ ] Trang Dashboard thống kê.
- [ ] Quản lý danh mục sản phẩm.
- [ ] Quản lý sản phẩm.
- [ ] Quản lý khách hàng.
- [ ] Quản lý đơn hàng.
- [ ] Quản lý thanh toán.
- [ ] Quản lý chính sách.
- [ ] Quản lý hội thoại khách hàng.

### 6.3. Chatbot Messenger

- [ ] Xây dựng giao diện chatbot.
- [ ] Tư vấn và giới thiệu sản phẩm.
- [ ] Tra cứu chính sách bán hàng.
- [ ] Tra cứu thông tin đơn hàng.
- [ ] Lưu lịch sử hội thoại.
- [ ] Tích hợp Facebook Messenger API.
- [ ] Xây dựng Webhook nhận và xử lý tin nhắn.

### 6.4. Kiểm thử và hoàn thiện

- [ ] Kiểm thử toàn bộ quy trình mua hàng.
- [ ] Kiểm thử phân quyền Admin và Customer.
- [ ] Kiểm tra bảo mật API.
- [ ] Hoàn thiện giao diện Responsive.
- [ ] Hoàn thiện tài liệu hướng dẫn và báo cáo dự án.

## 7. Hướng dẫn cài đặt và chạy dự án

### 7.1. Yêu cầu môi trường

Cài đặt các phần mềm sau:

- Node.js và npm.
- Microsoft SQL Server.
- SQL Server Management Studio (SSMS).
- Visual Studio Code (khuyến nghị).
- Git.

Kiểm tra Node.js và npm:

```cmd
node -v
npm -v
```

### 7.2. Clone dự án

```cmd
git clone https://github.com/22520221/SalesChatbotProject.git
```

Di chuyển vào thư mục dự án:

```cmd
cd SalesChatbotProject
```

### 7.3. Cài đặt và chạy Backend

Mở Terminal tại thư mục gốc dự án:

```cmd
cd backend
```

Cài đặt các thư viện:

```cmd
npm install
```

Tạo file `.env` trong thư mục `backend` và cấu hình thông tin kết nối SQL Server, JWT theo cấu hình của dự án.

Sau đó chạy Backend:

```cmd
npm start
```

Backend sử dụng địa chỉ:

```text
http://localhost:3000
```

API có tiền tố:

```text
http://localhost:3000/api
```

### 7.4. Cài đặt và chạy Frontend

Mở **một cửa sổ Terminal mới** tại thư mục gốc dự án.

Di chuyển vào thư mục Frontend:

```cmd
cd frontend
```

Cài đặt các thư viện:

```cmd
npm install
```

Sau khi cài đặt hoàn tất, chạy ứng dụng:

```cmd
npm run dev
```

Vite sẽ hiển thị địa chỉ truy cập, thông thường là:

```text
http://localhost:5173/
```

Mở trình duyệt và truy cập địa chỉ trên để sử dụng Website.

**Lưu ý:** Backend phải đang chạy tại cổng 3000 và SQL Server phải hoạt động để Frontend có thể lấy dữ liệu sản phẩm, danh mục từ API.

### 7.5. Các lệnh thường dùng cho Frontend

Chạy ứng dụng ở chế độ phát triển:

```cmd
npm run dev
```

Kiểm tra lỗi và quy tắc code:

```cmd
npm run lint
```

Build ứng dụng:

```cmd
npm run build
```

Xem thử bản build:

```cmd
npm run preview
```

## 8. Địa chỉ truy cập

| Thành phần | Địa chỉ |
|---|---|
| Website Frontend | http://localhost:5173/ |
| Backend Server | http://localhost:3000 |
| API Base URL | http://localhost:3000/api |

## 9. Tài khoản kiểm thử

**Admin:**

- Email: `admin@saleschatbot.com`
- Mật khẩu: Sử dụng mật khẩu Admin đã cấu hình trong môi trường kiểm thử.

**Customer:**

- Có thể đăng ký tài khoản mới thông qua Register API.
- Sử dụng tài khoản đã đăng ký để kiểm thử Login API.

Không đưa mật khẩu thực tế, JWT Secret hoặc thông tin kết nối Database vào GitHub.

## 10. GitHub Repository

Source code dự án được quản lý tại:

https://github.com/22520221/SalesChatbotProject

---

**SalesChatbotProject – Website bán hàng tích hợp Chatbot tư vấn và hỗ trợ khách hàng.**