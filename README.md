# QLĐV – CSCĐ | Source phát triển phiên bản 1.2

Ứng dụng web mẫu để nghiên cứu quy trình quản lý đoàn viên và công tác Đoàn. Source sử dụng dữ liệu giả lập; chưa phải hệ thống đã được thẩm định hoặc phê duyệt để xử lý dữ liệu thật.

## Chức năng hiện có

- Đăng nhập bằng session lưu trong MySQL.
- Phân quyền cơ bản: `admin`, `secretary`, `unit_secretary`, `member`.
- Dashboard thống kê số đoàn viên, chi đoàn, hoạt động.
- Quản lý danh sách đoàn viên: xem, tìm kiếm, thêm, cập nhật qua API; thao tác chuyển trạng thái thay vì xóa vật lý.
- Quản lý chi đoàn: xem và thêm.
- Quản lý hoạt động theo quy trình: admin giao hoạt động cho chi đoàn; chi đoàn cập nhật tiến độ, tải tài liệu minh chứng và gửi kết quả để admin xác nhận hoặc yêu cầu bổ sung.
- Hồ sơ đoàn viên mở rộng: điện thoại, email, chức vụ, ghi chú, ngày vào Đoàn và phân chi đoàn; hỗ trợ cập nhật hồ sơ trên giao diện.
- Quản lý tài khoản (admin): tạo tài khoản, gán vai trò/chi đoàn, khóa hoặc mở khóa.
- Báo cáo tổng hợp theo chi đoàn, trạng thái đoàn viên và hoạt động; xuất danh sách đoàn viên và tình hình hoạt động CSV tương thích Excel, có thể lọc hoạt động theo chi đoàn.
- Bổ sung cấu trúc dữ liệu cho BCH chi đoàn, điểm danh hoạt động, đánh giá, khen thưởng/kỷ luật và văn bản (các bảng nền tảng; giao diện nghiệp vụ các phân hệ này tiếp tục phát triển ở các bản sau).
- Nhật ký một số thao tác thay đổi.
- Mật khẩu băm Argon2id; truy vấn SQL tham số hóa; cookie HttpOnly/SameSite; giới hạn kích thước JSON.

## Yêu cầu môi trường

- Windows 10/11 hoặc Linux để phát triển.
- Node.js 20 LTS trở lên và npm.
- Docker Desktop (để chạy MySQL mẫu) hoặc MySQL 8 cài riêng.

## Cài đặt trên Windows

1. Cài Node.js LTS và Docker Desktop.
2. Sao chép file `.env.example` ở thư mục gốc thành `.env`; sao chép `backend/.env.example` thành `backend/.env`.
3. Thay các giá trị `CHANGE_ME...` trong cả hai file bằng mật khẩu/secret ngẫu nhiên mạnh. Đặt `DB_PASSWORD` giống nhau ở file gốc và `backend/.env`. `SESSION_SECRET` nên có ít nhất 32 ký tự ngẫu nhiên; mật khẩu admin nên từ 14 ký tự trở lên. Không gửi file `.env` cho người khác và không đưa lên Git.
4. Mở terminal tại thư mục gốc dự án và chạy:

   ```powershell
   docker compose up -d mysql
   ```

   Compose chỉ bind cổng MySQL vào `127.0.0.1:3307`, không mở cổng DB ra mạng LAN. Nếu bạn đã có MySQL cục bộ, có thể bỏ Docker và sửa `DB_HOST`, `DB_PORT` tương ứng.

5. Sau khi MySQL đã khởi tạo lần đầu, chạy migration mở rộng theo thứ tự. Nếu bạn đã chạy migration v1.1 và v1.2 thì chỉ cần chạy v1.3:

   ```powershell
   $env:MYSQL_ROOT_PASSWORD = "MAT_KHAU_ROOT_BAN_DA_TU_DAT"
   Get-Content -Raw .\backend\database\migration_v1_1.sql | docker exec -i qldv-cscd-mysql-dev mysql -uroot -p"$env:MYSQL_ROOT_PASSWORD" qldv_cscd
   Get-Content -Raw .\backend\database\migration_v1_2.sql | docker exec -i qldv-cscd-mysql-dev mysql -uroot -p"$env:MYSQL_ROOT_PASSWORD" qldv_cscd
   Get-Content -Raw .\backend\database\migration_v1_3.sql | docker exec -i qldv-cscd-mysql-dev mysql -uroot -p"$env:MYSQL_ROOT_PASSWORD" qldv_cscd
   ```

   Nếu PowerShell không chuyển hướng được file SQL theo cách trên, dùng MySQL Workbench để mở và chạy `backend/database/migration_v1_1.sql`. Migration chỉ chạy một lần trên database hiện hữu.

6. Cài và chạy backend:

   ```powershell
   cd backend
   npm install
   npm run seed
   npm run dev
   ```

7. Mở terminal thứ hai:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

8. Truy cập địa chỉ Vite hiển thị trong terminal (mặc định `http://127.0.0.1:5173`). Đăng nhập bằng `ADMIN_USERNAME` và `ADMIN_PASSWORD` bạn đã tự đặt trong `backend/.env`.

## Cài đặt nhanh bằng PowerShell

Các lệnh trên nên chạy lần lượt để dễ xác định lỗi. Không có tài khoản/mật khẩu mặc định được nhúng trong source.

## Lưu ý quan trọng về bảo mật

- Chỉ dùng dữ liệu giả lập trong môi trường phát triển.
- Bản dev mặc định chỉ lắng nghe trên loopback (`127.0.0.1`); không đổi sang `0.0.0.0`, không mở firewall/port forwarding và không đưa máy lên Internet.
- `docker-compose.yml` chỉ dành cho MySQL phát triển trên máy cá nhân. Chưa có cấu hình triển khai production, TLS termination, hardening hệ điều hành, giám sát tập trung hay quy trình sao lưu được nghiệm thu.
- Cấu hình `APP_ORIGIN` trong `backend/.env` phải khớp chính xác origin frontend; mặc định là `http://127.0.0.1:5173`.
- Trước khi sử dụng trên mạng của đơn vị hoặc đưa dữ liệu thật vào, cần được cấp có thẩm quyền và bộ phận chuyên trách phê duyệt: phân loại dữ liệu, hạ tầng, phân vùng mạng, kiểm soát truy cập, mã hóa, backup, logging, kiểm thử bảo mật và quy trình vận hành.
- Không lưu dữ liệu thuộc bí mật nhà nước hoặc dữ liệu nhạy cảm trong bản mẫu này. Không kết nối dịch vụ AI/đám mây công cộng với dữ liệu nội bộ.

## API chính

- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/health`
- `GET /api/overview`
- `GET /api/members?q=`
- `POST /api/members`
- `PUT /api/members/:id`
- `DELETE /api/members/:id` (thực tế chỉ chuyển trạng thái, không xóa vật lý)
- `GET /api/chi-doans`, `POST /api/chi-doans`
- `GET /api/activities`, `POST /api/activities`, `PUT/DELETE /api/activities/:id`
- `GET /api/users`, `POST /api/users`, `PUT /api/users/:id` (admin)
- `GET /api/reports/summary`, `GET /api/reports/members.csv`, `GET /api/reports/activities.csv?chi_doan_id=`
- `POST /api/activities/:id/review` (admin xác nhận hoặc yêu cầu bổ sung)
- `POST /api/activities/:id/documents` và `GET /api/activities/:id/documents/:docId`

## Phân quyền mặc định trong source

- `admin`: quản trị, tạo/cập nhật/ngừng hồ sơ.
- `secretary`: quản lý dữ liệu đoàn viên, chi đoàn và hoạt động.
- `unit_secretary`: toàn quyền nghiệp vụ trong phạm vi chi đoàn được gán đối với hồ sơ đoàn viên; tiếp nhận hoạt động được giao, cập nhật tiến độ/kết quả và tải tài liệu minh chứng. Không được xem dữ liệu chi đoàn khác hoặc quản lý tài khoản hệ thống.
- `admin`: quản trị tài khoản; giao hoạt động cho chi đoàn; xem báo cáo toàn đơn vị; xác nhận hoặc yêu cầu bổ sung kết quả hoạt động.
- `member`: xem các dữ liệu được API hiện tại cho phép.

Đây là phân quyền nền tảng để phát triển tiếp; cần bổ sung giới hạn dữ liệu theo chi đoàn, quản lý tài khoản, quy trình phê duyệt và quyền xuất báo cáo trước khi vận hành thực tế.

## Nâng cấp 1.2 – phạm vi chi đoàn và tài liệu hoạt động

- Chạy `backend/database/migration_v1_2.sql` trên database `qldv_cscd` hiện có (MySQL 8.0). Migration không xóa dữ liệu và có kiểm tra cột/khóa ngoại trước khi bổ sung.
- Gán `chi_doan_id` cho từng tài khoản `unit_secretary` trong mục Tài khoản hệ thống. Nếu tài khoản chưa được gán chi đoàn, API từ chối truy cập dữ liệu nghiệp vụ.
- Hồ sơ đoàn viên, hoạt động, dashboard, thống kê và xuất CSV được lọc theo chi đoàn ở backend. Hoạt động mới của Bí thư chi đoàn tự gắn với chi đoàn được giao.
- Hoạt động có thể đính kèm một tệp PDF/Word/Excel/PNG/JPG tối đa 8 MB trong biểu mẫu tạo/cập nhật. Tệp lưu ở thư mục riêng `backend/private-uploads`, không phục vụ công khai.
- Hoạt động cũ có `chi_doan_id` NULL không hiển thị cho tài khoản Bí thư chi đoàn cho đến khi quản trị viên/Bí thư Đoàn cơ sở xác định và gán đúng chi đoàn. Không tự động gán vì không thể suy đoán dữ liệu thuộc đơn vị nào.
- Báo cáo có thêm xuất danh sách hoạt động Đoàn CSV mở được bằng Excel.
- Các bảng nền cho BCH, điểm danh, đánh giá, khen thưởng/kỷ luật và văn bản đã có; giao diện/API nghiệp vụ đầy đủ của các phân hệ này vẫn cần triển khai tiếp, không được xem là đã hoàn thành trong bản này.

## Nâng cấp v1.5
1. Sao lưu database `qldv_cscd` trước khi cập nhật.
2. Chạy `backend/database/migration_v1_5.sql` để bổ sung vai trò và chi đoàn vào bảng `audit_logs`.
3. Cập nhật source v1.5, giữ nguyên `backend/.env` và thư mục `backend/private-uploads`.
4. Trong `backend/.env`, có thể đặt `AUDIT_LOG_DIR=./logs` (mặc định là `./logs`).
5. Khởi động lại backend và frontend. Nhật ký file được ghi tại `backend/logs/audit-YYYY-MM-DD.jsonl`; Admin có thể xem nhật ký trong trang **Nhật ký thao tác** và tải file theo ngày.

Lưu ý phân quyền hoạt động: cả hai tài khoản chi đoàn xem được tất cả hoạt động, nhưng chỉ chi đoàn được giao hoạt động mới được cập nhật/gửi minh chứng. Admin có thể giao, xác nhận và mở lại hoạt động.
