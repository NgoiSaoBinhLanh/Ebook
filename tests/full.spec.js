// tests/book_app.spec.js
const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:3000';

test.describe('Kiểm thử Web Đọc Sách', () => {

  // 1. TEST TÌM KIẾM
  test('Chức năng Tìm kiếm hoạt động đúng', async ({ page }) => {
    await page.goto(BASE_URL);

    // Nhập từ khóa
    await page.fill('input[name="q"]', 'Harry Potter');
    await page.click('button[type="submit"]');

    // Kiểm tra URL đổi sang trang search
    await expect(page).toHaveURL(/.*search/);

    // Kiểm tra có ít nhất 1 cuốn sách hiện ra
    const books = page.locator('.book-card');
    await expect(books.first()).toBeVisible();
  });

  // 2. TEST CHI TIẾT & LỊCH SỬ
  test('Xem chi tiết và Lưu lịch sử đọc', async ({ page }) => {
    await page.goto(BASE_URL);

    // Lấy tên cuốn sách đầu tiên để đối chiếu sau này
    const firstBookTitle = await page.locator('.book-info h3 a').first().innerText();
    
    // Bấm vào xem chi tiết
    await page.locator('.book-cover a').first().click();

    // Kiểm tra đã vào trang chi tiết (URL có chữ /book/)
    await expect(page).toHaveURL(/.*\/book\//);
    
    // Kiểm tra tên sách trong trang chi tiết có khớp không
    await expect(page.locator('.book-title-large')).toContainText(firstBookTitle);

    // Quay về trang chủ
    await page.click('.logo a');

    // KIỂM TRA LỊCH SỬ (Sidebar bên phải)
    // Mục "VỪA XEM" phải hiện ra
    await expect(page.locator('#history-box')).toBeVisible();
    // Tên sách vừa xem phải nằm trong danh sách
    await expect(page.locator('#history-list')).toContainText(firstBookTitle);
  });

  // 3. TEST GIAO DIỆN ĐỌC (DARK MODE & FONT SIZE)
  test('Chức năng Đọc: Dark Mode và Cỡ chữ', async ({ page }) => {
    // Vào thẳng một trang đọc (giả lập ID sách)
    // Lưu ý: Bạn cần thay ID này bằng 1 ID sách thật nếu API Google thay đổi, 
    // hoặc test flow từ trang chủ vào. Ở đây mình đi từ trang chủ cho chắc.
    await page.goto(BASE_URL);
    await page.locator('.book-cover a').first().click(); // Vào chi tiết
    await page.click('.btn-read-now'); // Vào trang đọc

    // --- Test Dark Mode ---
    const body = page.locator('body');
    // Mặc định chưa có class dark-mode
    await expect(body).not.toHaveClass(/dark-mode/);
    
    // Bấm nút Dark Mode
    await page.click('#theme-toggle');
    // Kiểm tra class đã được thêm
    await expect(body).toHaveClass(/dark-mode/);

    // --- Test Cỡ chữ ---
    const contentText = page.locator('.content-text');
    // Lấy cỡ chữ ban đầu (ví dụ 22px)
    const initialSize = await contentText.evaluate((el) => window.getComputedStyle(el).fontSize);
    
    // Bấm nút Tăng chữ (+)
    await page.click('#font-increase');
    
    // Lấy cỡ chữ mới
    const newSize = await contentText.evaluate((el) => window.getComputedStyle(el).fontSize);
    
    // Kiểm tra cỡ mới phải lớn hơn cỡ cũ
    const size1 = parseFloat(initialSize);
    const size2 = parseFloat(newSize);
    expect(size2).toBeGreaterThan(size1);
  });

  // 4. TEST GHIM & HIGHLIGHT (Chức năng cao cấp nhất)
  test('Chức năng Ghim và Tìm Dấu (Highlight)', async ({ page }) => {
    await page.goto(BASE_URL);
    await page.locator('.book-cover a').first().click();
    await page.click('.btn-read-now');

    // --- Kịch bản: Bôi đen text và Ghim ---
    
    // 1. Giả lập hành động bôi đen (Select text) bằng JS
    // Vì thao tác chuột drag-drop trong test đôi khi không ổn định
    await page.evaluate(() => {
        const p = document.querySelector('.content-text p'); // Lấy đoạn văn đầu tiên
        const range = document.createRange();
        range.selectNodeContents(p); // Chọn hết đoạn văn đó
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
    });

    // 2. Bấm nút Ghim
    await page.click('#btn-save-pos');

    // 3. Kiểm tra xem text có được bôi vàng (class .saved-highlight) không
    await expect(page.locator('.saved-highlight')).toBeVisible();

    // 4. Kiểm tra Toast thông báo hiện lên
    await expect(page.locator('#toast')).toContainText('Đã ghim đoạn');

    // --- Kịch bản: Tìm dấu ---
    // Cuộn đi chỗ khác
    await page.evaluate(() => window.scrollTo(0, 5000));

    // Bấm nút "Tìm Dấu"
    await page.click('#btn-goto-pos');

    // Kiểm tra xem phần tử highlight có đang nằm trong vùng nhìn thấy không (Viewport)
    await expect(page.locator('.saved-highlight')).toBeInViewport();
    
    // Kiểm tra hiệu ứng nhấp nháy (class flash-active)
    await expect(page.locator('.saved-highlight')).toHaveClass(/flash-active/);
  });

});