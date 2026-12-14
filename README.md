# HIGEN Nano Materials

Website B2B của Công ty TNHH CNSH HIGEN tại [nanohigen.com](https://nanohigen.com/). Danh mục gồm Nano Silver 15.000 ppm và Carbon Quantum Dots.

## Đăng bài tiếng Việt và tiếng Anh

| Độc giả | Trang chuyên mục | Đường dẫn mỗi bài |
| --- | --- | --- |
| Việt Nam | `/thu-vien/` | `/thu-vien/{id}/` |
| Quốc tế, tiếng Anh | `/en/insights/` | `/en/insights/{id}/` |

1. Biên tập và duyệt nội dung trong không gian riêng của HIGEN. Kho GitHub này công khai, bao gồm cả các nhánh và lịch sử commit.
2. Thêm cả hai bản Việt và Anh đã duyệt trong cùng một lần cập nhật vào [content/articles.json](content/articles.json). Mỗi phiên bản ngôn ngữ là một mục. Các trường được mô tả dưới đây.
3. Chạy `node scripts/check.mjs`. Sau khi thay đổi vào `main`, Cloudflare dựng trang chuyên mục, trang riêng cho từng bài và [sitemap](https://nanohigen.com/sitemap.xml).
4. Mở URL của bài trên miền chính. Đối chiếu tiêu đề, nội dung, liên kết nguồn và nút chuyển ngôn ngữ.

| Trường | Nội dung |
| --- | --- |
| `lang` | Bắt buộc. Dùng `vi` cho bản tiếng Việt và `en` cho bản tiếng Anh. |
| `id` | Phần cuối URL dùng chữ thường không dấu, số và dấu gạch nối. Giữ ổn định sau khi xuất bản. |
| `translationKey` | Khóa chung cho hai phiên bản của cùng một bài. Dùng chữ thường không dấu, số và dấu gạch nối. Bắt buộc. Mỗi khóa có đúng một bản Việt và một bản Anh. |
| `series` | `ag` cho nano bạc, `cqd` cho chấm lượng tử carbon hoặc `buy` cho thu mua và kiểm tra nguyên liệu. Hai bản cùng chủ đề dùng cùng nhóm. |
| `category` | `knowledge` cho kiến thức, `research` cho nghiên cứu và ứng dụng, `news` cho tin HIGEN. |
| `date` | Ngày xuất bản theo dạng `YYYY-MM-DD`. |
| `title`, `summary`, `body` | Tiêu đề, tóm tắt riêng cho ngôn ngữ đang đăng và nội dung dưới dạng mảng đoạn văn. |
| `seoTitle` | Tùy chọn. Tiêu đề hiển thị trên Google (thẻ `<title>`), tối đa 60 ký tự. Khi bỏ trống, bản dựng lấy phần `title` trước dấu `:` hoặc `?` đầu tiên, hoặc cắt `title` ở 60 ký tự. Nên điền khi cách cắt tự động bị cụt nghĩa. H1 của bài luôn là `title` đầy đủ. |
| `sources` | Mảng đối tượng với `title` và `url` HTTPS. Bài nghiên cứu cần ít nhất một nguồn công khai. |
| `status` | `published` cho phiên bản đã duyệt. |
| `updated` | Tùy chọn. Ngày cập nhật nội dung `YYYY-MM-DD`, không sớm hơn `date`. Dùng cho `lastmod` trong sitemap và `dateModified`. |

Trong `body`, đoạn bắt đầu bằng `## ` được dựng thành tiêu đề mục (H2) của bài. Khi nhắc tới bài khác bằng tiêu đề đặt trong ngoặc kép, ví dụ `bài "Carbon dots trong nông nghiệp: ứng dụng, bằng chứng nghiên cứu và giới hạn"`, bản dựng tự biến tiêu đề đó thành liên kết nếu khớp nguyên văn `title` của một bài cùng ngôn ngữ.

Gộp chủ đề: thêm `mergedInto` (translationKey của bài chính) vào cả bản Việt và Anh của chủ đề bị gộp. URL cũ không còn trang riêng mà chuyển hướng 301 sang bài chính; bản dựng tự thêm các dòng này vào `dist/_redirects` sau các dòng viết tay trong `public/_redirects`. Bài bị gộp bị loại khỏi thư viện, sitemap và danh sách liên quan; `relatedId` hoặc tiêu đề trích dẫn trỏ tới bài bị gộp được chuyển sang bài chính.

## Trang sản phẩm

`content/products.json` chứa nội dung công khai đã duyệt của ba nguyên liệu, gồm bản Việt và Anh. Bản dựng tạo `/san-pham/`, `/en/materials/` và một trang cho mỗi nguyên liệu. Chỉ đưa vào tệp này thông số chủ sở hữu đã duyệt công khai.

## Lịch SEO hằng ngày

[content/seo-plan.md](content/seo-plan.md) là hàng đợi chủ đề theo từ khóa. Mỗi ngày một chủ đề được viết thành cặp Việt–Anh, hoặc một chủ đề cũ ngắn được viết lại sâu hơn và ghi ngày `updated`.

Mỗi chủ đề xuất bản đồng thời bằng tiếng Việt và tiếng Anh, tạo hai URL. Bộ kiểm tra yêu cầu đủ hai bản cùng `translationKey`. Website tự liên kết chúng và khai báo `hreflang` hai chiều. Có thể gom nhiều cặp bài vào cùng một lần triển khai.

## Hồ sơ khách hàng yêu cầu

Khách dùng nút **Yêu cầu hồ sơ** ở thẻ sản phẩm để gửi email đến HIGEN. HIGEN đối chiếu nguyên liệu, mã lô khi cần và gửi tài liệu trực tiếp cho khách. TDS, SDS, TCCS, CoA, công thức, kết quả kiểm nghiệm, bản thảo và thông tin khách hàng được lưu trong hệ thống riêng. Trên website chỉ sử dụng logo, hình minh họa và nội dung đã duyệt để công khai.

## Thông tin pháp nhân

`content/business.json` giữ tên pháp nhân, địa chỉ và mã số thuế. `showLegalInfo` đang là `false` theo yêu cầu tạm ẩn ngày 2026-12-11, nên các thông tin này không xuất hiện trên website hay JSON-LD, và bài viết mới không được chèn chúng. Đổi thành `true` để hiển thị lại. Trong `public/index.html`, nội dung giữa `<!--legal-->…<!--/legal-->` chỉ hiện khi bật, giữa `<!--nolegal-->…<!--/nolegal-->` chỉ hiện khi tắt.

## Cấu trúc và triển khai

- `public/index.html`, `public/site.css`, `public/assets/` chứa trang chủ, giao diện và hình ảnh.
- `content/articles.json` chứa nội dung bài đã duyệt. `scripts/editorial.mjs` dựng hai chuyên mục và các trang bài viết thành HTML tĩnh.
- `scripts/check.mjs` kiểm tra ba thẻ sản phẩm, ngôn ngữ, nguồn tham khảo, liên kết, sau đó xuất danh sách tệp được phép phục vụ vào `dist/`.
- `wrangler.jsonc` cấu hình Worker `higen-platform` cho tên miền `nanohigen.com`. Cloudflare Workers Builds theo dõi nhánh `main`. Lệnh kiểm tra là `node scripts/check.mjs`, lệnh triển khai là `npx wrangler deploy`.
- [TASKS.md](TASKS.md), [MASTER_PLAN.md](MASTER_PLAN.md), [DECISIONS.md](DECISIONS.md) và [CHANGELOG.md](CHANGELOG.md) lưu ưu tiên hằng ngày, lộ trình, quyết định và các bản phát hành.
