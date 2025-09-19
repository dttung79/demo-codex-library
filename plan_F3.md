# Feature F3 - User Authentication

## Feature Description (from PR.md)
### 3.2. Hệ Thống Tài Khoản

#### **Đăng nhập và Phân quyền**
* Người dùng có thể đăng nhập bằng email và mật khẩu.
* Hệ thống có hai (2) vai trò chính:
    * **Người đọc:** Quyền truy cập các chức năng dành cho người mượn sách.
    * **Thủ thư:** Quyền truy cập các chức năng quản trị và quản lý sách.

## Related Requirements (from activities.md)
### 1.3. Đăng Nhập

* **Mục tiêu:** Xác thực người dùng và phân quyền truy cập (Người đọc hoặc Thủ thư).

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng:**
        * Người dùng nhập email và mật khẩu vào biểu mẫu đăng nhập.
        * Nhấn nút "Đăng nhập". Nút bị vô hiệu hóa và hiển thị trạng thái đang xử lý.

    2.  **[BACK-END] Xử lý hệ thống:**
        * Frontend gọi hàm `supabase.auth.signInWithPassword({ email, password })` từ thư viện Supabase JS.
        * Supabase xác thực thông tin. Nếu thành công, nó sẽ tạo ra một session và một JSON Web Token (JWT). JWT này được tự động lưu trữ an toàn trong cookies của trình duyệt.
        * Dựa trên thông tin `role` (vai trò) được lưu trong bảng `users` hoặc trong metadata của JWT, hệ thống sẽ điều hướng người dùng đến trang quản trị (nếu là Thủ thư) hoặc trang cá nhân (nếu là Người đọc).

## Summary
* Feature F3 (User Authentication) enables secure login and provides the authentication foundation required by dependent features: F4 (Role-based Access Control), F5 (Book Reservation Workflow), F6 (Book Likes), F7 (Reader Personal Analytics), F8 (Librarian Borrow Management), F9 (Librarian Return Processing), and F10 (Librarian Reporting & Dashboards).

## Implementation Plan
* [x] Step 1: Draft frontend test cases (unit, component, integration, end-to-end) and record them in a CSV file; request user confirmation on the test plan.
* [x] Step 2: Draft backend test cases (unit, integration, end-to-end) and record them in a CSV file; request user confirmation on the test plan.
* [x] Step 3: Prepare database seed scripts based on confirmed test plans.
* [x] Step 4: Implement backend changes for F3 and run backend tests until they pass; update actual results in the test plan.
* [x] Step 5: Implement frontend changes for F3 and run frontend tests until they pass; update actual results in the test plan.

## Step Prompts
* Step 1 Prompt: "Draft a comprehensive frontend test plan for Feature F3 (User Authentication), covering unit, component, integration, and end-to-end tests. Output as CSV with columns: test id, test type, test purpose, input, output expected, output actual (leave blank)."
* Step 2 Prompt: "Create a backend test plan for Feature F3 (User Authentication) with unit, integration, and end-to-end tests. Use CSV format with columns: test id, test type, test purpose, input, output expected, output actual (leave blank)."
* Step 3 Prompt: "Write database seed scripts that provide the test fixtures required by the confirmed frontend and backend test plans for Feature F3."
* Step 4 Prompt: "Implement the backend changes for Feature F3 (User Authentication), execute the planned backend tests until they pass, and update the test plan CSV with actual results."
* Step 5 Prompt: "Implement the frontend changes for Feature F3 (User Authentication), execute the planned frontend tests until they pass, and update the test plan CSV with actual results."
