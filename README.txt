TeachMe – Setup tối thiểu để chạy project
⚠️ BẮT BUỘC PHẢI CÀI

Trên máy mới bạn phải cài Node.js (LTS) trước.

Kiểm tra:

node -v
npm -v

Nếu chưa có → tải tại: https://nodejs.org
 (chọn bản LTS)

1️⃣ Copy project
Copy toàn bộ folder teachme sang máy mới.
Có thể xóa node_modules/ và .next/ trước khi copy để nhẹ hơn (sẽ cài lại).

2️⃣ Cài dependencies
Trong thư mục teachme:

npm install

3️⃣ Cài & chuẩn bị PostgreSQL
Bạn cần:
PostgreSQL đã cài
Tạo sẵn database (ví dụ: teachme)

4️⃣ Cấu hình .env (OPTIONAL nhưng nên có)
Nếu đã copy .env từ máy cũ → chỉ cần sửa lại DATABASE_URL.

Nếu chưa có .env:
Tạo file:

Mac/Linux
cp .env.example .env

Windows PowerShell
Copy-Item .env.example .env
Sau đó chỉnh:
DATABASE_URL="postgresql://user:password@localhost:5432/teachme?schema=public"
JWT_SECRET="random-secret-key"
DATABASE_URL → bắt buộc đúng cấu hình PostgreSQL
JWT_SECRET → optional nhưng nên có (đổi khi production)

5️⃣ Setup database

Chạy trong thư mục project:

npm run db:generate
npm run db:push
npm run db:seed

6️⃣ Chạy project

npm run dev

Mở:
http://localhost:3000