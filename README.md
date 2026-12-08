# higen-platform
HIGEN Nanomaterials – Website & Enterprise Management System

## Website v1.0
Website công khai B2B của HIGEN. Ngày khởi tạo: 08/12/2026.
- Nano Silver 15.000 ppm
- Nano Berberin 10.000 ppm
- Carbon Quantum Dots (chưa chốt hàm lượng)

## Cấu trúc
- public/index.html: trang chủ responsive
- public/articles.json: danh sách bài đã được phê duyệt (chỉ nội dung công khai)
- public/articles.js: hiển thị và lọc theo chuyên mục
- wrangler.jsonc: Cloudflare Workers Static Assets

## Triển khai lần đầu
Cloudflare Dashboard > Workers & Pages > Create application > kết nối Git repository.
Chọn nanohigen/higen-platform, nhánh main.
Root directory: gốc repository. Build command: node scripts/check.mjs. Deploy command: npx wrangler deploy.
Sau khi triển khai thành công trên workers.dev, vào Settings > Domains & Routes > Add > Custom Domain, nhập nanohigen.com. Kiểm tra HTTPS và điều hướng.
Chỉ thêm www.nanohigen.com nếu cần. Không lưu token hoặc mật khẩu trong GitHub.

## Biên tập
Ba chuyên mục: knowledge (Kiến thức nano), research (Nghiên cứu & ứng dụng), news (Tin HIGEN).
Mỗi bài gồm id duy nhất, category, date (YYYY-MM-DD), title, summary, body (mảng đoạn văn), sources (mảng {title,url}), status: published.
Chỉ thêm nội dung đã duyệt vào public/articles.json; bản thảo và dữ liệu nội bộ không đưa vào repository công khai.
Bài nghiên cứu cần nguồn đáng tin cậy và không suy diễn kết quả. Không đăng CoA chưa hoàn thiện, công thức, dữ liệu khách hàng hay dữ liệu kiểm nghiệm chưa xác minh.

## Quản trị phiên bản
- MASTER_PLAN.md: lộ trình công khai.
- TASKS.md: danh sách nhiệm vụ triển khai.
- DECISIONS.md: quy ước kỹ thuật.
- CHANGELOG.md: lịch sử thay đổi.
- scripts/check.mjs: kiểm tra cấu hình, liên kết, JavaScript và cấu trúc bài viết trước deploy (Node.js).
- public/_headers: bộ tiêu đề bảo mật cơ bản.

## Kiểm thử sau deploy
Mở trang chủ desktop và mobile; kiểm tra liên kết menu, email, điện thoại, ba thẻ sản phẩm, bộ lọc thư viện, 404 và HTTPS.
