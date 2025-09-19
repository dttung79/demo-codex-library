## 🚀 Kế Hoạch Thiết Lập Dự Án Thư Viện Full-stack

Là một chuyên gia lập trình, tôi sẽ chia quy trình thành các giai đoạn rõ ràng, từ việc chuẩn bị công cụ cho đến khi bạn có thể chạy được chức năng đầu tiên.

### Giai Đoạn 1: Chuẩn Bị Công Cụ (Prerequisites) 🛠️

Trước khi viết bất kỳ dòng code nào, hãy đảm bảo máy của bạn đã được trang bị đầy đủ.

1.  **Node.js:** Cài đặt phiên bản **LTS (Long-term Support)** mới nhất. Nó sẽ bao gồm `npm` (Node Package Manager).
      * *Kiểm tra phiên bản:* `node -v`
2.  **pnpm (Khuyến khích):** Đây là một trình quản lý gói nhanh và hiệu quả hơn `npm` hay `yarn`.
      * *Cài đặt:* `npm install -g pnpm`
3.  **Visual Studio Code (VS Code):** Trình soạn thảo code phổ biến nhất.
      * *Tiện ích (Extensions) nên cài:*
          * `ESLint`: Để kiểm tra và định dạng code.
          * `Prettier - Code formatter`: Tự động định dạng code cho nhất quán.
          * `Tailwind CSS IntelliSense`: Hỗ trợ gợi ý code cho Tailwind (sẽ cài cùng Next.js).
          * `Prisma`: Hỗ trợ tuyệt vời nếu sau này bạn muốn dùng Prisma ORM để quản lý DB schema.
4.  **Git & GitHub:** Để quản lý phiên bản code và lưu trữ source code. Hãy tạo một repository mới trên GitHub cho dự án này.

-----

### Giai Đoạn 2: Khởi Tạo Dự Án Next.js & Frontend 🏗️

Next.js sẽ là trái tim của ứng dụng, xử lý cả backend (API Routes, Server Actions) và frontend (React Components).

1.  **Tạo ứng dụng Next.js:** Mở terminal và chạy lệnh sau:

    ```bash
    pnpm create next-app@latest
    ```

2.  **Tùy chọn khi cài đặt:** Hãy chọn các tùy chọn hiện đại nhất:

      * `What is your project named?` → `library-app`
      * `Would you like to use TypeScript?` → **Yes** (Rất quan trọng cho dự án lớn)
      * `Would you like to use ESLint?` → **Yes**
      * `Would you like to use Tailwind CSS?` → **Yes** (Kết hợp với MUI rất hiệu quả)
      * ` Would you like to use  `src/`  directory? ` → **Yes** (Giúp tổ chức code tốt hơn)
      * `Would you like to use App Router?` → **Yes** (Kiến trúc mới nhất và mạnh mẽ nhất của Next.js)
      * `Would you like to customize the default import alias?` → **No** (Để `@/*` mặc định là đủ)

3.  **Tích hợp Material-UI (MUI):**

      * Cài đặt các gói cần thiết:
        ```bash
        cd library-app
        pnpm add @mui/material @emotion/react @emotion/styled @mui/icons-material
        ```
      * **Cấu hình MUI cho App Router:** Để MUI hoạt động tốt với Server-Side Rendering (SSR) của Next.js 13+, bạn cần tạo một `ThemeRegistry`.
          * Tạo file `src/components/ThemeRegistry.tsx` và dán nội dung từ [hướng dẫn chính thức của MUI](https://www.google.com/search?q=https://mui.com/material-ui/integrations/nextjs/%23app-router).
          * Sau đó, trong file `src/app/layout.tsx`, import và sử dụng `ThemeRegistry` để bọc `children`.

-----

### Giai Đoạn 3: Thiết Lập Supabase (Database & Storage) Supabase

Supabase sẽ cung cấp cho chúng ta cơ sở dữ liệu PostgreSQL, xác thực người dùng, và lưu trữ file.

1.  **Tạo dự án Supabase:**

      * Truy cập [supabase.com](https://supabase.com) và tạo một tài khoản.
      * Tạo một **New Project**, đặt tên (ví dụ: `digital-library`) và chọn khu vực gần nhất.
      * Lưu lại **Project URL** và **`anon` public key**. Chúng ta sẽ cần chúng ngay sau đây.
      * 

2.  **Thiết kế Schema Database:**

      * Vào mục **Table Editor** trong dashboard Supabase.
      * Sử dụng giao diện hoặc **SQL Editor** để tạo các bảng ban đầu dựa trên PRD:
          * `users`: Lưu thông tin người dùng (id, email, full\_name, role: 'reader' | 'librarian', avatar\_url).
          * `books`: Lưu thông tin sách (id, title, author, cover\_image\_url, description, category, isbn, total\_copies, available\_copies).
          * `borrows`: Lịch sử mượn sách (id, book\_id, user\_id, borrow\_date, due\_date, return\_date).
          * `reservations`: Đăng ký giữ chỗ (id, book\_id, user\_id, reservation\_date, expires\_at, status: 'active' | 'expired' | 'fulfilled').
      * **Quan trọng:** Bật **Row Level Security (RLS)** cho tất cả các bảng và tạo các policy ban đầu (ví dụ: "Allow logged-in users to read all books").

3.  **Thiết lập Storage:**

      * Vào mục **Storage**.
      * Tạo hai "bucket" mới:
          * `book_covers`: Dùng để lưu ảnh bìa sách.
          * `avatars`: Dùng để lưu ảnh đại diện của người dùng.
      * Thiết lập các policy truy cập cho bucket (ví dụ, cho phép đọc công khai với ảnh bìa sách).

-----

### Giai Đoạn 4: Kết Nối Next.js Với Supabase 🔗

Bây giờ là lúc kết nối ứng dụng của bạn với "bộ não" Supabase.

1.  **Cài đặt thư viện Supabase:**

    ```bash
    pnpm add @supabase/supabase-js @supabase/auth-helpers-nextjs
    ```

2.  **Lưu biến môi trường (Environment Variables):**

      * Tạo một file tên là `.env.local` ở thư mục gốc của dự án. **Tuyệt đối không commit file này lên Git.**
      * Thêm các key bạn đã lưu từ Supabase vào file:
        ```env
        NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
        NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
        ```

3.  **Tạo Supabase Client:**

      * Tạo một file `src/lib/supabase/client.ts`. Đây sẽ là client dùng ở phía trình duyệt (Client Components).
        ```typescript
        import { createBrowserClient } from '@supabase/ssr'

        export function createClient() {
          return createBrowserClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
          )
        }
        ```
      * Tạo một file `src/lib/supabase/server.ts` để dùng ở phía máy chủ (Server Components, API Routes, Server Actions).
        ```typescript
        import { createServerClient, type CookieOptions } from '@supabase/ssr'
        import { cookies } from 'next/headers'

        export function createClient() {
          const cookieStore = cookies()

          return createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
              cookies: {
                get(name: string) {
                  return cookieStore.get(name)?.value
                },
                set(name: string, value: string, options: CookieOptions) {
                  cookieStore.set({ name, value, ...options })
                },
                remove(name: string, options: CookieOptions) {
                  cookieStore.set({ name, value: '', ...options })
                },
              },
            }
          )
        }
        ```

### Giai Đoạn 5: Tổ Chức Cấu Trúc Dự Án 🏛️

Một cấu trúc thư mục tốt sẽ giúp dự án dễ dàng mở rộng và bảo trì.

```
library-app/
├── src/
│   ├── app/                 # Các trang và layout (App Router)
│   │   ├── (auth)/          # Nhóm route cho đăng nhập, đăng ký
│   │   ├── (dashboard)/     # Nhóm route cho trang quản trị/người dùng
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── api/             # API routes (nếu cần)
│   │   ├── globals.css
│   │   └── layout.tsx       # Layout gốc (đã thêm ThemeRegistry)
│   │   └── page.tsx         # Trang chủ
│   ├── components/          # Các component tái sử dụng
│   │   ├── ui/              # Các component UI nhỏ (Button, Card, Input...)
│   │   └── layout/          # Các component layout (Navbar, Footer, Sidebar...)
│   ├── lib/                 # Các hàm tiện ích, clients
│   │   └── supabase/        # Các file client và server của Supabase
│   ├── styles/              # Các file CSS/SCSS tùy chỉnh
│   └── types/               # Định nghĩa các kiểu dữ liệu TypeScript
│       └── index.ts
├── .env.local               # Biến môi trường
├── next.config.js
├── package.json
└── tsconfig.json
```

-----

### Giai Đoạn 6: Bắt Tay Vào Code - Chức Năng Đầu Tiên ✅

Giờ môi trường đã sẵn sàng, hãy tạo một chức năng đơn giản để kiểm tra mọi thứ có hoạt động không.

**Mục tiêu:** Hiển thị danh sách sách từ Supabase lên trang chủ.

1.  **Thêm dữ liệu mẫu:** Vào **Table Editor** của Supabase, thêm vài cuốn sách vào bảng `books`.
2.  **Fetch và hiển thị dữ liệu:** Sửa file `src/app/page.tsx`. Vì đây là Server Component, chúng ta có thể fetch dữ liệu trực tiếp.
    ```tsx
    import { createClient } from '@/lib/supabase/server';
    import { Card, CardContent, Typography } from '@mui/material';

    export default async function HomePage() {
      const supabase = createClient();
      const { data: books, error } = await supabase.from('books').select('*');

      if (error) {
        return <p>Error loading books...</p>;
      }

      return (
        <main>
          <h1>Welcome to the Library!</h1>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {books?.map((book) => (
              <Card key={book.id} sx={{ minWidth: 275 }}>
                <CardContent>
                  <Typography variant="h5" component="div">
                    {book.title}
                  </Typography>
                  <Typography sx={{ mb: 1.5 }} color="text.secondary">
                    by {book.author}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      );
    }
    ```
3.  **Chạy ứng dụng:**
    ```bash
    pnpm dev
    ```
    Truy cập `http://localhost:3000` và bạn sẽ thấy danh sách các cuốn sách đã thêm.