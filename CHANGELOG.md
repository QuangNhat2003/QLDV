# Nhật ký thay đổi

## 1.1 – 18/11/2026
- Khắc phục script tạo/cập nhật tài khoản quản trị; kiểm tra mật khẩu tối thiểu 14 ký tự và băm Argon2id.
- Mở rộng hồ sơ đoàn viên: thông tin liên hệ, chức vụ, ghi chú, ngày vào Đoàn và chi đoàn.
- Bổ sung giao diện cập nhật hồ sơ đoàn viên và quản lý hoạt động (tạo/sửa/xóa theo quyền).
- Bổ sung quản trị tài khoản: tạo, gán vai trò/chi đoàn, khóa/mở khóa, đổi mật khẩu.
- Bổ sung báo cáo thống kê theo chi đoàn và xuất CSV UTF-8 dùng được với Excel.
- Thêm các bảng dữ liệu nền tảng cho BCH chi đoàn, điểm danh, đánh giá, khen thưởng/kỷ luật và văn bản.
- Thêm migration `backend/database/migration_v1_1.sql`.

## Giới hạn
- Chưa có UI nghiệp vụ cho BCH, điểm danh, đánh giá, khen thưởng/kỷ luật, văn bản.
- Chưa triển khai phân vùng dữ liệu thực thi theo chi đoàn cho từng tài khoản; trường chi đoàn trên tài khoản hiện mới là metadata gán phạm vi dự kiến.
- Chưa có quy trình backup/restore, kiểm thử tải, kiểm thử bảo mật hoặc phê duyệt triển khai nội bộ.
- Chưa chạy được frontend build trong môi trường tạo gói do cài dependency bị timeout; backend JavaScript đã qua `node --check`.

## 1.2.0 - 2026-11-18
- Dashboard statistic cards remain clickable and navigate to the related section.
- Chi đoàn secretary accounts are scoped to their assigned chi đoàn for members, chi đoàn data, activities, attachments, summaries and exports; the scope is enforced in backend queries.
- The system-account menu and user-management API remain admin-only.
- Admin creates and assigns activities to a specific chi đoàn. Chi đoàn accounts receive assigned activities, update progress/results, upload supporting files and submit the report for confirmation.
- Admin can confirm submitted activity results or request supplementation with a note.
- Activity exports support filtering by chi đoàn and include start date, end date, implementation status and confirmation status.
- Completing an activity requires an end date.
- Added `backend/database/migration_v1_3.sql` for the activity confirmation workflow.

## v1.3 – Sửa quy trình hoạt động và giao diện
- Khắc phục lỗi upload minh chứng khi bảng `activity_documents` dùng `stored_path` hoặc `storage_name`.
- Chặn Bí thư chi đoàn sửa hoạt động/tải file sau khi hoạt động Hoàn thành đã được Admin xác nhận.
- Bổ sung thao tác Admin mở lại hoạt động; sau khi mở lại, chi đoàn được cập nhật và gửi lại.
- Bổ sung các tab Đang thực hiện, Chờ xác nhận, Hoàn thành và (Admin) Tất cả.
- Sửa bố cục thông tin tài khoản ở sidebar và trạng thái Hệ thống nội bộ/avatar trên topbar.

## v1.4 – Chia sẻ dữ liệu giữa các chi đoàn
- Bỏ giới hạn lọc dữ liệu theo chi_doan_id đối với tài khoản Bí thư chi đoàn: các chi đoàn xem được danh sách đoàn viên, hoạt động, hồ sơ và báo cáo của nhau.
- Danh sách chi đoàn hiển thị đầy đủ với mọi tài khoản đã đăng nhập.
- Trang Quản lý đoàn viên có bộ lọc chi đoàn; Admin có thể chọn một chi đoàn để xem danh sách đoàn viên tương ứng.
- Từ trang Quản lý chi đoàn, nhấn vào một chi đoàn để chuyển sang danh sách đoàn viên đã lọc theo chi đoàn đó.
- Giữ nguyên việc Admin là tài khoản duy nhất được quản lý tài khoản hệ thống; quy trình Admin giao hoạt động và xác nhận kết quả vẫn được giữ.

## v1.5 - Fix workflow, filters and audit logs
- Fixed member chi-doan selector callback and added live search debounce.
- Added chi-doan filter to activities; activities remain visible to both unit accounts. Admin assignment requires explicit chi-doan.
- Enforced review completion only when status is Hoàn thành and end_date is present; Admin can reopen only previously confirmed completed activities.
- Removed account lock/update endpoint and lock action from Admin account page; page is read/create only.
- Added daily JSONL audit files under backend/logs plus Admin audit page and file download endpoint.

## v1.6 – Phân quyền tách biệt theo chi đoàn và quản lý tài khoản
- Chỉ tài khoản `admin` được xem dữ liệu tổng hợp/toàn bộ chi đoàn.
- Tài khoản không phải admin chỉ xem dashboard, đoàn viên, hoạt động, báo cáo và danh sách chi đoàn thuộc `chiDoanId` được gán.
- Backend kiểm tra phạm vi ở API đoàn viên, hoạt động, tài liệu, báo cáo, dashboard và chi đoàn; không dựa riêng vào ẩn giao diện.
- Admin có thể tạo, sửa, xóa tài khoản; bảng tài khoản bỏ cột trạng thái và thay bằng thao tác.
- Bảo vệ xóa tài khoản đang đăng nhập và tài khoản Admin cuối cùng.
- Không thay đổi cấu trúc database nên không cần migration mới.

## 1.7
- Ẩn bộ lọc chi đoàn ở trang Hoạt động Đoàn đối với tài khoản chi đoàn; chỉ Admin còn bộ lọc.
- Thêm tab Yêu cầu bổ sung và tách logic lọc các tab để một hoạt động chỉ xuất hiện trong một tab.
- Bắt buộc có tối thiểu một file minh chứng trước khi backend chấp nhận báo cáo của chi đoàn.
- Frontend tải file trước khi gửi cập nhật báo cáo để backend kiểm tra được file.

## V2.1
- Tổng quan: 5 hoạt động theo ngày tổ chức giảm dần, giới hạn theo quyền hiện tại.
- Tab Dự kiến, bộ đếm theo chi đoàn, tự chuyển tab sau khi Admin lưu dự kiến.
- Không thay đổi database so với V2.0.

## V3.0 — Giai đoạn 1
- Hoàn thiện hồ sơ và CSV đoàn viên; quản lý BCH và nhiệm kỳ; phân loại hoạt động. Xem HUONG-DAN-V3.0-GIAI-DOAN-1.txt.

## V3.0 — Giai đoạn 2
- Giới hạn trạng thái mới còn Đang sinh hoạt, Chuyển sinh hoạt; giữ dữ liệu lịch sử.
- Menu Quá trình sinh hoạt, điểm danh hoạt động, chuyển sinh hoạt có duyệt, lịch sử cá nhân.
- Migration phase2 gồm bổ sung phase1 còn thiếu.

## V3.0 giai đoạn 2 Fix 2
- Chỉ tạo yêu cầu chuyển chi đoàn nội bộ bởi tài khoản quản lý chi đoàn; Admin duyệt/từ chối.
- BCH chuyển sang khung nội tuyến responsive.
- Giữ lịch sử và schema cũ.

## V3.0 – Giai đoạn 3
- Admin chuyển Chi đoàn trực tiếp, vẫn duyệt/từ chối yêu cầu của User.
- Rèn luyện: chương trình theo năm, tiêu chí cấu hình, đăng ký, kết quả, minh chứng, xác nhận và thống kê.
- Migration phase3 bổ sung 5 bảng; không xóa dữ liệu cũ.

## V3.0 – Giai đoạn 4
- Thêm kỳ đánh giá, đánh giá đoàn viên/Chi đoàn và quy trình xác nhận, trả về, mở lại, đóng kỳ; phân quyền theo Chi đoàn.
- Hiển thị dữ liệu điểm danh và rèn luyện tham khảo; không tự động xếp loại.
- Báo cáo theo tháng/quý/năm, kỳ đánh giá, Chi đoàn; xuất CSV tổng hợp và chi tiết; thêm chỉ số Dashboard.
- Migration phase4 tạo ba bảng mới, giữ nguyên bảng member_evaluations cũ; không đổi nghiệp vụ chuyển Chi đoàn của giai đoạn 3.

## V3.0 Giai đoạn 4 Fix 1
- Dashboard biểu đồ theo khoảng ngày; bỏ mã đoàn viên trong form và CSV mẫu; migration BCH note; bảo vệ tài khoản Admin; hiện/ẩn mật khẩu.

## Giai đoạn 4 Fix 2
- Tooltip biểu đồ công tác Đoàn.
- Đồng bộ chức vụ BCH theo nhiệm kỳ; bổ sung SQL đồng bộ hồ sơ cũ.

## V3.0 – Giai đoạn 4 Fix 4
- Hồ sơ đoàn viên theo mẫu PK02, 12 cột database mới; giữ các cột cũ.
- Thêm nhập XLSX và mẫu Excel trống, cập nhật mẫu CSV và xuất danh sách.
- Tách cấp bậc/chức vụ công tác khỏi chức vụ BCH; bảng cuộn ngang, nhóm tiêu đề theo mẫu.

## V3.0 Phase 4 Fix 5
- Chuẩn hóa ô thiếu thông tin trong danh sách đoàn viên và CSV xuất; hỗ trợ nhập lại CSV có chữ Không ở cột ngày.

## V3.0 Phase 4 Fix 6
- Excel-only template download; batch activity assignment with independent unit records; bulk training registration.

## Fix 7
- Giao chung toàn bộ Chi đoàn; chuyển nút xuất đoàn viên và áp dụng bộ lọc; tích hợp mẫu Excel dropdown.
