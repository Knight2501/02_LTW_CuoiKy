# legacy/ — bản lưu code cũ (KHÔNG build, KHÔNG nạp vào app)

Thư mục này giữ nguyên bản `server/src` và `client/src` **trước** đợt sửa theo CONTRACT.md v1.0
(kiến trúc cũ: `index.js`, `App.jsx`, `api/client.js`, `menuSlice`, route lồng trong `App.jsx`, API trả `{ items }`…).

- Không file nào ở đây được `app.js` nạp (chỉ nạp `server/src/routes/*.routes.js`) hoặc Vite bundle (chỉ bundle từ `client/src/main.jsx`).
- Phần việc của B / C / D (công thức, upload, tìm kiếm, đánh giá, yêu thích, thực đơn, Redux, trang chủ…) có thể tham khảo ở đây khi viết lại
  theo đúng schema/API trong CONTRACT (đừng copy nguyên vì field và URL đã khác: `author`→`authorId`, `avgRating`→`ratingAvg`, `hidden`→`isHidden`, `menuSlice`→`mealPlanSlice`…).
- Khi B/C/D đã port xong, nhóm có thể xóa thư mục này. Lịch sử Git và nhánh `backup-old` vẫn giữ bản gốc.
