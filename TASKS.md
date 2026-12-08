# Kế hoạch phát triển website HIGEN

Cập nhật ngày 08/12/2026. Phạm vi công khai gồm Nano Silver 15.000 ppm, Nano Berberin 10.000 ppm và Carbon Quantum Dots.

## Đã nghiệm thu ngày 08/12/2026

- [x] Tên miền đã đăng ký, GitHub kết nối với Cloudflare Workers Builds và nhánh production là `main`.
- [x] Trang chủ và thư viện được triển khai trên Worker `higen-platform`. Cả tên miền chính và địa chỉ workers.dev đều phục vụ website.
- [x] `https://nanohigen.com/` trả HTTP 200. HTTP chuyển đến HTTPS trong một bước 301. Đã thử đường dẫn có tham số.
- [x] Trang không tồn tại trả mã 404 và có liên kết quay về trang chủ.
- [x] Đã thử giao diện tại 320, 390, 768 và 1440 px, bốn mục điều hướng, ba mục TDS/SDS/CoA, địa chỉ email soạn sẵn theo sản phẩm và liên kết điện thoại.
- [x] Đã kiểm tra trạng thái thư viện trống trên website. Bộ lọc và trạng thái lỗi tải dữ liệu đã được kiểm thử riêng bằng dữ liệu thử.
- [x] Đã đặt lệnh kiểm tra trước deploy là `node scripts/check.mjs`.

## Ưu tiên ngày 09/12/2026

| Ưu tiên | Công việc | Tiêu chí hoàn thành |
| --- | --- | --- |
| 1 | Kiểm tra lại trang công khai sau ngày ra mắt | Trang chủ trả 200 qua HTTPS, ảnh và ba liên kết hồ sơ hoạt động, trang lỗi trả 404. |
| 2 | Chuẩn bị ba bài mở đầu cho thư viện | Mỗi bài có tiêu đề, chuyên mục và nguồn phù hợp. Chỉ nhập nội dung đã được chủ doanh nghiệp duyệt vào danh sách công khai. |
| 3 | Chốt nội dung công khai cho ba trang nguyên liệu riêng | Có tên hiển thị, đường dẫn dự kiến và nội dung đã duyệt của từng nguyên liệu trước bước triển khai. |

## Công việc tiếp theo

- [ ] Đăng các bài đầu tiên sau khi có phê duyệt.
- [ ] Tạo đường dẫn riêng cho sản phẩm và bài viết theo lộ trình đã thống nhất.
- [ ] Chuẩn bị môi trường riêng trước khi triển khai phần quản trị doanh nghiệp.

Ghi kết quả đã kiểm tra và thay đổi đáng kể vào `CHANGELOG.md`. Cập nhật ưu tiên ngày làm việc tiếp theo khi có tiến độ mới.
