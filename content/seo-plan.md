# Kế hoạch SEO hằng ngày

Mỗi ngày làm **một** việc theo thứ tự ưu tiên dưới đây, xuất bản thành cặp Việt–Anh trong `content/articles.json`.

1. Lấy chủ đề đầu tiên trong **Hàng đợi** chưa đánh dấu `[x]`, viết bài mới chuyên sâu.
2. Khi hàng đợi hết, chọn một bài cũ có phần thân ngắn nhất (dưới 400 chữ) và viết lại sâu hơn, giữ nguyên `id`, `translationKey` và `date`, thêm `updated`.

## Tiêu chuẩn mỗi bài

- Bản tiếng Việt 900–1.500 chữ, bản tiếng Anh tương đương. Mở bài trả lời ngay câu hỏi trong tiêu đề.
- 3–6 tiêu đề mục bằng đoạn bắt đầu `## `. Từ khóa chính xuất hiện trong tiêu đề, `description` (tối đa 155 ký tự) và đoạn đầu.
- Ít nhất 2 nguồn công khai đã kiểm tra (bài báo khoa học có DOI, cơ quan quản lý, tiêu chuẩn). Số liệu nêu trong bài phải có trong nguồn; ghi rõ khi kết quả chỉ là in vitro hoặc thí nghiệm nhỏ.
- Không tuyên bố công dụng chữa bệnh, không hứa hiệu quả của sản phẩm HIGEN, không đưa liều dùng cụ thể cho thành phẩm. Nhắc rằng thành phẩm phải đăng ký hoặc công bố theo quy định chuyên ngành khi bài nói về ứng dụng trong nông nghiệp, thủy sản, thú y hay mỹ phẩm.
- Thông số nano bạc chỉ dùng các khoảng đã công khai ở `content/products.json`. Không bịa thông số cho Nano Berberin và CQDs.
- `relatedId` trỏ tới một bài liên quan có sẵn. `category`: `knowledge` hoặc `research` (research bắt buộc có nguồn).

## Hàng đợi chủ đề

| Trạng thái | Từ khóa chính | Chuỗi | Ý định tìm kiếm |
| --- | --- | --- | --- |
| [ ] | nano bạc là gì, ứng dụng | ag | Tìm hiểu tổng quan |
| [ ] | nano bạc trong nông nghiệp | ag | Ứng dụng, nghiên cứu cây trồng |
| [ ] | nano bạc trong nuôi trồng thủy sản | ag | Ứng dụng, quy định |
| [ ] | cơ chế kháng khuẩn của nano bạc | ag | Kiến thức khoa học |
| [ ] | nano bạc và an toàn môi trường | ag | Rủi ro, quản lý |
| [ ] | nano bạc trong mỹ phẩm | ag | Ứng dụng, quy định |
| [ ] | nano bạc trong sơn, dệt may, bao bì | ag | Ứng dụng vật liệu |
| [ ] | cách pha loãng nano bạc 15000 ppm | ag | Hướng dẫn kỹ thuật |
| [ ] | mua nano bạc nguyên liệu cần kiểm tra gì | buy | Thương mại |
| [ ] | berberin là gì, nguồn gốc | bbr | Tìm hiểu tổng quan |
| [ ] | vì sao cần berberin dạng nano | bbr | Kiến thức khoa học |
| [ ] | berberin trong thức ăn thủy sản | bbr | Ứng dụng, nghiên cứu |
| [ ] | berberin trong chăn nuôi | bbr | Ứng dụng, nghiên cứu |
| [ ] | hoạt tính kháng khuẩn của berberin | bbr | Kiến thức khoa học |
| [ ] | độ tan và sinh khả dụng berberin | bbr | Kiến thức khoa học |
| [ ] | carbon quantum dots là gì | cqd | Tìm hiểu tổng quan |
| [ ] | carbon dots tăng quang hợp cây trồng | cqd | Ứng dụng, nghiên cứu |
| [ ] | carbon dots giúp cây chống chịu hạn mặn | cqd | Ứng dụng, nghiên cứu |
| [ ] | cảm biến huỳnh quang carbon dots | cqd | Ứng dụng phân tích |
| [ ] | mực huỳnh quang chống hàng giả carbon dots | cqd | Ứng dụng vật liệu |
| [ ] | độc tính và liều dùng carbon dots trên cây | cqd | Rủi ro, liều |
| [ ] | đọc CoA nguyên liệu nano | buy | Kỹ thuật thu mua |
| [ ] | ppm là gì, đổi ppm sang mg/L và % | buy | Kiến thức cơ bản |
| [ ] | DLS và TEM khác nhau thế nào | buy | Kỹ thuật phân tích |
| [ ] | thế zeta và độ bền hệ keo | buy | Kỹ thuật phân tích |
| [ ] | bảo quản nguyên liệu nano dạng lỏng | buy | Hướng dẫn kỹ thuật |
| [ ] | đăng ký thuốc bảo vệ thực vật chứa nano | buy | Quy định |
| [ ] | nguyên liệu nano cho thuốc thú y thủy sản: quy định | buy | Quy định |
| [ ] | so sánh nano bạc và ion bạc | ag | Kiến thức khoa học |
| [ ] | thử tương thích nguyên liệu nano trong công thức | buy | Kỹ thuật R&D |
