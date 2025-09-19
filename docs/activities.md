# Activities Document: Luồng Hoạt Động Ứng Dụng Thư Viện

**Phiên bản:** 1.0

**Ngày:** 16/09/2025

**Mô tả:** Tài liệu này mô tả chi tiết cách thức hoạt động của từng chức năng, từ hành động của người dùng trên giao diện (Frontend) đến các bước xử lý logic ở máy chủ (Backend).

---

## 1. Chức Năng Chung

### 1.1. Duyệt Sách theo Catalog

* **Mục tiêu:** Cho phép người dùng xem danh sách các cuốn sách có trong thư viện một cách trực quan.

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng:**
        * Người dùng nhấn vào mục "Danh mục" hoặc một thể loại cụ thể (ví dụ: "Văn học") trên thanh điều hướng.
        * Giao diện hiển thị một chỉ báo tải (loading spinner) trong khi chờ dữ liệu.
        * Dữ liệu sách được hiển thị dưới dạng lưới (grid) hoặc danh sách (list), bao gồm ảnh bìa, tên sách, tác giả và trạng thái ("Còn sách", "Hết sách").

    2.  **[BACK-END] Xử lý hệ thống (Next.js & Supabase):**
        * Một Server Component của Next.js được kích hoạt khi người dùng truy cập trang.
        * Hệ thống gọi đến Supabase client để thực hiện một truy vấn `SELECT` tới bảng `books`.
        * Ví dụ: `supabase.from('books').select('id, title, author, cover_image_url, available_copies').limit(20)`. Có thể có thêm điều kiện `WHERE` nếu người dùng lọc theo thể loại.
        * Cơ sở dữ liệu Supabase trả về một mảng các đối tượng sách dưới dạng JSON.
        * Next.js Server Component render HTML tĩnh từ dữ liệu này và gửi về cho trình duyệt của người dùng.

### 1.2. Tìm Kiếm Sách

* **Mục tiêu:** Cho phép người dùng tìm kiếm sách nhanh chóng dựa trên các tiêu chí.

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng:**
        * Người dùng nhập từ khóa (ví dụ: "Lược sử loài người") vào ô tìm kiếm.
        * Người dùng nhấn phím "Enter" hoặc nhấp vào nút tìm kiếm.
        * Ứng dụng điều hướng đến trang kết quả tìm kiếm và hiển thị chỉ báo tải.

    2.  **[BACK-END] Xử lý hệ thống:**
        * Yêu cầu được gửi đến backend với tham số truy vấn (query parameter), ví dụ: `/search?q=Lược%20sử%20loài%20người`.
        * Backend nhận từ khóa, làm sạch dữ liệu đầu vào để tránh các lỗ hổng bảo mật (ví dụ: SQL Injection).
        * Hệ thống xây dựng một truy vấn Supabase phức tạp hơn, sử dụng `ilike` để tìm kiếm không phân biệt hoa thường trên nhiều trường.
        * Ví dụ: `supabase.from('books').select('*').or(`title.ilike.%${query}%,author.ilike.%${query}%`)`.
        * Kết quả tìm kiếm được trả về cho Frontend để hiển thị.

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

---

## 2. Chức Năng Của Người Đọc

### 2.1. Đăng Ký Giữ Chỗ Sách

* **Mục tiêu:** Cho phép người đọc đặt trước một cuốn sách đang được người khác mượn.

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng:**
        * Người dùng đã đăng nhập xem chi tiết một cuốn sách có trạng thái "Hết sách".
        * Nút "Giữ chỗ" sẽ hiển thị. Người dùng nhấp vào nút này.
        * Một thông báo xác nhận hiện ra. Người dùng đồng ý. Giao diện hiển thị thông báo thành công hoặc lỗi.

    2.  **[BACK-END] Xử lý hệ thống:**
        * Frontend gửi một yêu cầu `POST` đến một API Route được bảo vệ (ví dụ: `/api/reservations`) với ID của cuốn sách.
        * Backend xác thực JWT của người dùng để lấy `user_id`.
        * **Thực hiện kiểm tra logic nghiệp vụ:**
            a. Truy vấn bảng `reservations` để đếm số sách người dùng này đang giữ chỗ. Nếu `count >= 3`, trả về lỗi "Đã đạt giới hạn giữ chỗ".
            b. Truy vấn bảng `books` để đảm bảo `available_copies <= 0`.
        * Nếu tất cả điều kiện hợp lệ, hệ thống `INSERT` một bản ghi mới vào bảng `reservations` với `user_id`, `book_id`, `status = 'active'`, và `expires_at` là thời gian hiện tại + 24 giờ.
        * Trả về phản hồi thành công cho Frontend.

### 2.2. Xem Thống Kê Cá Nhân

* **Mục tiêu:** Cung cấp cho người đọc cái nhìn tổng quan về lịch sử đọc của mình.

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng:**
        * Người dùng truy cập vào trang "Tài khoản của tôi" hoặc "Lịch sử mượn".
        * Giao diện hiển thị danh sách các sách đã mượn, đang mượn và các thống kê trực quan (ví dụ: biểu đồ thể loại yêu thích).

    2.  **[BACK-END] Xử lý hệ thống:**
        * Backend xác thực người dùng và lấy `user_id`.
        * Hệ thống thực hiện các truy vấn `SELECT` trên bảng `borrows` và `books`, lọc theo `user_id` của người dùng hiện tại.
        * Ví dụ: `supabase.from('borrows').select('*, books(*)').eq('user_id', userId)`.
        * Để có thống kê thể loại, hệ thống có thể thực hiện một truy vấn phức tạp hơn với `GROUP BY` và `COUNT`.
        * Dữ liệu được tổng hợp và trả về cho Frontend.

---

## 3. Chức Năng Của Thủ Thư

### 3.1. Cho Mượn Sách

* **Mục tiêu:** Ghi nhận việc một người đọc mượn một cuốn sách.

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng (Giao diện của Thủ thư):**
        * Thủ thư tìm kiếm người đọc (theo email/ID) và sách (theo ISBN/tên).
        * Chọn người đọc và sách tương ứng từ kết quả tìm kiếm.
        * Nhấn nút "Xác nhận cho mượn".

    2.  **[BACK-END] Xử lý hệ thống:**
        * Backend nhận `user_id` và `book_id` từ yêu cầu.
        * **Thực hiện các bước trong một transaction (giao dịch) để đảm bảo toàn vẹn dữ liệu:**
            a. **Kiểm tra:** Xác thực `book_id` có `available_copies > 0`. Nếu không, báo lỗi.
            b. **Cập nhật sách:** Giảm `available_copies` của cuốn sách trong bảng `books` đi 1.
            c. **Tạo bản ghi mượn:** `INSERT` một bản ghi mới vào bảng `borrows` với `user_id`, `book_id`, `borrow_date` (ngày hiện tại), và `due_date` (ngày hiện tại + X ngày).
            d. **(Tùy chọn) Cập nhật giữ chỗ:** Nếu người mượn này có giữ chỗ cho cuốn sách đó, cập nhật trạng thái của bản ghi trong `reservations` thành `fulfilled`.
        * Nếu tất cả các bước thành công, transaction được commit. Nếu có lỗi, tất cả sẽ được rollback. Trả về thông báo thành công.

### 3.2. Nhận Sách Trả Về

* **Mục tiêu:** Ghi nhận việc người đọc đã trả sách và cập nhật lại kho sách.

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng:**
        * Thủ thư tìm kiếm bản ghi mượn đang hoạt động (theo ID sách hoặc ID người dùng).
        * Chọn bản ghi mượn cần xử lý và nhấn nút "Xác nhận trả sách".

    2.  **[BACK-END] Xử lý hệ thống:**
        * Backend nhận ID của bản ghi mượn (`borrow_id`).
        * **Thực hiện trong transaction:**
            a. **Cập nhật bản ghi mượn:** `UPDATE` bản ghi trong bảng `borrows`, đặt `return_date` là ngày hiện tại.
            b. **Cập nhật sách:** Lấy `book_id` từ bản ghi mượn, sau đó tăng `available_copies` của cuốn sách trong bảng `books` lên 1.
        * **Xử lý sau transaction:**
            a. Hệ thống kiểm tra xem có ai đang giữ chỗ (`reservations` với `status = 'active'`) cho cuốn sách vừa được trả không.
            b. Nếu có, hệ thống sẽ gửi một thông báo (email, notification) cho người giữ chỗ đầu tiên trong danh sách chờ.

### 3.3. Xem Thống Kê Thư Viện

* **Mục tiêu:** Cung cấp cho thủ thư các báo cáo và số liệu quan trọng về hoạt động của thư viện.

* **Luồng hoạt động:**
    1.  **[FRONT-END] Tương tác người dùng:**
        * Thủ thư truy cập trang "Dashboard" hoặc "Báo cáo".
        * Giao diện hiển thị các thẻ thông tin (tổng số sách, sách đang mượn), biểu đồ (sách mượn nhiều nhất), và các bảng dữ liệu (danh sách mượn quá hạn).

    2.  **[BACK-END] Xử lý hệ thống:**
        * Backend thực hiện nhiều truy vấn tổng hợp (aggregate queries) phức tạp để thu thập dữ liệu:
            * `SELECT count(*) FROM books`: Lấy tổng số đầu sách.
            * `SELECT count(*) FROM borrows WHERE return_date IS NULL`: Lấy số sách đang được mượn.
            * `SELECT book_id, count(book_id) FROM borrows GROUP BY book_id ORDER BY count DESC LIMIT 10`: Lấy 10 cuốn sách được mượn nhiều nhất.
            * `SELECT * FROM borrows WHERE due_date < NOW() AND return_date IS NULL`: Lấy danh sách mượn quá hạn.
        * Backend tổng hợp tất cả dữ liệu này thành một đối tượng JSON duy nhất và gửi về cho Frontend để trực quan hóa.
