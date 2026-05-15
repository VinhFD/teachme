# 📘 PLANNING.md – MVP BƯỚC 1 (UI SaaS Card-Based)

> **IMPORTANT**: File này đã được chỉnh sửa để Cursor tạo frontend **giống thiết kế SaaS card-based (như ảnh bạn chọn)**: nền trắng, card bo tròn, table rõ ràng, dashboard + admin chuẩn.

---

## 1. Mục tiêu dự án

Xây dựng MVP cho nền tảng (chạy **local dev**) với giao diện **hiện đại – dễ demo – giống SaaS**:

* **Landing page**: hero + nhiều box quảng cáo (card/grid)
* **Admin**: trung gian liên hệ giảng viên & học sinh
* **Giảng viên**:

  * Đăng nhập
  * Tạo / sửa profile và khóa học **trực tiếp trên frontend**
  * Quản lý đăng ký học
* **Học sinh** (không cần tài khoản):

  * Xem landing / category / course
  * Đăng ký học bằng SĐT

❌ Không bao gồm: thanh toán, LMS, chat.

---

## 2. Nguyên tắc cho Cursor (BẮT BUỘC)

* Làm đúng **thứ tự các PHASE**
* Mỗi task phải:

  * Code chạy được
  * UI đúng layout SaaS (card / table)
  * API rõ ràng
* **KHÔNG tạo file lớn** (>200 dòng)
* UI tạo trước bằng mock data → sau đó nối API

---

## 3. Tech Stack

### Backend

* Next.js (App Router) + Node.js
* REST API Routes
* Prisma ORM

### Database

* PostgreSQL

### Frontend

* Next.js + Tailwind CSS
* **shadcn/ui (Card, Table, Button, Input, Dialog)**
* Icons: lucide-react

### Auth

* Email + Password
* JWT (httpOnly cookie)

---

## 4. UI / UX SPEC (THEO THIẾT KẾ ĐÃ CHỐT)

### 4.1 Design style

* SaaS hiện đại, nền trắng
* Card bo tròn, border nhẹ, shadow nhỏ
* Màu chủ đạo: **Blue**
* Dashboard + Admin: Sidebar trái + Topbar

### 4.2 Layout bắt buộc

#### Public

* Header cố định (Logo | Menu | CTA | Login)
* Hero banner lớn
* Các section dạng **Card Grid (3 cột desktop)**

#### Dashboard / Admin

* Sidebar trái (Profile / Courses / Registrations / Admin)
* Main content: cards + tables

---

## 5. Database Schema (CHỐT – KHÔNG TRÙNG)

### users

```
id (uuid, pk)
email (unique)
password_hash
role ("teacher" | "admin")
is_active (boolean)
created_at
```

### teacher_profiles

```
id (uuid, pk)
user_id (fk -> users.id, unique)
name
nationality
languages (json)
skills (json)
bio
avatar_url
intro_video_url
teaching_locations (json)
available_teaching_slots (json)
created_at
updated_at
```

### categories

```
id (uuid, pk)
name
slug (unique)
icon
description
is_active
created_at
```

### courses

```
id (uuid, pk)
teacher_id (fk)
category_id (fk)
title
language
cover_image_url
course_overview
learning_outcomes
teaching_method
expected_duration
is_published
created_at
updated_at
```

### registrations

```
id (uuid, pk)
course_id (fk)
student_name
phone (required)
student_location (required)
note
available_time_slots (json)
created_at
```

### content_blocks (Shared Content Module)

```
id (uuid, pk)
owner_type ("teacher" | "course" | "landing" | "platform_about")
owner_id (uuid)
block_type ("text" | "image" | "youtube" | "file")
content_text
content_url
file_name
order_index
is_visible
created_at
updated_at
```

---

## 6. PHASE 1 – Project & UI Setup

### Task 1.1

* Init Next.js (TS, App Router)
* Tailwind CSS
* ESLint

### Task 1.2

* Setup shadcn/ui
* Base components:

  * Card
  * Table
  * Button
  * Input

### Task 1.3

* Prisma init
* Migrate DB
* Seed: admin + categories

---

## 7. PHASE 2 – Authentication

### Task 2.1 API

* POST /api/auth/register
* POST /api/auth/login
* POST /api/auth/logout

### Task 2.2 UI

* /login (centered card)
* /register (centered card)

---

## 8. PHASE 3 – Shared Content Module (CORE UI)

### Task 3.1

* ContentBlocksViewer (public)
* ContentBlocksEditor (dashboard)
* Block types: text / image / youtube / file
* Reorder bằng nút Up / Down

---

## 9. PHASE 4 – Teacher Dashboard

### Pages

* /dashboard (stats cards)
* /dashboard/profile
* /dashboard/courses
* /dashboard/courses/new
* /dashboard/registrations

### UI yêu cầu

* Profile & Course dùng **Card Form**
* List dùng **Table**

---

## 10. PHASE 5 – Public Pages

### Pages

* /
* /categories
* /category/[slug]
* /course/[id]
* /teacher/[id]

### UI

* Hero + Card Grid
* Course detail: 2 cột (info | register form)

---

## 11. PHASE 6 – Registration (NO LOGIN)

### Task

* Form đăng ký (Card)
* Validate SĐT + slot
* Success message

---

## 12. PHASE 7 – Admin Panel

### Pages

* /admin/teachers
* /admin/courses
* /admin/registrations

### UI

* Table + actions

---

## 13. Definition of Done

* UI giống SaaS card-based
* GV tạo profile & course
* Public xem & đăng ký
* Admin xem được đăng ký
* Deploy demo được

---

## 14. Sau MVP

* Payment
* Calendar
* LMS
* Rating
