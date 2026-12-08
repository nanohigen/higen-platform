# higen-platform
HIGEN Nanomaterials – Website & Enterprise Management System

## Website công khai
Website công khai B2B của HIGEN. Ngày khởi tạo: 08/12/2026.
- Nano Silver 15.000 ppm
- Nano Berberin 10.000 ppm
- Carbon Quantum Dots (chưa chốt hàm lượng)

## Cấu trúc
- public/index.html, public/site.css và public/assets/: trang chủ, giao diện và hình minh họa.
- public/articles.json: danh sách bài đã được phê duyệt (chỉ nội dung công khai)
- public/articles.js: hiển thị và lọc theo chuyên mục
- wrangler.jsonc: Cloudflare Workers Static Assets

## Triển khai lần đầu
Cloudflare Dashboard > Workers & Pages > Create application > kết nối Git repository.
Chọn nanohigen/higen-platform, nhánh main.
Root directory: gốc repository. Build command: node scripts/check.mjs. Deploy command: npx wrangler deploy.
Miền production nanohigen.com được khai báo trong wrangler.jsonc. Địa chỉ workers.dev vẫn phục vụ để đối chiếu bản triển khai.
Sau mỗi thay đổi giao diện, kiểm tra trạng thái Ready của đúng commit, HTTPS trên tên miền chính và trang 404.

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
Mở trang chủ ở kích thước máy tính và điện thoại. Kiểm tra các mục điều hướng, liên kết email và điện thoại, ba thẻ sản phẩm, hướng dẫn TDS/SDS/CoA, trang 404 và HTTPS. Bộ lọc thư viện xuất hiện khi có bài đã duyệt.
