# Đối chiếu 9 nhóm yêu cầu chung (mục 2 của đề) – dùng làm khung cho báo cáo

| # | Nhóm | Đã làm ở đâu | Trạng thái |
|---|---|---|---|
| 1 | Giao diện | `<header>`, `<nav aria-label>`, `<main>`, `<form>` + `<label htmlFor>` (`FormField`, `SearchBar`); Tailwind; lưới `grid-cols-2 md:grid-cols-3 lg:grid-cols-4`, menu xuống dòng trên mobile | Xong khung, cần chụp thử trên điện thoại |
| 2 | ES6 | Không dùng `var`; arrow function; destructuring props; spread/rest (`menuSlice`, các form); template string; `async/await` trong `api/client.js` và các trang; state cập nhật bất biến (`map/filter/spread`) | Xong |
| 3 | Component, Props, State | 29 component trong `client/src/components`; key ổn định (`_id`, `crypto.randomUUID()` cho dòng nguyên liệu/bước); form controlled có validate + hiện lỗi (`Login`, `Register`, `RecipeFormPage`) | Xong |
| 4 | Hooks | `useState`, `useEffect` có cleanup (`useDebounce`, `BannerSlider`, `SearchBar`, `ImageUpload`, `MealPlannerPage`), `useRef` (`SearchBar`, `RecipeFormPage`), `useMemo` (`RecipeListPage`, `AuthContext`), `useCallback` (`useFetch`, `AuthContext`); custom hook: `useFetch`, `useDebounce`, `useLocalStorage` | Xong |
| 5 | Routing | `App.jsx`: nested route + `<Outlet />` (`MainLayout`, `AccountLayout`, `AdminLayout`), `useParams` (`RecipeDetailPage`), `NavLink` active (`Header`, layouts), `useNavigate` sau khi lưu (`RecipeFormPage`), `<Navigate />` (`ProtectedRoute`), trang 404 | Xong |
| 6 | State | Context: `AuthContext`, `ThemeContext`. Redux Toolkit: `menuSlice` (`createSlice`, `configureStore`, `useSelector`, `useDispatch`, `createAsyncThunk`) cho thực đơn tuần + đi chợ | Xong |
| 7 | REST API | `server/src/routes/*` tách theo tài nguyên, URL danh từ số nhiều, mã 200/201/204/400/401/403/404/409/500, `middleware/error.js` tập trung, validate ở `utils/validate.js` và controller | Xong |
| 8 | MongoDB | 6 collection có tham chiếu `_id`; CRUD đủ; `$regex`, `$in`, `$lte`, `$gte`; phân trang bằng `$facet`; Aggregation: tìm theo nguyên liệu, đánh giá TB, từ khóa thịnh hành, top đánh giá | Xong |
| 9 | Bảo mật | JWT có hạn (`JWT_EXPIRES_IN`), `bcryptjs`, payload chỉ `{id, role}`, `authorize('admin')` ở API, secret trong `.env` | Xong (đổi `bcryptjs` → `bcrypt` nếu thầy yêu cầu) |

## Những việc nhóm còn phải làm
- Chạy thử toàn bộ luồng (đăng ký → đăng món → admin duyệt → đánh giá → thực đơn tuần), sửa lỗi phát sinh.
- Mỗi thành viên commit phần của mình (lịch sử Git được chấm).
- Chụp ảnh giao diện desktop + mobile, vẽ sơ đồ kiến trúc, viết báo cáo ≤ 20 trang, quay video demo 5–10 phút.
- Tùy chọn cộng điểm: TypeScript, triển khai (Vercel + Render + Atlas), chế độ nấu có hẹn giờ, in thực đơn PDF.
