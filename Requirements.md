# Đề bài chi tiết

## 1. Trang hiển thị toàn bộ catalog cho 10.000 sản phẩm

a. Tự chọn cách hiển thị trên trình duyệt web, tuy nhiên phải hiện đủ ít nhất 10 sản phẩm khi xem trên màn hình PC.

b. Từ trang Catalog, có yếu tố dẫn hướng đến trang thông tin chi tiết sản phẩm theo đường dẫn trong API doc.

c. Mục tiêu tối thiểu:

- Infinite scrolling (cuộn trang vô hạn).
- Thanh tìm kiếm theo tên sản phẩm.
- Lazy Loading.

## 2. Trang hiển thị thông tin chi tiết của sản phẩm

a. Chức năng xoay sản phẩm 360°, hình ảnh sản phẩm tải trong đường dẫn theo file đính kèm (frames).

b. Tạo nút kích hoạt long-running job của backend thông qua API endpoint trong API doc trên trang. Giả lập việc người dùng gửi yêu cầu kích hoạt chu trình cần thời gian xử lý từ trang hiển thị thông tin.

c. Có yếu tố để dẫn sang trang hiển thị trạng thái của các job.

d. Mục tiêu tối thiểu:

- Sản phẩm đầy đủ các góc xoay.
- Hiển thị nhanh việc tạo job đã được backend tiếp nhận.
- Sau khi kích hoạt, nút nhấn cần disable cho đến khi có tín hiệu đã tiếp nhận từ backend.

## 3. Yêu cầu khác

- Bảng màu, cách hiển thị và layout cần phù hợp với khách hàng kinh doanh nội thất quốc tế.
- Giao diện cần phải hoạt động mượt mà trên cả PC, Tablet, Mobile.
- Có cả phần test của frontend.

---

# Phía API

**baseURL =** `http://localhost:8000`

## Các endpoints

| Endpoint                                             | Chức năng                                                                 |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| `GET /api/assets?cursor=&limit=&project=&status=&q=` | Trả về một trang assets, sắp xếp mới nhất trước, kèm next_cursor và total |
| `GET /api/products/{asset_id}/frames`                | Trả về 36 frame của chế độ xem 360° của một asset                         |
| `POST /api/jobs`                                     | Khởi tạo một job chạy lâu được mô phỏng (khoảng 60 giây)                  |
| `GET /api/jobs/{job_id}`                             | Lấy trạng thái và tiến độ của một job                                     |
| `POST /api/jobs/{job_id}/cancel`                     | Hủy một job đang chờ hoặc đang chạy                                       |
| `GET /api/jobs/{job_id}/events`                      | Trạng thái job dưới dạng Server-Sent Events                               |
| `GET /img/...`                                       | Trả về hình ảnh (URL được cung cấp trong response của API)                |

## Những điều frontend cần xử lý

- **Phân trang bằng next_cursor.** Mỗi trang trả về next_cursor, giống như một dấu trang (bookmark) cho trang tiếp theo. Gửi lại giá trị này qua `?cursor=` để lấy trang tiếp theo; không sửa và không tự tạo cursor. Giữ nguyên các bộ lọc: khi bộ lọc hoặc từ khóa tìm kiếm thay đổi, hãy bắt đầu lại mà không gửi cursor. `next_cursor: null` nghĩa là không còn trang nào nữa.
- **Response chậm.** Thêm `?delay=<ms>` vào bất kỳ request `/api` nào để mô phỏng độ trễ.
- **Giới hạn tốc độ request (Rate limit):** 120 request mỗi phút trên mỗi IP đối với `/api/*`. Khi vượt giới hạn, API trả về lỗi 429 cùng header Retry-After (số giây). Request hình ảnh không bị giới hạn.
- **Định dạng lỗi** luôn có dạng `{"error": {"code": "...", "message": "..."}}`.
- **Hình ảnh** được trình duyệt cache trong một năm; mỗi asset và frame đều có URL riêng.

---

# Technical Requirements

## 1. Tech Stack

- React + TypeScript.
- Tailwind CSS for styling.
- shadcn/ui for reusable UI components.
- Redux Toolkit for global state management.

## 2. Design System & Theming

- Define all colors using centralized theme tokens.
- Use CSS variables and semantic design tokens (e.g., `background`, `foreground`, `primary`, `secondary`, `border`, `muted`).
- Avoid hardcoded color values directly in components.
- Ensure the UI supports future theme customization.

## 3. Code Organization

- Each React component must be placed in its own file.
- Separate custom hooks into dedicated files.
- Keep shared constants in `constants.ts`.
- Keep reusable pure utility functions in `helpers.ts`.
- Separate Redux slices, selectors, and store configuration into dedicated files.
- Follow a feature-based folder structure.
- Avoid unnecessary code duplication and keep components focused on a single responsibility.

## 4. State Management

- Use local React state for component-specific UI state.
- Use Redux Toolkit only for shared application state.
- Avoid storing derived or redundant state in Redux.
- Keep business logic separate from presentation components.

## 5. Testing

- Write unit tests for individual modules, including components, hooks, reducers, selectors, and utility functions where applicable.
- Prioritize testing business logic and user interactions.
- Avoid unnecessary snapshot tests.
- Ensure tests cover important edge cases.

## 6. Code Quality

- Use strict TypeScript typing.
- Avoid `any` unless absolutely necessary.
- Follow consistent naming conventions.
- Avoid over-engineering and unnecessary abstractions.
- Keep the implementation modular, readable, and maintainable.
