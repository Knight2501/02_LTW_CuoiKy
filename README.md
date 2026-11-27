# Bếp Nhà – Sổ tay công thức nấu ăn (BTL cuối kỳ LTW – Đề 3)

Ứng dụng full-stack: **React (Vite) + React Router + Redux Toolkit + Context + Tailwind** / **Express + MongoDB (Mongoose) + JWT**.
Giao diện lấy cảm hứng từ Cookpad VN (tông cam, ô tìm kiếm lớn, lưới thẻ món ăn).

> Đổi tên repo theo yêu cầu: `<MãNhóm>_LTW_CuoiKy`, giữ 2 thư mục `client` và `server`.

## Cài đặt & chạy

Yêu cầu: Node 18+, MongoDB chạy local (hoặc dùng MongoDB Atlas).

```bash
# 1. Server
cd server
npm install
cp .env.example .env        # sửa MONGODB_URI, JWT_SECRET
npm run seed                # nạp dữ liệu mẫu + tài khoản demo
npm run dev                 # http://localhost:5000

# 2. Client (terminal khác)
cd client
npm install
npm run dev                 # http://localhost:5173 (đã proxy /api, /uploads sang :5000)
```

## Tài khoản demo (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin | admin@demo.com | Admin@123 |
| Thành viên | user@demo.com | User@123 |
| Khách | không cần đăng nhập | |

## Cấu trúc

```
client/src
  api/client.js            fetch wrapper (gắn JWT, ApiError)
  context/                 AuthContext, ThemeContext (sáng/tối)
  store/                   Redux Toolkit: menuSlice (thực đơn tuần + danh sách đi chợ)
  hooks/                   useDebounce, useFetch, useLocalStorage
  layouts/                 MainLayout, AccountLayout, AdminLayout (dùng <Outlet />)
  components/              29 component tái sử dụng
  pages/                   Home, RecipeList, RecipeDetail, RecipeForm, Login, Register,
                           MyRecipes, Favorites, MealPlanner, admin/*, NotFound
server/src
  models/                  User, Category, Recipe, Review, MealPlan, SearchLog (6 collection)
  controllers/ routes/     tách theo tài nguyên
  middleware/              auth (JWT + authorize), upload (Multer), error tập trung
  seed.js                  dữ liệu mẫu
```

## Sơ đồ route (React)

| Route | Quyền |
|---|---|
| `/`, `/recipes`, `/recipes/:id`, `/login`, `/register` | Khách |
| `/recipes/new`, `/recipes/:id/edit` | Thành viên |
| `/my` (index), `/my/favorites`, `/my/meal-planner` (lồng trong AccountLayout) | Thành viên |
| `/admin`, `/admin/categories` | Admin |
| `*` | 404 |

## API

| Method | URL | Vai trò | Mã trả về |
|---|---|---|---|
| POST | /api/auth/register | Khách | 201, 400, 409 |
| POST | /api/auth/login | Khách | 200, 401 |
| GET | /api/auth/me | Đăng nhập | 200, 401 |
| GET | /api/recipes?q&category&maxTime&difficulty&ingredients&page | Khách | 200 |
| GET | /api/recipes/trending | Khách | 200 |
| GET | /api/recipes/top-rated | Khách | 200 |
| GET | /api/recipes/:id | Khách (món chưa duyệt: chủ/admin) | 200, 404 |
| GET | /api/recipes/mine | Thành viên | 200, 401 |
| GET | /api/recipes/favorites | Thành viên | 200, 401 |
| POST | /api/recipes | Thành viên | 201, 400, 401 |
| PUT / DELETE | /api/recipes/:id | Chủ món / Admin | 200 / 204, 403, 404 |
| POST | /api/recipes/:id/favorite | Thành viên | 200, 404 |
| PATCH | /api/recipes/:id/status | Admin | 200, 400, 403 |
| GET / POST | /api/recipes/:id/reviews | Khách / Thành viên | 200 / 201, 400, 409 |
| PATCH | /api/reviews/:id/hide | Admin | 200, 403 |
| GET | /api/categories | Khách | 200 |
| POST / PUT / DELETE | /api/categories(/:id) | Admin | 201 / 200 / 204, 409 |
| GET / PUT | /api/mealplans/me | Thành viên | 200, 400 |
| GET | /api/admin/recipes?status= , /api/admin/top-rated | Admin | 200, 403 |

## Đối chiếu yêu cầu của đề

- **Tìm theo nguyên liệu**: `recipe.controller.js › listRecipes` dùng `$in` + `$setIntersection/$size` (Aggregation) để xếp món khớp nhiều nhất lên đầu; ô tìm kiếm debounce bằng `useDebounce`.
- **Điểm sao TB / số lượt**: `review.controller.js › recalc` (Aggregation `$group`); unique index `{recipe,user}` chặn đánh giá lần 2 → 409.
- **Danh sách đi chợ**: selector `selectShoppingList` (reduce, cộng dồn cùng tên + cùng đơn vị); thực đơn tuần nằm trong Redux.
- **Quyền sở hữu**: `updateRecipe/deleteRecipe` kiểm tra tác giả ở API → 403.
- **Upload ảnh**: Multer, chỉ JPG/PNG/WEBP, ≤ 2MB (`middleware/upload.js`).
- **Nâng cao đã có sẵn**: chỉnh số khẩu phần tự tính lại nguyên liệu (trang chi tiết).
- **Chưa làm (gợi ý để nhóm bổ sung)**: chế độ nấu từng bước có hẹn giờ, in thực đơn ra PDF, TypeScript, deploy, test API; đổi `bcryptjs` sang `bcrypt` nếu giảng viên yêu cầu đúng tên thư viện.

## Gợi ý phân công (4 người, mỗi người 1 chức năng trọn vẹn UI → API)

1. Xác thực & phân quyền: Login/Register, AuthContext, JWT middleware, ProtectedRoute, seed.
2. Công thức: RecipeForm (thêm/sửa/xóa, upload), My recipes, quyền sở hữu.
3. Khám phá: danh sách, bộ lọc, tìm theo nguyên liệu, phân trang, trang chi tiết, yêu thích.
4. Tương tác & thực đơn: đánh giá/bình luận, thực đơn tuần + đi chợ (Redux), khu vực admin.
