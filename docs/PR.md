# Product Requirements Document: Ứng Dụng Thư Viện Kỹ Thuật Số

**Phiên bản:** 1.0

**Ngày:** 17/09/2025

**Tác giả:** [Doan Tung]

---

## 1. Tổng Quan 📖

Dự án này nhằm xây dựng một ứng dụng thư viện kỹ thuật số toàn diện, cung cấp trải nghiệm mượn và quản lý sách liền mạch cho cả người đọc và thủ thư. Hệ thống sẽ cho phép người dùng dễ dàng khám phá, tìm kiếm và mượn sách, trong khi thủ thư có các công cụ mạnh mẽ để quản lý kho sách, người dùng và theo dõi các số liệu thống kê quan trọng.

---

## 2. Đối Tượng Người Dùng

* **Người đọc:** Những cá nhân muốn tìm kiếm, mượn và đọc sách từ thư viện.
* **Thủ thư:** Nhân viên thư viện chịu trách nhiệm quản lý kho sách, quản lý người dùng và giám sát hoạt động của thư viện.

---

## 3. Các Chức Năng Chính

### 3.1. Chức Năng Chung (Dành cho mọi người dùng)

#### **Duyệt sách theo Catalog**
* Người dùng có thể xem toàn bộ danh mục sách có trong thư viện.
* Catalog được phân loại theo các thể loại (ví dụ: Khoa học viễn tưởng, Văn học, Lịch sử, v.v.).
* Hiển thị thông tin cơ bản của sách: ảnh bìa, tên sách, tác giả, và trạng thái (còn sách/đã được mượn/đang được giữ chỗ). 

#### **Tìm kiếm sách nâng cao**
* Cung cấp thanh tìm kiếm nổi bật trên trang chủ.
* Người dùng có thể tìm kiếm sách dựa trên các tiêu chí sau:
    * Tên sách
    * Tên tác giả
    * Thể loại
    * Năm xuất bản
    * ISBN

### 3.2. Hệ Thống Tài Khoản

#### **Đăng nhập và Phân quyền**
* Người dùng có thể đăng nhập bằng email và mật khẩu.
* Hệ thống có hai (2) vai trò chính:
    * **Người đọc:** Quyền truy cập các chức năng dành cho người mượn sách.
    * **Thủ thư:** Quyền truy cập các chức năng quản trị và quản lý sách.

### 3.3. Chức Năng Dành Cho Người Đọc

#### **Đăng ký giữ chỗ sách**
* Người đọc có thể đặt giữ chỗ cho những cuốn sách hiện đang được người khác mượn.
* **Quy tắc giữ chỗ:**
    * **Thời hạn giữ chỗ:** Một cuốn sách được giữ chỗ trong tối đa **1 ngày (24 giờ)**. Sau thời gian này, nếu người đăng ký không đến mượn, lượt giữ chỗ sẽ tự động bị hủy để người tiếp theo trong danh sách chờ có thể mượn.
    * **Giới hạn giữ chỗ:** Mỗi người đọc chỉ được phép giữ chỗ tối đa **3 cuốn sách** cùng một thời điểm.
* Hệ thống sẽ gửi thông báo (qua email hoặc thông báo trong ứng dụng) khi sách họ giữ chỗ đã sẵn sàng để mượn.

#### **Thích một quyển sách**
* Người đọc có thể nhấn nút thích cho một quyển sách nào đó trong thư viện. Có thể nhấn lần nữa để bỏ thích

#### **Thống kê cá nhân**
* Xem lịch sử mượn sách của bản thân.
* Thống kê các thể loại sách yêu thích.
* Xem trạng thái các sách đang mượn và ngày đáo hạn.

### 3.4. Chức Năng Dành Cho Thủ Thư

#### **Quản lý mượn/trả sách**
* **Cho mượn sách:** Ghi nhận thông tin người mượn và cuốn sách được mượn, cập nhật trạng thái sách thành "Đã cho mượn".
* **Nhận sách trả về:** Ghi nhận việc trả sách, cập nhật trạng thái sách thành "Có sẵn". Nếu có người đang giữ chỗ sách này, hệ thống sẽ tự động thông báo cho người đó.

#### **Chức năng thống kê và báo cáo**
* **Thống kê tổng quan:**
    * Tổng số sách trong thư viện.
    * Số lượng sách đang được mượn.
    * Số lượng người dùng đã đăng ký.
* **Báo cáo chi tiết:**
    * Những cuốn sách được mượn nhiều nhất theo tuần/tháng/năm.
    * Các thể loại sách phổ biến nhất.
    * Thống kê các lượt mượn quá hạn.
    * Lịch sử hoạt động mượn/trả của một người đọc cụ thể.


| Feature ID | Feature Name | Dependent Feature IDs |
| --- | --- | --- |
| F1 | Catalog Browsing | F2, F5, F6, F8, F9 |
| F2 | Advanced Book Search |  |
| F3 | User Authentication | F4, F5, F6, F7, F8, F9, F10 |
| F4 | Role-based Access Control | F5, F7, F8, F9, F10 |
| F5 | Book Reservation Workflow | F10 |
| F6 | Book Likes | F7, F10 |
| F7 | Reader Personal Analytics | F10 |
| F8 | Librarian Borrow Management | F10 |
| F9 | Librarian Return Processing | F10 |
| F10 | Librarian Reporting & Dashboards |  |
