# XÂY DỰNG HỆ THỐNG BÁN THIẾT BỊ CÔNG NGHỆ VÀ CHATBOT AI HỖ TRỢ TƯ VẤN KHÁCH HÀNG

- **Giảng viên hướng dẫn:** ThS. Phạm Minh Đương
- **Sinh viên thực hiện:** Huỳnh Chí Đạt - 110123086 - DA23TTB

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Backend | Node.js, Express, JWT, ... |
| Frontend | React, Tailwind CSS, shadcn/ui, Axios, ... |
| Database | MongoDB |
| Chatbot AI | Gemini API |

## Yêu cầu cài đặt

- [Node.js](https://nodejs.org/) (khuyến nghị bản LTS) kèm npm
- [Git](https://git-scm.com/)
- [MongoDB](https://www.mongodb.com/) cài trên máy hoặc dùng MongoDB Atlas

## Hướng dẫn cài đặt

### 1. Clone dự án

```bash
git clone <https://github.com/dathuynh0/cn-da23ttb-huynhchidat-etech>
cd <cn>
```

### 2. Chạy Backend (cổng 8080)

```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend`:

```env
PORT=8080
CONNECTION_STRING=mongodbconnection
ACCESS_TOKEN_SECRET=mysetrec
CLOUDINARY_NAME=cloudinaryname
CLOUDINARY_API_KEY=apikey
CLOUDINARY_API_SECRET=mysecret
# VNPAY
VNP_TMN_CODE=myvnpaycode
VNP_HASH_SECRET=mysecret
VNP_RETURN_URL=vnpay return endponit
FRONTEND_URL=http://localhost:5173
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=apkeycuaban
CHAT_MODEL=gemini-3.5-flash-lite
BANK_ID=nganhangcuaban
BANK_ACCOUNT=stk
BANK_NAME=bankname
SEPAY_API_KEY=mysecret
DEPOSIT_AMOUNT=2000
```

Khởi động server:

```bash
npm run dev
```

Backend chạy tại: http://localhost:8080

### 3. Chạy Frontend (cổng 5173)

Mở một terminal mới tại thư mục gốc của dự án:

```bash
cd frontend
npm install
npm run dev
```

Frontend chạy tại: http://localhost:5173

## Lưu ý

- Cần chạy đồng thời cả Backend và Frontend.
- Không đưa file `.env` lên Git.
