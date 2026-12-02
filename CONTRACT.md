# CONTRACT.md — Đề 3: Sổ tay công thức nấu ăn (v1.0)

> **Đây là nguồn sự thật duy nhất (single source of truth).** Cả 4 thành viên và mọi AI đều làm theo file này.
> Đặt file ở **gốc repo** (`<MãNhóm>_LTW_CuoiKy/CONTRACT.md`). Không ai tự ý sửa. Muốn đổi → dùng mục 12 (Change Request).

---

## 0. CÁCH DÙNG (cho người) VÀ QUY TẮC (cho AI)

### 0.1 Prompt mỗi người chỉ cần gõ (kèm file CONTRACT.md)

```
Tôi là vai trò A.   (hoặc B / C / D)
Hãy làm theo CONTRACT.md. Bắt đầu từ Step đầu tiên của vai trò tôi.
```

Sau đó gõ tiếp: `Làm Step 2`, `Làm Step 3`... (các Step ở mục 9). Khi AI làm xong, gõ: `Chạy checklist DoD của tôi`.

### 0.2 Quy tắc bắt buộc cho AI (đọc kỹ)

1. Khi người dùng nói "Tôi là vai trò X": xác nhận vai trò, liệt kê ngắn gọn các file mình **sở hữu** (mục 4), rồi làm Step 1 của vai trò đó.
2. **Chỉ tạo/sửa file thuộc sở hữu của vai trò X** (mục 4). Tuyệt đối không sửa file của vai trò khác.
3. **Không đổi** tên field, tên collection, URL, method, mã trạng thái, tên file, tên export, props, key localStorage, tên hàm trong mục 5–8. Giữ **đúng từng ký tự**.
4. **Không thêm field, endpoint, component, dependency, thư viện** ngoài hợp đồng. Không "làm thêm cho đẹp".
5. Thiếu thông tin / thấy hợp đồng mâu thuẫn → **không tự đoán**. Xuất khối `CHANGE REQUEST` (mục 12) rồi dừng phần đó.
6. Khi cần dùng thứ của vai trò khác: chỉ `import` theo đúng đường dẫn + chữ ký trong hợp đồng (file có thể mới là stub, vẫn phải import đúng).
7. Mỗi file xuất ra: ghi **đường dẫn đầy đủ** ở dòng đầu, nội dung **đầy đủ** (không dùng `...` hay "giữ nguyên phần còn lại").
8. Quy chuẩn code (đề bài chấm): ES6, **không `var`**, arrow function, destructuring props, spread/rest, template string, `async/await`, **không sửa trực tiếp state** (không push/splice/gán field trên state React; Redux Toolkit/immer thì được trong reducer).
9. Text giao diện bằng **tiếng Việt**; tên biến/hàm/file bằng **tiếng Anh**; comment ngắn bằng tiếng Việt.
10. Cuối mỗi Step: liệt kê file đã tạo + tick checklist DoD của Step đó.

---

## 1. TỔNG QUAN VÀ BẢNG CHIA VIỆC

**Đề tài:** Sổ tay công thức nấu ăn. **Vai trò người dùng:** Khách (chưa đăng nhập), Thành viên (`member`), Admin (`admin`).

### 1.1 Bảng chia việc

| Vai trò | Trọng tâm | Backend (Node/Express + Mongoose) | Frontend (React) | Collection sở hữu | % |
|---|---|---|---|---|---|
| **A** | Nền móng + Xác thực + Danh mục + Giao diện chung | config, db, middleware (auth/role/error/validate/upload), utils; `auth`, `users`, `categories` | Vite/Tailwind, `http.js`, AuthContext, ThemeContext, Layout, Header/Footer, ProtectedRoute, bộ component `common/`, Login/Register/Profile/404, Admin Categories | `users`, `categories` | 25 |
| **B** | Công thức (CRUD) + Upload ảnh + Duyệt bài | `recipes`, `uploads`, `admin/recipes`; kiểm tra quyền sở hữu | Danh sách + bộ lọc + phân trang, Chi tiết, Form tạo/sửa (nguyên liệu/bước động), Công thức của tôi, Admin duyệt bài | `recipes` | 25 |
| **C** | Tìm theo nguyên liệu + Đánh giá + Yêu thích + Kiểm duyệt bình luận + Thống kê | `search`, `reviews`, `favorites`, `admin/reviews`, `admin/stats` (Aggregation) | SearchBar debounce, tìm theo nguyên liệu, ReviewSection, FavoritesContext/Button, Trang yêu thích, Admin bình luận, Admin dashboard | `reviews`, `favorites` | 25 |
| **D** | Thực đơn tuần + Danh sách đi chợ + Redux + Trang chủ + Tích hợp/QA | `meal-plans`, seed runner | Redux Toolkit store, MealPlanLayout/Planner/ShoppingList, HomePage; README, smoke test, deploy | `mealplans` | 25 |

### 1.2 Ngôn ngữ / công nghệ theo từng phần

| Phần | Ngôn ngữ | Công nghệ |
|---|---|---|
| Frontend | **JavaScript ES6 (JSX)** | React 18, Vite 5, React Router 6, Tailwind CSS 3.4, Axios |
| State | JavaScript | Context API (Auth, Theme, Favorites) + Redux Toolkit (thực đơn tuần) |
| Backend | **JavaScript ES6 (Node 20, ES Modules)** | Express 4, Zod (validate), JWT, bcryptjs, Multer |
| CSDL | JavaScript (schema + pipeline) | MongoDB + Mongoose 8, Aggregation Pipeline |
| Cấu hình | `.env`, JSON | dotenv |
| Tài liệu | Markdown, PDF | README.md, báo cáo PDF |

> Cả nhóm dùng JavaScript (đề bắt buộc). TypeScript là điểm cộng nhưng **không dùng** để tránh lệch chuẩn giữa 4 AI.

---

## 2. QUY ƯỚC CHUNG

### 2.1 Phiên bản và dependency (A cài sẵn, người khác **không** thêm)

- **server/package.json** (`"type": "module"`): `express@4`, `mongoose@8`, `jsonwebtoken`, `bcryptjs`, `zod`, `multer`, `cors`, `dotenv`, `morgan`; dev: `nodemon`.
- **client/package.json** (`"type": "module"`): `react@18`, `react-dom@18`, `react-router-dom@6`, `@reduxjs/toolkit`, `react-redux`, `axios`; dev: `vite@5`, `@vitejs/plugin-react`, `tailwindcss@3.4`, `postcss`, `autoprefixer`.
- Scripts server: `dev` (nodemon src/server.js), `start`, `seed` (`node src/seeds/index.js`). Scripts client: `dev`, `build`, `preview`.

### 2.2 Biến môi trường

`server/.env.example`
```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/recipe_book
JWT_SECRET=change_me_please
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173
```
`client/.env.example`
```
VITE_API_URL=http://localhost:5000/api
```
`.env` thật nằm trong `.gitignore`.

### 2.3 Đặt tên

- File React component/page: `PascalCase.jsx`. Hook: `useXxx.js`. API client: `xxx.api.js`. Route server: `xxx.routes.js`. Controller: `xxx.controller.js`. Validator: `xxx.validator.js`.
- JSON và DB dùng `camelCase`. ID là chuỗi ObjectId (`_id`). Ngày là chuỗi ISO 8601.
- **Export:** component/page/hook → `export default`. API client, util, middleware, validator, controller → **named export**.
- Key localStorage: `rb_token` (JWT), `rb_theme` (`light|dark`). Không dùng key nào khác ngoài hợp đồng (trừ khi nằm trong mục 7).

### 2.4 Quy ước API

- Tất cả endpoint có tiền tố `/api`. Ảnh tĩnh phục vụ ở `/uploads/<tên-file>`.
- **Thành công:** `{ "data": <object|array>, "meta"?: { "page", "limit", "total", "totalPages" } }`.
- **Lỗi:** `{ "error": { "code": "<CODE>", "message": "<tiếng Việt>", "details"?: [ { "field": "title", "message": "..." } ] } }`.
- Bảng mã lỗi:

| HTTP | `code` | Khi nào |
|---|---|---|
| 400 | `VALIDATION_ERROR` | dữ liệu sai (kèm `details`) |
| 401 | `UNAUTHORIZED` | thiếu/hết hạn/sai token, sai email/mật khẩu |
| 403 | `FORBIDDEN` | không đủ quyền / không phải chủ sở hữu |
| 404 | `NOT_FOUND` | không có tài nguyên / id sai định dạng |
| 409 | `CONFLICT` | trùng dữ liệu (email, đánh giá lần 2, xóa danh mục đang dùng) |
| 500 | `INTERNAL` | lỗi không lường trước |

- Phân trang: query `page` (mặc định 1), `limit` (mặc định 12, tối đa 50). Mọi danh sách có phân trang đều trả `meta`.
- Xác thực: header `Authorization: Bearer <JWT>`. Payload JWT: `{ sub: "<userId>", role: "member|admin" }` (không chứa email/mật khẩu). Hết hạn theo `JWT_EXPIRES_IN`.
- `req.user = { id: "<userId>", role }` do middleware `requireAuth`/`optionalAuth` gắn vào.

### 2.5 Ký hiệu quyền trong bảng API

`Public` = khách; `Auth` = đã đăng nhập (member hoặc admin); `Member` = vai trò `member` hoặc `admin`; `Admin` = chỉ `admin`; `Owner` = chủ sở hữu tài nguyên.

---

## 3. CHỐNG XUNG ĐỘT KHI GỘP CODE

| # | Cơ chế | Cách làm |
|---|---|---|
| 1 | **Mỗi file đúng 1 chủ** | Mục 4 liệt kê chủ từng file. Chỉ chủ mới sửa. |
| 2 | **Route server tự nạp** | `app.js` tự `import` mọi `src/routes/*.routes.js` → không ai phải sửa `app.js`. |
| 3 | **Route client tách theo người** | `routes/a|b|c|d.routes.jsx`, `router.jsx` chỉ ghép → không ai sửa file người khác. |
| 4 | **Schema đóng băng** | Mục 5 là code model **copy nguyên văn**. A commit 6 model ở Phase 0. Sau đó chỉ chủ sở hữu sửa, và phải qua Change Request. |
| 5 | **Khung (stub) có sẵn** | Phase 0, A tạo **mọi file** trong mục 4 với nội dung stub đúng tên export/props → B, C, D `import` chéo không bị lỗi. |
| 6 | **Dependency đóng băng** | Chỉ A sửa `package.json`. |
| 7 | **Dữ liệu mẫu có thứ tự** | Seed theo thứ tự cố định (mục 8) với tài khoản và tên nguyên liệu chuẩn. |
| 8 | **Smoke test tích hợp** | D chạy checklist mục 11.3 trước khi gộp vào `main`. |

**Chỉ gộp bằng cách ghép file**: vì không ai chạm file người khác nên `git merge` không phát sinh xung đột (ngoại lệ duy nhất: `package.json` — chỉ A sửa).

---

## 4. CẤU TRÚC THƯ MỤC VÀ CHỦ SỞ HỮU

Chú thích: **[A] [B] [C] [D]** là chủ sở hữu. `(stub)` = Phase 0 A tạo rỗng đúng chữ ký, sau đó chủ thật ghi đè.

### 4.1 Server (`server/`)

```
server/
├─ package.json, .env.example, uploads/.gitkeep ......................... [A]
└─ src/
   ├─ server.js, app.js ................................................. [A]
   ├─ config/env.js, config/db.js ....................................... [A]
   ├─ middleware/auth.js (requireAuth, optionalAuth, requireRole) ........ [A]
   ├─ middleware/error.js (notFound, errorHandler) ....................... [A]
   ├─ middleware/validate.js (validate(schema, 'body'|'query'|'params')) . [A]
   ├─ middleware/upload.js (uploadImage) ................................. [A]
   ├─ utils/HttpError.js, asyncHandler.js, pagination.js, normalize.js ... [A]
   ├─ models/User.js, Category.js ........................................ [A]
   ├─ models/Recipe.js ................................................... [B]
   ├─ models/Review.js, Favorite.js ...................................... [C]
   ├─ models/MealPlan.js ................................................. [D]
   ├─ validators/auth.validator.js, category.validator.js ................ [A]
   ├─ validators/recipe.validator.js ..................................... [B]
   ├─ validators/search.validator.js, review.validator.js ................ [C]
   ├─ validators/mealPlan.validator.js ................................... [D]
   ├─ controllers/auth|users|categories .controller.js ................... [A]
   ├─ controllers/recipes|uploads|adminRecipes .controller.js ............ [B]
   ├─ controllers/search|reviews|favorites|adminReviews|adminStats .controller.js [C]
   ├─ controllers/mealPlans.controller.js ................................ [D]
   ├─ routes/auth|users|categories .routes.js ............................ [A]
   ├─ routes/recipes|uploads|adminRecipes .routes.js ..................... [B]
   ├─ routes/search|reviews|favorites|adminReviews|adminStats .routes.js . [C]
   ├─ routes/mealPlans.routes.js ......................................... [D]
   └─ seeds/
      ├─ index.js (runner) ............................................... [D]
      ├─ users.seed.js, categories.seed.js ............................... [A]
      ├─ recipes.seed.js ................................................. [B]
      ├─ reviews.seed.js, favorites.seed.js .............................. [C]
      └─ mealPlans.seed.js ............................................... [D]
```

### 4.2 Client (`client/`)

```
client/
├─ package.json, vite.config.js, tailwind.config.js, postcss.config.js, index.html, .env.example [A]
├─ public/placeholder-recipe.svg ......................................... [A]
└─ src/
   ├─ main.jsx, router.jsx, index.css .................................... [A]
   ├─ routes/a.routes.jsx ................................................ [A]
   ├─ routes/b.routes.jsx ................................................ [B]
   ├─ routes/c.routes.jsx ................................................ [C]
   ├─ routes/d.routes.jsx ................................................ [D]
   ├─ api/http.js, auth.api.js, users.api.js, categories.api.js .......... [A]
   ├─ api/recipes.api.js, uploads.api.js ................................. [B]
   ├─ api/search.api.js, reviews.api.js, favorites.api.js, stats.api.js .. [C]
   ├─ api/mealPlans.api.js ............................................... [D]
   ├─ context/AuthContext.jsx, ThemeContext.jsx .......................... [A]
   ├─ context/FavoritesContext.jsx ....................................... [C]
   ├─ store/index.js, store/mealPlanSlice.js ............................. [D]
   ├─ hooks/useFetch.js, useLocalStorage.js .............................. [A]
   ├─ hooks/useDebounce.js ............................................... [C]
   ├─ utils/format.js .................................................... [A]
   ├─ utils/shoppingList.js .............................................. [D]
   ├─ components/common/  Button, FormField, Spinner, Pagination, ConfirmDialog, Alert, StarRating, EmptyState .jsx [A]
   ├─ components/layout/  Layout, AdminLayout, Header, Footer, ThemeToggle, ProtectedRoute .jsx [A]
   ├─ components/recipes/ RecipeCard, RecipeGrid, RecipeFilters, RecipeForm, IngredientEditor, StepEditor, ImageUploader, RecipeStatusBadge .jsx [B]
   ├─ components/search/  SearchBar, IngredientTagInput .jsx .............. [C]
   ├─ components/reviews/ ReviewSection, ReviewForm, ReviewList, ReviewItem .jsx [C]
   ├─ components/favorites/ FavoriteButton.jsx ............................ [C]
   ├─ components/mealplan/ MealPlanLayout, WeekGrid, MealSlot, RecipePickerModal, ShoppingList .jsx [D]
   └─ pages/
      ├─ auth/LoginPage, RegisterPage, ProfilePage, NotFoundPage .jsx ..... [A]
      ├─ admin/AdminCategoriesPage.jsx .................................... [A]
      ├─ recipes/RecipeListPage, RecipeDetailPage, RecipeCreatePage, RecipeEditPage, MyRecipesPage .jsx [B]
      ├─ admin/AdminRecipesPage.jsx ....................................... [B]
      ├─ search/SearchByIngredientPage.jsx ................................ [C]
      ├─ favorites/FavoritesPage.jsx ...................................... [C]
      ├─ admin/AdminReviewsPage.jsx, AdminDashboardPage.jsx ............... [C]
      ├─ mealplan/MealPlanPage.jsx, ShoppingListPage.jsx .................. [D]
      └─ home/HomePage.jsx ................................................ [D]
```

Tổng số component tái sử dụng (không tính page): 8 + 6 + 8 + 2 + 4 + 1 + 5 = **34** (đề yêu cầu ≥ 15).

---

## 5. THIẾT KẾ CSDL (code model — copy nguyên văn)

Cơ sở dữ liệu: `recipe_book`. **6 collection** liên kết bằng tham chiếu `_id`:

```
users 1──n recipes (authorId)        categories 1──n recipes (categoryId)
recipes 1──n reviews (recipeId)      users 1──n reviews (userId)
users 1──n favorites (userId)        recipes 1──n favorites (recipeId)
users 1──n mealplans (userId)        mealplans.items[].recipeId → recipes
```
Nguyên liệu và bước nấu là **document lồng** trong `recipes` (luôn đọc cùng công thức, không dùng riêng). Đánh giá/yêu thích là collection riêng (số lượng lớn, cần truy vấn độc lập và ràng buộc unique).

### 5.1 `server/src/models/User.js` [A]
```js
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['member', 'admin'], default: 'member' },
  },
  { timestamps: true }
);

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('User', userSchema);
```

### 5.2 `server/src/models/Category.js` [A]
```js
import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true, maxlength: 60 },
    description: { type: String, default: '', trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

export default mongoose.model('Category', categorySchema);
```

### 5.3 `server/src/models/Recipe.js` [B]
```js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const ingredientSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, lowercase: true, maxlength: 60 },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: '', trim: true, maxlength: 20 },
  },
  { _id: false }
);

const stepSchema = new Schema(
  {
    content: { type: String, required: true, trim: true, maxlength: 1000 },
    imageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const recipeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    authorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    cookTimeMinutes: { type: Number, required: true, min: 1, max: 1440 },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    servings: { type: Number, default: 2, min: 1, max: 50 },
    coverImageUrl: { type: String, default: '' },
    ingredients: { type: [ingredientSchema], default: [] },
    steps: { type: [stepSchema], default: [] },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectReason: { type: String, default: '' },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

recipeSchema.index({ status: 1, createdAt: -1 });
recipeSchema.index({ 'ingredients.name': 1 });
recipeSchema.index({ authorId: 1 });
recipeSchema.index({ categoryId: 1 });

export default mongoose.model('Recipe', recipeSchema);
```

### 5.4 `server/src/models/Review.js` [C]
```js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const reviewSchema = new Schema(
  {
    recipeId: { type: Schema.Types.ObjectId, ref: 'Recipe', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '', trim: true, maxlength: 1000 },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reviewSchema.index({ recipeId: 1, userId: 1 }, { unique: true }); // mỗi người 1 lần/món

export default mongoose.model('Review', reviewSchema);
```

### 5.5 `server/src/models/Favorite.js` [C]
```js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const favoriteSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipeId: { type: Schema.Types.ObjectId, ref: 'Recipe', required: true },
  },
  { timestamps: true }
);

favoriteSchema.index({ userId: 1, recipeId: 1 }, { unique: true });

export default mongoose.model('Favorite', favoriteSchema);
```

### 5.6 `server/src/models/MealPlan.js` [D]
```js
import mongoose from 'mongoose';

const { Schema } = mongoose;

const itemSchema = new Schema(
  {
    day: { type: Number, required: true, min: 0, max: 6 }, // 0 = Thứ Hai ... 6 = Chủ Nhật
    meal: { type: String, enum: ['breakfast', 'lunch', 'dinner'], required: true },
    recipeId: { type: Schema.Types.ObjectId, ref: 'Recipe', required: true },
    servings: { type: Number, default: 1, min: 1, max: 50 },
  },
  { _id: false }
);

const mealPlanSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    weekStart: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // ngày Thứ Hai, "YYYY-MM-DD"
    items: { type: [itemSchema], default: [] },
  },
  { timestamps: true }
);

mealPlanSchema.index({ userId: 1, weekStart: 1 }, { unique: true });

export default mongoose.model('MealPlan', mealPlanSchema);
```

### 5.7 Hình dạng dữ liệu trả về (JSON) — cố định

**User:** `{ _id, name, email, role, createdAt, updatedAt }`

**Category:** `{ _id, name, description, createdAt, updatedAt }`

**RecipeSummary** (dùng ở mọi danh sách: B, C, và Trang chủ D):
```json
{
  "_id": "...", "title": "...", "coverImageUrl": "/uploads/x.jpg",
  "categoryId": "...", "category": { "_id": "...", "name": "Món chính" },
  "authorId": "...",   "author":   { "_id": "...", "name": "An" },
  "cookTimeMinutes": 30, "difficulty": "easy", "servings": 2,
  "ratingAvg": 4.5, "ratingCount": 12, "status": "approved", "createdAt": "..."
}
```
**RecipeDetail** = RecipeSummary + `description`, `ingredients: [{name, quantity, unit}]`, `steps: [{content, imageUrl}]`, `rejectReason`, `updatedAt`.

**Review:** `{ _id, recipeId, userId, user: { _id, name }, rating, comment, isHidden, createdAt }`

**MealPlan:**
```json
{
  "weekStart": "2026-11-23",
  "items": [
    { "day": 0, "meal": "lunch", "recipeId": "...", "servings": 2,
      "recipe": { "_id": "...", "title": "...", "coverImageUrl": "...", "servings": 2,
                  "ingredients": [ { "name": "trứng gà", "quantity": 2, "unit": "quả" } ] } }
  ]
}
```

---

## 6. DANH SÁCH API

### 6.1 Vai trò A — Auth, Users, Categories

| Method | URL | Quyền | Body / Query | Thành công | Lỗi |
|---|---|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ name, email, password }` | 201 `{data:{user, token}}` | 400, 409 (email trùng) |
| POST | `/api/auth/login` | Public | `{ email, password }` | 200 `{data:{user, token}}` | 400, 401 |
| GET | `/api/auth/me` | Auth | — | 200 `{data:{user}}` | 401 |
| PUT | `/api/users/me` | Auth | `{ name }` | 200 `{data:{user}}` | 400, 401 |
| GET | `/api/categories` | Public | — | 200 `{data:[Category]}` sắp theo `name` | — |
| POST | `/api/categories` | Admin | `{ name, description? }` | 201 `{data:Category}` | 400, 401, 403, 409 |
| PUT | `/api/categories/:id` | Admin | `{ name, description? }` | 200 `{data:Category}` | 400, 401, 403, 404, 409 |
| DELETE | `/api/categories/:id` | Admin | — | 200 `{data:{_id}}` | 401, 403, 404, 409 (đang có công thức dùng) |

### 6.2 Vai trò B — Recipes, Uploads, Duyệt bài

> Trong `recipes.routes.js` phải khai báo `/recipes/mine` **trước** `/recipes/:id`.

| Method | URL | Quyền | Body / Query | Thành công | Lỗi |
|---|---|---|---|---|---|
| GET | `/api/recipes` | Public | `q` (`$regex` theo title, không phân biệt hoa thường), `categoryId`, `difficulty` (phân tách dấu phẩy → `$in`), `maxTime` (`$lte` cookTimeMinutes), `minRating` (`$gte` ratingAvg), `sort` = `newest`(mặc định)\|`rating`\|`time`, `page`, `limit`. **Chỉ trả `status=approved`.** | 200 `{data:[RecipeSummary], meta}` | 400 |
| GET | `/api/recipes/mine` | Auth | `page`, `limit`, `status?` | 200 `{data:[RecipeSummary], meta}` (mọi status của chính mình) | 401 |
| GET | `/api/recipes/:id` | Public* | — | 200 `{data:RecipeDetail}` | 404 |
| POST | `/api/recipes` | Member | body theo 7.5 mục validator | 201 `{data:RecipeDetail}` (`status=pending`) | 400, 401 |
| PUT | `/api/recipes/:id` | **Owner** | như POST | 200 `{data:RecipeDetail}`; sửa xong `status` trở về `pending` | 400, 401, 403, 404 |
| DELETE | `/api/recipes/:id` | Owner hoặc Admin | — | 200 `{data:{_id}}`; xóa luôn `reviews` + `favorites` của công thức | 401, 403, 404 |
| POST | `/api/uploads` | Auth | `multipart/form-data`, field `image` (jpg/png/webp, ≤ 2 MB) | 201 `{data:{url:"/uploads/<file>"}}` | 400, 401 |
| GET | `/api/admin/recipes` | Admin | `status` (mặc định `pending`), `page`, `limit` | 200 `{data:[RecipeSummary], meta}` | 401, 403 |
| PATCH | `/api/admin/recipes/:id/status` | Admin | `{ status: "approved"\|"rejected", rejectReason? }` (`rejected` bắt buộc có lý do) | 200 `{data:RecipeDetail}` | 400, 401, 403, 404 |

\* `GET /api/recipes/:id`: công thức `approved` ai cũng xem được; `pending/rejected` chỉ **Owner hoặc Admin** xem được, người khác nhận 404.

### 6.3 Vai trò C — Search, Reviews, Favorites, Admin moderation/stats

| Method | URL | Quyền | Body / Query | Thành công | Lỗi |
|---|---|---|---|---|---|
| GET | `/api/search/recipes` | Public | `ingredients` (chuỗi cách nhau dấu phẩy, bắt buộc, ≥1), `q?`, `categoryId?`, `difficulty?`, `maxTime?`, `page`, `limit` | 200 `{data:[RecipeSummary + {matchCount, totalIngredients, matchedIngredients:[string]}], meta}` sắp theo `matchCount` giảm dần, rồi `ratingAvg` giảm dần | 400 |
| GET | `/api/recipes/:recipeId/reviews` | Public | `page`, `limit` (mặc định 10) | 200 `{data:[Review], meta}` — **chỉ `isHidden=false`**, mới nhất trước | 404 |
| POST | `/api/recipes/:recipeId/reviews` | Member | `{ rating (1–5), comment? }` | 201 `{data:Review}`; cập nhật `ratingAvg`, `ratingCount` | 400, 401, 404, **409** (đã đánh giá) |
| DELETE | `/api/reviews/:id` | Owner hoặc Admin | — | 200 `{data:{_id}}`; cập nhật lại thống kê | 401, 403, 404 |
| GET | `/api/favorites` | Auth | `page`, `limit` | 200 `{data:[RecipeSummary], meta}` (chỉ món `approved`) | 401 |
| GET | `/api/favorites/ids` | Auth | — | 200 `{data:["<recipeId>", ...]}` | 401 |
| POST | `/api/favorites/:recipeId` | Auth | — | 201 `{data:{recipeId}}` (đã có → 200, idempotent) | 401, 404 |
| DELETE | `/api/favorites/:recipeId` | Auth | — | 200 `{data:{recipeId}}` (không có cũng 200) | 401 |
| GET | `/api/admin/reviews` | Admin | `hidden` (`true`\|`false`\|bỏ trống = tất cả), `page`, `limit` | 200 `{data:[Review + {recipe:{_id,title}}], meta}` | 401, 403 |
| PATCH | `/api/admin/reviews/:id/hidden` | Admin | `{ isHidden: boolean }` | 200 `{data:Review}`; cập nhật lại thống kê | 400, 401, 403, 404 |
| GET | `/api/admin/stats/top-rated` | Admin | `limit` (mặc định 10, tối đa 50) | 200 `{data:[{_id,title,coverImageUrl,ratingAvg,ratingCount}]}` (Aggregation, `ratingCount ≥ 1`, sắp `ratingAvg` ↓ rồi `ratingCount` ↓) | 401, 403 |

**Quy tắc thống kê đánh giá (C):** `ratingAvg` = trung bình `rating` của review **`isHidden=false`**, làm tròn 1 chữ số thập phân; `ratingCount` = số review không bị ẩn. Tính lại bằng Aggregation `$group` sau mỗi lần thêm / xóa / ẩn / hiện. C **chỉ được ghi** 2 field này của `Recipe`.

### 6.4 Vai trò D — Meal plans

| Method | URL | Quyền | Body / Query | Thành công | Lỗi |
|---|---|---|---|---|---|
| GET | `/api/meal-plans/:weekStart` | Auth | — | 200 `{data:MealPlan}` (chưa có → `items: []`, **không** 404). Item có công thức đã bị xóa thì bỏ qua. | 400 (weekStart sai), 401 |
| PUT | `/api/meal-plans/:weekStart` | Auth | `{ items: [{ day, meal, recipeId, servings }] }` (ghi đè toàn bộ tuần — upsert) | 200 `{data:MealPlan}` | 400, 401 |
| DELETE | `/api/meal-plans/:weekStart` | Auth | — | 200 `{data:{weekStart}}` | 400, 401 |

Điều kiện `PUT`: `weekStart` đúng `YYYY-MM-DD` và **là Thứ Hai**; tối đa 21 item; không trùng cặp `(day, meal)`; `recipeId` phải tồn tại và `approved`. Người dùng chỉ thao tác trên thực đơn của chính mình (`userId = req.user.id`).

### 6.5 Ma trận phân quyền (đưa vào báo cáo)

| Chức năng | Khách | Member | Admin |
|---|---|---|---|
| Xem/tìm/lọc công thức, tìm theo nguyên liệu, xem đánh giá | ✔ | ✔ | ✔ |
| Đăng công thức; sửa/xóa công thức của mình | ✘ | ✔ | ✔ (xóa được mọi bài) |
| Đánh giá + bình luận (1 lần/món); yêu thích | ✘ | ✔ | ✔ |
| Thực đơn tuần + danh sách đi chợ | ✘ | ✔ | ✔ |
| Duyệt/từ chối công thức | ✘ | ✘ | ✔ |
| Ẩn bình luận; xem món đánh giá cao nhất | ✘ | ✘ | ✔ |
| Quản lý danh mục món | ✘ | ✘ | ✔ |

---

## 7. HỢP ĐỒNG PHÍA SERVER (hạ tầng của A)

### 7.1 `server/src/app.js` [A] — tự nạp route
```js
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { env } from './config/env.js';
import { notFound, errorHandler } from './middleware/error.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(cors({ origin: env.CLIENT_ORIGIN }));
app.use(express.json());
app.use(morgan('dev'));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

const routesDir = path.join(__dirname, 'routes');
const files = fs.readdirSync(routesDir).filter((f) => f.endsWith('.routes.js')).sort();
for (const file of files) {
  const mod = await import(pathToFileURL(path.join(routesDir, file)).href);
  app.use('/api', mod.default); // mỗi file route tự khai báo đường dẫn đầy đủ sau /api
}

app.use(notFound);
app.use(errorHandler);
export default app;
```
Mỗi `*.routes.js` phải `export default router` (một `express.Router()`), và khai báo đường dẫn **đầy đủ sau `/api`** (ví dụ `router.get('/recipes', ...)`, `router.get('/admin/recipes', ...)`).

### 7.2 Chữ ký hạ tầng (không đổi)

```js
// config/env.js            export const env = { PORT, MONGODB_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_ORIGIN }
// utils/HttpError.js       export class HttpError extends Error { constructor(status, code, message, details?) }
// utils/asyncHandler.js    export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)
// utils/pagination.js      export const parsePagination = (query, { defaultLimit = 12, maxLimit = 50 } = {}) => ({ page, limit, skip })
//                          export const buildMeta = (page, limit, total) => ({ page, limit, total, totalPages })
// utils/normalize.js       export const normalizeName = (s) => s.trim().toLowerCase().replace(/\s+/g, ' ')
// middleware/auth.js       export const requireAuth, optionalAuth, requireRole  // requireRole('admin') → 403 nếu sai
// middleware/validate.js   export const validate = (zodSchema, source = 'body') => middleware  // lỗi → 400 VALIDATION_ERROR + details
// middleware/upload.js     export const uploadImage = multer(...).single('image') // jpg/png/webp, ≤ 2MB, lưu server/uploads, tên file ngẫu nhiên
// middleware/error.js      export const notFound, errorHandler   // định dạng lỗi theo 2.4; ObjectId sai → 404
```
Xử lý lỗi bất ngờ → 500 `INTERNAL`; lỗi duplicate key Mongo (11000) → 409 `CONFLICT`; không bao giờ trả stack trace ra client.

### 7.3 Xác thực và bảo mật (A)

- Mật khẩu băm `bcryptjs` (cost 10). `passwordHash` không bao giờ trả ra client. Mật khẩu tối thiểu 8 ký tự.
- Đăng ký luôn tạo `role = 'member'`. Admin chỉ có từ seed.
- Phân quyền kiểm ở **middleware server** (`requireRole`, kiểm Owner trong controller), không chỉ ẩn nút.
- `JWT_SECRET`, `MONGODB_URI` chỉ ở `.env`.

### 7.4 Quy tắc dùng chung model giữa các vai trò

- Mọi người `import` model bằng đường dẫn cố định `../models/<Tên>.js` (default export).
- Chỉ **chủ sở hữu** controller được ghi vào collection của mình. Ngoại lệ duy nhất: C ghi `ratingAvg`, `ratingCount` của `Recipe`; B xóa `Review` và `Favorite` theo `recipeId` khi xóa công thức.

### 7.5 Ràng buộc validator (zod) — cố định

| Đối tượng | Quy tắc |
|---|---|
| register | `name` 2–60; `email` hợp lệ; `password` 8–100 |
| login | `email`, `password` bắt buộc |
| category | `name` 1–60; `description` ≤ 300 |
| recipe (POST/PUT) | `title` 3–120; `description` ≤ 2000; `categoryId` ObjectId tồn tại; `cookTimeMinutes` nguyên 1–1440; `difficulty` ∈ easy/medium/hard; `servings` nguyên 1–50; `coverImageUrl` chuỗi (có thể rỗng); `ingredients` 1–50 phần tử `{name 1–60, quantity ≥ 0, unit ≤ 20}`; `steps` 1–50 phần tử `{content 1–1000, imageUrl?}`. Server chuẩn hóa `ingredients[].name` bằng `normalizeName`. |
| review | `rating` nguyên 1–5; `comment` ≤ 1000 |
| search | `ingredients` ≥ 1 tên sau khi tách dấu phẩy + `normalizeName` + bỏ rỗng + bỏ trùng; tối đa 20 |
| mealPlan | như 6.4 |

---

## 8. HỢP ĐỒNG PHÍA CLIENT

### 8.1 `main.jsx` và `router.jsx` [A]

Thứ tự provider (cố định): `Redux Provider (store của D)` → `ThemeProvider` → `AuthProvider` → `FavoritesProvider (C)` → `RouterProvider`.

```jsx
// client/src/router.jsx
import { createBrowserRouter } from 'react-router-dom';
import Layout from './components/layout/Layout.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import NotFoundPage from './pages/auth/NotFoundPage.jsx';
import * as a from './routes/a.routes.jsx';
import * as b from './routes/b.routes.jsx';
import * as c from './routes/c.routes.jsx';
import * as d from './routes/d.routes.jsx';

const publicRoutes = [...a.publicRoutes, ...b.publicRoutes, ...c.publicRoutes, ...d.publicRoutes];
const memberRoutes = [...a.memberRoutes, ...b.memberRoutes, ...c.memberRoutes, ...d.memberRoutes];
const adminRoutes = [...a.adminRoutes, ...b.adminRoutes, ...c.adminRoutes, ...d.adminRoutes];

export const router = createBrowserRouter([
  {
    element: <Layout />, // có <Outlet />
    children: [
      ...publicRoutes,
      { element: <ProtectedRoute />, children: memberRoutes },
      {
        path: 'admin',
        element: <ProtectedRoute roles={['admin']} />,
        children: [{ element: <AdminLayout />, children: adminRoutes }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
```
Mỗi file `routes/x.routes.jsx` **bắt buộc** export đúng 3 mảng: `publicRoutes`, `memberRoutes`, `adminRoutes` (rỗng cũng phải export `[]`). Mỗi phần tử có dạng `{ path, element }` (hoặc `{ index: true, element }`, hoặc có `children`). Đường dẫn admin khai báo **tương đối** (không có `/admin`).

### 8.2 Bảng route (cố định)

| Đường dẫn | Trang | Chủ | Nhóm |
|---|---|---|---|
| `/` | HomePage | D | public |
| `/login`, `/register` | LoginPage, RegisterPage | A | public |
| `/recipes` | RecipeListPage | B | public |
| `/recipes/:id` | RecipeDetailPage (`useParams`) | B | public |
| `/search` | SearchByIngredientPage | C | public |
| `/profile` | ProfilePage | A | member |
| `/recipes/new` | RecipeCreatePage | B | member |
| `/recipes/:id/edit` | RecipeEditPage | B | member |
| `/my-recipes` | MyRecipesPage | B | member |
| `/favorites` | FavoritesPage | C | member |
| `/meal-plan` (+ con `index` = MealPlanPage, `shopping-list` = ShoppingListPage, bọc bởi MealPlanLayout có `<Outlet />`) | D | member |
| `/admin` (index) | AdminDashboardPage | C | admin |
| `/admin/recipes` | AdminRecipesPage | B | admin |
| `/admin/reviews` | AdminReviewsPage | C | admin |
| `/admin/categories` | AdminCategoriesPage | A | admin |
| `*` | NotFoundPage | A | — |

Sau khi lưu form (tạo/sửa công thức, đăng nhập, đăng ký) dùng `useNavigate` để chuyển trang.

### 8.3 HTTP client và API module

`api/http.js` [A]: axios instance, `baseURL = import.meta.env.VITE_API_URL`; request interceptor gắn `Authorization` từ `localStorage['rb_token']`; response interceptor trả **`response.data`** (envelope `{data, meta?}`); khi 401 → xóa token và phát `window.dispatchEvent(new Event('rb:unauthorized'))` (AuthContext lắng nghe để đăng xuất). Lỗi ném ra có dạng `{ status, code, message, details }`.

**Mọi hàm API trả về nguyên envelope `{ data, meta? }`.** Tên hàm cố định:

```js
// api/auth.api.js        export const authApi = { register(payload), login(payload), me() }
// api/users.api.js       export const usersApi = { updateMe(payload) }
// api/categories.api.js  export const categoriesApi = { list(), create(payload), update(id, payload), remove(id) }
// api/recipes.api.js     export const recipesApi = { list(params), get(id), mine(params), create(payload), update(id, payload), remove(id), adminList(params), adminSetStatus(id, payload) }
// api/uploads.api.js     export const uploadsApi = { uploadImage(file) }      // FormData field "image"
// api/search.api.js      export const searchApi = { recipesByIngredients(params) }
// api/reviews.api.js     export const reviewsApi = { list(recipeId, params), create(recipeId, payload), remove(id), adminList(params), adminSetHidden(id, isHidden) }
// api/favorites.api.js   export const favoritesApi = { list(params), ids(), add(recipeId), remove(recipeId) }
// api/stats.api.js       export const statsApi = { topRated(params) }
// api/mealPlans.api.js   export const mealPlansApi = { get(weekStart), save(weekStart, items), clear(weekStart) }
```

### 8.4 Context

```js
// context/AuthContext.jsx (A)  export { AuthProvider, useAuth }
// useAuth() → { user, token, isAuthenticated, isAdmin, loading, login(email, password), register({name,email,password}), logout(), updateUser(user) }
//   - khi mount: nếu có rb_token → gọi authApi.me(); loading=true tới khi xong.
// context/ThemeContext.jsx (A) export { ThemeProvider, useTheme }
// useTheme() → { theme: 'light'|'dark', toggleTheme() }   // lưu localStorage 'rb_theme' bằng useLocalStorage, bật class "dark" trên <html>; tailwind darkMode: 'class'
// context/FavoritesContext.jsx (C) export { FavoritesProvider, useFavorites }
// useFavorites() → { favoriteIds: string[], isFavorite(id), toggleFavorite(id), loading }
//   - chỉ tải ids khi isAuthenticated; toggle cập nhật lạc quan (optimistic) và hoàn tác nếu API lỗi.
```

### 8.5 Redux Toolkit (D)

`store/index.js`: `export const store = configureStore({ reducer: { mealPlan: mealPlanReducer } })` — **chỉ** một reducer này.

`store/mealPlanSlice.js` — state:
```js
{ weekStart: 'YYYY-MM-DD', items: [/* như MealPlan.items ở 5.7, có recipe */], status: 'idle'|'loading'|'saving'|'failed', error: null, dirty: false }
```
Export: `fetchMealPlan(weekStart)` (thunk), `saveMealPlan()` (thunk, gửi `items` rút gọn `{day, meal, recipeId, servings}`), actions `setWeekStart(weekStart)`, `setSlot({ day, meal, recipe })`, `removeSlot({ day, meal })`, `setSlotServings({ day, meal, servings })`, `clearLocal()`, selectors `selectMealPlan`, `selectItems`, `selectIsDirty`.

`utils/shoppingList.js`: `export const buildShoppingList = (items) => [{ name, unit, quantity }]` dùng `reduce`, gộp theo `name + unit`; số lượng = `ingredient.quantity × (item.servings / recipe.servings)`; làm tròn 2 chữ số; sắp theo `name`.

### 8.6 Hook tùy chỉnh (≥ 2 — thực tế có 3)

```js
// hooks/useFetch.js (A)        useFetch(fetcher, deps = [], { skip = false } = {}) → { data, meta, loading, error, refetch }
//    fetcher là hàm trả Promise envelope: () => recipesApi.list(params); data = envelope.data, meta = envelope.meta; có cờ hủy khi unmount.
// hooks/useLocalStorage.js (A) useLocalStorage(key, initialValue) → [value, setValue]
// hooks/useDebounce.js (C)     useDebounce(value, delay = 400) → debouncedValue   // setTimeout + cleanup
```

### 8.7 Tiện ích `utils/format.js` [A]

```js
export const API_ORIGIN = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '');
export const resolveImageUrl = (url) => (!url ? '/placeholder-recipe.svg' : url.startsWith('http') ? url : `${API_ORIGIN}${url}`);
export const formatMinutes = (m) => ...      // 90 → "1 giờ 30 phút"
export const formatDate = (iso) => ...       // "dd/MM/yyyy"
export const DIFFICULTY_LABEL = { easy: 'Dễ', medium: 'Trung bình', hard: 'Khó' };
export const MEAL_LABEL = { breakfast: 'Sáng', lunch: 'Trưa', dinner: 'Tối' };
export const DAY_LABEL = ['Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy','Chủ Nhật'];
```

### 8.8 Props của component dùng chéo giữa các vai trò (cố định)

| Component (chủ) | Props | Ghi chú |
|---|---|---|
| `Button` (A) | `variant = 'primary'\|'secondary'\|'danger'`, `loading`, `disabled`, `type`, `onClick`, `className`, `children` | |
| `FormField` (A) | `label`, `name`, `type = 'text'`, `as = 'input'\|'textarea'\|'select'`, `value`, `onChange`, `error`, `required`, `options` (cho select: `[{value,label}]`), `...rest` | luôn render `<label htmlFor>` + control + thông báo lỗi |
| `Spinner` (A) | `size?` | |
| `Pagination` (A) | `page`, `totalPages`, `onPageChange(page)` | |
| `ConfirmDialog` (A) | `open`, `title`, `message`, `confirmText`, `onConfirm`, `onCancel` | |
| `Alert` (A) | `type = 'error'\|'success'\|'info'`, `children`, `onClose?` | |
| `StarRating` (A) | `value`, `onChange?`, `readOnly = true`, `size?` | |
| `EmptyState` (A) | `title`, `description?`, `action?` (ReactNode) | |
| `ProtectedRoute` (A) | `roles?: string[]` | chưa đăng nhập → `<Navigate to="/login" state={{ from }} replace />`; sai vai trò → `<Navigate to="/" replace />`; render `<Outlet />` |
| `RecipeCard` (B) | `recipe` (RecipeSummary), `actions?` (ReactNode, góc trên-phải ảnh), `extra?` (ReactNode, cuối thẻ) | link tới `/recipes/:id` |
| `RecipeGrid` (B) | `recipes`, `loading`, `renderActions?(recipe)`, `renderExtra?(recipe)` | rỗng → `EmptyState` |
| `RecipeStatusBadge` (B) | `status` | |
| `FavoriteButton` (C) | `recipeId` | tự dùng `useFavorites()`; chưa đăng nhập thì ẩn |
| `ReviewSection` (C) | `recipeId`, `recipeAuthorId` | gồm `ReviewForm` + `ReviewList`; dùng trong `RecipeDetailPage` của B |

---

## 9. NHIỆM VỤ CHI TIẾT TỪNG VAI TRÒ

> Mỗi Step kết thúc bằng một commit riêng, tiền tố `[A]`/`[B]`/`[C]`/`[D]`.

### Vai trò A — Nền móng, Xác thực, Danh mục, Giao diện chung

- **Step 1 (Phase 0, làm trước tiên, đẩy lên `main` sớm nhất):** tạo repo + 2 thư mục `client`, `server`; `package.json` đủ dependency (2.1); `.env.example`; copy **6 model** ở mục 5; **toàn bộ hạ tầng server** (7.1–7.2); **stub cho mọi file còn lại trong mục 4** (đúng tên export/props, nội dung tối thiểu: trang trả `<div>TODO</div>`, route trả `Router()` rỗng, api trả hàm gọi đúng URL); `router.jsx`, `main.jsx`, 4 file `routes/*.routes.jsx` rỗng đúng 3 mảng; `.gitignore`.
- **Step 2:** `config`, `db`, `server.js`, `auth.controller/routes`, `users`, `categories` (đủ CRUD + 409 khi xóa danh mục đang dùng); validator; `users.seed.js`, `categories.seed.js`.
- **Step 3:** Tailwind, `index.css`, `http.js`, `auth/users/categories.api.js`, `AuthContext`, `ThemeContext`, `useFetch`, `useLocalStorage`, `format.js`.
- **Step 4:** 8 component `common/`, 6 component `layout/` (Header có `NavLink` active + nút đăng nhập/đăng xuất + ThemeToggle + liên kết tới các trang; HTML ngữ nghĩa `header/nav/main/footer`; responsive menu mobile).
- **Step 5:** `LoginPage`, `RegisterPage`, `ProfilePage`, `NotFoundPage`, `AdminCategoriesPage` (CRUD, `ConfirmDialog`), `a.routes.jsx`.
- **Step 6:** hỗ trợ ráp, sửa lỗi giao diện chung, responsive; viết phần báo cáo (mục 11.5).

**DoD của A:** đăng ký/đăng nhập/F5 vẫn giữ đăng nhập; token hết hạn → tự đăng xuất; gọi `POST /api/categories` bằng member → 403; xóa danh mục đang dùng → 409; theme sáng/tối giữ sau F5; truy cập `/admin` bằng member → về `/`; URL lạ → 404.

### Vai trò B — Công thức, Upload, Duyệt bài

- **Step 1:** `recipe.validator.js`, `recipes.controller` + `recipes.routes` (list có `$regex`, `$in`, `$lte`, `$gte`, sort, phân trang; `mine`; detail có kiểm tra quyền xem bản chưa duyệt; POST/PUT/DELETE kiểm Owner; sửa → `pending`; xóa → cascade).
- **Step 2:** `uploads.controller/routes` (dùng `uploadImage` của A), `adminRecipes.controller/routes`; `recipes.seed.js`.
- **Step 3:** `recipes.api.js`, `uploads.api.js`; `RecipeCard`, `RecipeGrid`, `RecipeStatusBadge`, `RecipeFilters` (lọc loại món, thời gian, độ khó, sắp xếp; đồng bộ URL query).
- **Step 4:** `RecipeListPage` (phân trang), `RecipeDetailPage` (`useParams`; hiện nguyên liệu, các bước kèm ảnh; nhúng `<FavoriteButton>` và `<ReviewSection>` của C; nút Sửa/Xóa chỉ hiện với Owner).
- **Step 5:** `ImageUploader` (`useRef` cho input file, xem trước bằng `URL.createObjectURL` + thu hồi), `IngredientEditor`, `StepEditor` (thêm/bớt động, không sửa state trực tiếp), `RecipeForm` (controlled, kiểm tra + hiển thị lỗi theo field), `RecipeCreatePage`, `RecipeEditPage`, `MyRecipesPage` (hiển thị `RecipeStatusBadge` + lý do từ chối), dùng `useNavigate` sau lưu.
- **Step 6:** `AdminRecipesPage` (duyệt/từ chối kèm lý do), `b.routes.jsx`.

**DoD của B:** user B sửa công thức của user khác → 403; công thức `pending` không xuất hiện ở `/recipes`; upload `.exe` hoặc > 2 MB → 400; tạo công thức không có nguyên liệu → 400 hiển thị lỗi ở form; xóa công thức → review/favorite liên quan biến mất.

### Vai trò C — Tìm theo nguyên liệu, Đánh giá, Yêu thích, Kiểm duyệt, Thống kê

- **Step 1:** `search.validator`, `search.controller/routes` bằng **Aggregation Pipeline**: `$match` (`status:'approved'`, `ingredients.name: {$in: [...]}`, thêm các lọc tùy chọn) → `$addFields` `matchedIngredients` (`$filter`) + `matchCount` (`$size`) + `totalIngredients` → `$sort` (`matchCount` ↓, `ratingAvg` ↓) → `$lookup` category + author (định dạng RecipeSummary) → `$facet` (dữ liệu + `total`).
- **Step 2:** `review.validator`, `reviews.controller/routes` (list ẩn bài `isHidden`, tạo → 409 nếu trùng, xóa Owner/Admin, tính lại `ratingAvg/ratingCount` bằng `$group`), `favorites.controller/routes`.
- **Step 3:** `adminReviews.controller/routes`, `adminStats.controller/routes` (top-rated bằng Aggregation); `reviews.seed.js`, `favorites.seed.js`.
- **Step 4:** `search.api.js`, `reviews.api.js`, `favorites.api.js`, `stats.api.js`; `useDebounce`; `FavoritesContext`; `FavoriteButton`.
- **Step 5:** `SearchBar` (debounce 400 ms), `IngredientTagInput` (nhập nhiều nguyên liệu dạng tag, `useRef` để focus), `SearchByIngredientPage` (dùng `RecipeGrid` của B với `renderExtra` hiện "Khớp 3/5 nguyên liệu: …", `useMemo` cho danh sách tag đã chuẩn hóa).
- **Step 6:** `ReviewSection`, `ReviewForm` (`StarRating` + comment, kiểm tra), `ReviewList`, `ReviewItem`; `FavoritesPage`; `AdminReviewsPage` (ẩn/hiện); `AdminDashboardPage` (top-rated); `c.routes.jsx`.

**DoD của C:** đánh giá lần 2 cùng món → 409; ẩn một review → `ratingAvg/ratingCount` đổi; tìm `trứng gà, hành lá` → món khớp nhiều nhất đứng đầu; gõ nhanh ô tìm kiếm chỉ gọi API sau khi dừng gõ; chưa đăng nhập không thấy nút tim, `POST /api/favorites/:id` không token → 401.

### Vai trò D — Thực đơn tuần, Đi chợ, Redux, Trang chủ, Tích hợp

- **Step 1:** `mealPlan.validator`, `mealPlans.controller/routes` (get có populate + bỏ item công thức đã xóa; put upsert + các điều kiện 6.4; delete).
- **Step 2:** `mealPlans.seed.js`, **`seeds/index.js`** (runner mục 10), `mealPlans.api.js`.
- **Step 3:** `store/index.js`, `mealPlanSlice.js`, `utils/shoppingList.js`.
- **Step 4:** `MealPlanLayout` (NavLink "Thực đơn" / "Đi chợ" + `<Outlet />`), `WeekGrid` (7 ngày × 3 bữa, sinh từ `DAY_LABEL`/`MEAL_LABEL`), `MealSlot`, `RecipePickerModal` (tìm công thức bằng `recipesApi.list`), `MealPlanPage` (chọn tuần, lưu bằng `saveMealPlan`, cảnh báo thay đổi chưa lưu).
- **Step 5:** `ShoppingList` + `ShoppingListPage` (`useMemo(buildShoppingList)`, đánh dấu đã mua bằng state cục bộ), `HomePage` (banner, món mới nhất, danh mục), `d.routes.jsx`.
- **Step 6 (tích hợp):** chạy `npm run seed`, smoke test (11.3), viết README (cài đặt, chạy, tài khoản demo, seed), quay video, triển khai.

**DoD của D:** đặt trùng `(day, meal)` → 400; `weekStart` không phải Thứ Hai → 400; chưa đăng nhập vào `/meal-plan` → về `/login`; danh sách đi chợ gộp đúng nguyên liệu trùng tên + đơn vị; F5 sau khi lưu vẫn còn thực đơn.

---

## 10. DỮ LIỆU MẪU (SEED)

`npm run seed` chạy `server/src/seeds/index.js` [D]: kết nối DB → **xóa sạch 6 collection** → chạy theo thứ tự cố định, mỗi hàm nhận `ctx` và trả mảng document đã chèn; runner gán `ctx.<tên>`:

```js
ctx.users      = await seedUsers(ctx);       // users.seed.js       [A]
ctx.categories = await seedCategories(ctx);  // categories.seed.js  [A]
ctx.recipes    = await seedRecipes(ctx);     // recipes.seed.js     [B]  (cần ctx.users, ctx.categories)
ctx.reviews    = await seedReviews(ctx);     // reviews.seed.js     [C]  (cần ctx.users, ctx.recipes; tính lại ratingAvg/Count)
ctx.favorites  = await seedFavorites(ctx);   // favorites.seed.js   [C]
ctx.mealPlans  = await seedMealPlans(ctx);   // mealPlans.seed.js   [D]
```
Mỗi file seed `export const seedXxx = async (ctx) => [...]` (named export).

**Tài khoản demo (cố định, ghi vào README):**

| Vai trò | Tên | Email | Mật khẩu |
|---|---|---|---|
| admin | Quản trị viên | `admin@demo.com` | `Admin@123` |
| member | Lan Nguyễn | `member1@demo.com` | `Member@123` |
| member | Minh Trần | `member2@demo.com` | `Member@123` |

**Danh mục (A):** Món chính, Món canh, Món xào, Món chiên, Tráng miệng, Đồ uống.

**Công thức (B):** ≥ 12 món: ≥ 9 `approved`, 2 `pending`, 1 `rejected` (có `rejectReason`); rải đều 2 tác giả member; **chỉ dùng bộ tên nguyên liệu chuẩn** (chữ thường) để tìm kiếm/đi chợ trùng khớp: `trứng gà`, `hành lá`, `thịt ba chỉ`, `thịt bò`, `cà chua`, `đậu phụ`, `tỏi`, `hành tây`, `nước mắm`, `đường`, `muối`, `dầu ăn`, `gạo`, `bí đỏ`, `rau muống`, `cá basa`, `gừng`, `sả`, `ớt`, `bột mì`. Đơn vị chuẩn: `g`, `ml`, `quả`, `củ`, `muỗng canh`, `muỗng cà phê`, `nhánh`. `coverImageUrl` để chuỗi rỗng (client hiện ảnh placeholder).

**Reviews/Favorites (C):** mỗi món `approved` có 1–3 review từ các user khác tác giả; 1 review bị ẩn; member1 yêu thích 3 món.

**Thực đơn (D):** member1 có 1 thực đơn cho tuần hiện tại (≥ 6 ô) dùng món `approved`.

---

## 11. QUY TRÌNH LÀM VIỆC VÀ TÍCH HỢP

### 11.1 Git

- Nhánh: `main` (luôn chạy được) + `feat/a-*`, `feat/b-*`, `feat/c-*`, `feat/d-*`. Chỉ commit vào file của mình (mục 4).
- Commit: `[B] feat: recipe list filter`. Commit nhỏ, thường xuyên (lịch sử commit được dùng chấm điểm cá nhân).
- Gộp vào `main` bằng Pull Request, **A gộp Phase 0 trước**, 3 người còn lại `git pull --rebase origin main` rồi mới làm.
- Không `git push --force` lên `main`.

### 11.2 Mốc thời gian (tương đối)

| Phase | Nội dung | Ai |
|---|---|---|
| 0 | Khung dự án + model + stub + hạ tầng (Step 1 của A) | A; B, C, D đọc hợp đồng, chuẩn bị |
| 1 | Backend từng người (Step 1–2 của mỗi vai trò) | cả 4, song song |
| 2 | Frontend từng người (Step 3–6) | cả 4, song song |
| 3 | Tích hợp: seed, smoke test, sửa lệch hợp đồng, responsive | D dẫn, cả nhóm sửa phần của mình |
| 4 | Báo cáo, video, triển khai | cả nhóm |

### 11.3 Smoke test tích hợp (D chạy trước khi chốt)

1. `npm run seed` chạy không lỗi; MongoDB có đủ 6 collection.
2. Đăng nhập 3 tài khoản demo; token hết hạn xử lý đúng.
3. Khách: xem `/recipes`, lọc, phân trang, xem chi tiết; tìm `/search` theo nguyên liệu; vào `/favorites` → bị đưa về `/login`.
4. member1: tạo công thức (có upload ảnh) → xuất hiện ở "Công thức của tôi" ở trạng thái `pending`; không xuất hiện ở `/recipes`.
5. admin: duyệt công thức đó → hiện ở `/recipes`; từ chối 1 công thức kèm lý do → chủ bài thấy lý do.
6. member2: đánh giá món vừa duyệt (lần 2 → 409), yêu thích món; admin ẩn bình luận → điểm trung bình đổi.
7. member1: lập thực đơn tuần, lưu, F5, mở danh sách đi chợ → số liệu đúng.
8. Kiểm quyền bằng API trực tiếp (Postman/curl): member sửa bài người khác → 403; member gọi `/api/admin/*` → 403; không token gọi API cần đăng nhập → 401.
9. Giao diện chạy được ở màn 375 px và 1280 px; theme sáng/tối.
10. `grep -rn "\bvar \b" client/src server/src` không có kết quả.

### 11.4 Bao phủ 9 nhóm yêu cầu của đề

| # | Nhóm | Ai đảm nhận |
|---|---|---|
| 1 | Giao diện (HTML ngữ nghĩa, Tailwind, responsive) | A (khung) + mọi người trong phần của mình |
| 2 | ES6 | tất cả (quy tắc 0.2 mục 8) |
| 3 | Component/Props/State (≥ 15 component, key ổn định, form controlled) | A, B, C, D (34 component; form: A Login/Register, B RecipeForm, C ReviewForm) |
| 4 | Hooks (useState, useEffect + cleanup, useRef, useMemo/useCallback, ≥ 2 custom) | A: `useFetch`, `useLocalStorage`; C: `useDebounce` (cleanup timer), `useRef` ở `IngredientTagInput`; B: `useRef` ở `ImageUploader` (+ cleanup `revokeObjectURL`); D: `useMemo` ở danh sách đi chợ, `useCallback` ở `MealSlot` |
| 5 | Routing (nested + Outlet, useParams, NavLink active, useNavigate, `<Navigate />`, 404) | A (Layout/AdminLayout/NavLink/ProtectedRoute/404), B (`useParams`, `useNavigate`), D (nested `/meal-plan`) |
| 6 | Quản lý state (Context + Redux Toolkit) | Context: A (Auth, Theme), C (Favorites); Redux: D (thực đơn tuần) |
| 7 | REST API Express | Mọi người theo mục 6; middleware lỗi tập trung + validate: A |
| 8 | MongoDB (≥ 4 collection, CRUD, `$regex/$in/$gte`, phân trang server, Aggregation) | 6 collection; `$regex/$gte/$lte/$in`: B; Aggregation: C (tìm kiếm, top-rated, tính điểm); phân trang: B, C |
| 9 | Xác thực & bảo mật (JWT, bcrypt, 2 vai trò, middleware quyền, `.env`) | A |

Yêu cầu riêng của đề 3 → ai làm: tìm theo nguyên liệu + debounce (C); điểm sao + chặn đánh giá lần 2 (C); danh sách đi chợ bằng `reduce` + thực đơn tuần Redux (D); chỉ sửa/xóa bài của mình (B); upload ảnh Multer + kiểm tra định dạng/dung lượng (A middleware, B endpoint).

### 11.5 Báo cáo (≤ 20 trang) — ai viết phần nào

| Mục báo cáo (đề bài) | Người viết |
|---|---|
| a. Giới thiệu, vai trò, danh sách chức năng | D |
| b. Kiến trúc, cấu trúc thư mục, sơ đồ route | A |
| c. Thiết kế CSDL (mục 5) | B + C (mỗi người collection của mình) |
| d. Danh sách API + ma trận phân quyền (mục 6) | mỗi người bảng API của mình; D ghép |
| e. Giải thích Context vs Redux, custom hook | A (Context, hook), D (Redux) |
| f. Ảnh giao diện (máy tính + điện thoại) | mỗi người chụp trang của mình |
| g. Bảng phân công + % đóng góp (bảng 1.1) | D |
| h. Kết luận, hạn chế, hướng phát triển | cả nhóm |

---

## 12. CHANGE REQUEST (khi cần đổi hợp đồng)

AI **không** tự sửa hợp đồng. Khi thấy thiếu/mâu thuẫn, xuất đúng khối sau rồi báo người dùng gửi vào nhóm chat:

```
CHANGE REQUEST #<số>
Vai trò: <A|B|C|D>          Mục liên quan: <số mục trong CONTRACT.md>
Vấn đề: <mô tả 1–2 câu>
Đề xuất: <đổi gì, đúng chữ ký/field/URL mới>
Ảnh hưởng tới: <vai trò nào, file nào>
```

Quy trình: cả nhóm đồng ý → **A** sửa `CONTRACT.md`, tăng phiên bản (v1.1, v1.2…) và ghi thêm 1 dòng vào bảng dưới → mọi người dán lại bản mới cho AI (`Tôi là vai trò X. CONTRACT.md đã lên v1.x, hãy đọc lại và cập nhật phần của tôi nếu bị ảnh hưởng`).

| Phiên bản | Ngày | Thay đổi | Người đề xuất |
|---|---|---|---|
| v1.0 | — | Bản đầu tiên | — |
