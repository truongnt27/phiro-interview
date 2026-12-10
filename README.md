## Hướng dẫn chạy project

### 1. Chạy Mock API

Làm theo hướng dẫn trong [README của Mock Backend](https://github.com/Phiro-An/phiro-mock-backend/blob/main/README.md).

### 2. Build và chạy Frontend bằng Docker

Build Docker image:

```bash
docker build -t phiro-fe-dev .
```

Tạo và chạy container trên cổng 5173 (tuỳ chọn):

```bash
docker run --rm -it -p 5173:5173 --env-file .env phiro-fe-dev
```

### 3. Chạy Unit Tests

```bash
npm run test
```

## Những công việc đã thực hiện

- Đọc và phân tích requirement.
- Viết prompt, xây dựng context cho GitHub Copilot (Requirement.md).
- Review implementation plan, code, UI/UX.
- Thực hiện testing + fix bugs.

## Một số điểm cần làm rõ

- Em/mình làm xong 2/3 ý trong đề bài.
- Em/mình chưa hiểu rõ cách hoạt động của tính năng zoom trong component `ObjectViewer`.
- Phía API hiện đang thiếu API để lấy thông tin job đã tạo. Cần bổ sung thêm endpoint `GET /api/jobs`.
