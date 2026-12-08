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

- [x] Bổ sung logo Higen Biotechnology, gửi yêu cầu hồ sơ riêng theo sản phẩm và hai chuyên mục bài viết tiếng Việt, tiếng Anh.
- [x] Tạo trang HTML riêng cho từng bài đã duyệt, sitemap và liên kết giữa các bản dịch.
- [x] Đã nghiệm thu bản `3173a53` trên nanohigen.com và thử chuyển giữa hai ngôn ngữ. Đã kiểm tra đường dẫn bài có bản dịch và bài đơn ngữ bằng dữ liệu thử cục bộ.

## Ưu tiên ngày 09/12/2026

| Ưu tiên | Công việc | Tiêu chí hoàn thành |
| --- | --- | --- |
| 1 | Kiểm tra lại trang công khai sau ngày ra mắt | Trang chủ và hai chuyên mục trả 200 qua HTTPS, đúng logo và ba liên kết yêu cầu hồ sơ qua email. Trang lỗi trả 404. |
| 2 | Biên tập và đăng 3–5 chủ đề mới mỗi ngày sau đợt mở màn | Mỗi chủ đề có hai trang Việt–Anh, trả lời một câu hỏi riêng, dẫn nguồn công khai và có liên kết đến các bài liên quan. |
| 3 | Chốt nội dung công khai cho ba trang nguyên liệu riêng | Có tên hiển thị, đường dẫn dự kiến và nội dung đã duyệt của từng nguyên liệu trước bước triển khai. |

## Công việc tiếp theo

- [x] Bản dựng yêu cầu đủ cặp Việt–Anh cho từng chủ đề.
- [x] Hoàn thành đợt mở màn gồm 50 chủ đề, 100 trang Việt–Anh.
- [x] Thêm liên hệ nhanh qua Zalo, Gọi và WhatsApp. Trang tiếng Việt đặt Zalo trước.
- [ ] Tạo trang riêng cho sản phẩm khi nội dung được duyệt. Đường dẫn riêng cho bài viết đã sẵn sàng.
- [ ] Chuẩn bị môi trường riêng trước khi triển khai phần quản trị doanh nghiệp.

Ghi kết quả đã kiểm tra và thay đổi đáng kể vào `CHANGELOG.md`. Cập nhật ưu tiên ngày làm việc tiếp theo khi có tiến độ mới.

## Phát hành bổ sung

- [x] Đăng 90 chủ đề đã duyệt, gồm 30 chủ đề cho mỗi nguyên liệu, luôn phát hành đủ hai phiên bản Việt–Anh trong cùng lần triển khai.
