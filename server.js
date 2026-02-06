const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// 1. Cấu hình Key và API
const GOOGLE_BOOKS_API_KEY = 'AIzaSyAO-67i-NRgZgKSw8F1pKB2Lj9A7CfHZ2Y';
const BASE_URL = 'https://www.googleapis.com/books/v1/volumes';

// 2. Thiết lập View Engine và Static Files
app.set('view engine', 'ejs');
app.set('views', path.resolve(__dirname, 'views')); 
app.use(express.static(path.resolve(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

// 3. Route Trang chủ
app.get('/', async (req, res) => {
    try {
        const response = await axios.get(BASE_URL, {
            params: {
                q: 'subject:fiction',
                maxResults: 20,
                orderBy: 'relevance',
                key: GOOGLE_BOOKS_API_KEY
            }
        });
        const books = formatGoogleBooks(response.data.items);
        res.render('index', { books, title: 'Trang Chủ' });
    } catch (error) {
        console.error("Lỗi lấy dữ liệu:", error.message);
        res.render('index', { books: [], title: 'Lỗi kết nối API' });
    }
});

// 4. Route Tìm kiếm
app.get('/search', async (req, res) => {
    const query = req.query.q;
    if (!query) return res.redirect('/');
    try {
        const response = await axios.get(BASE_URL, {
            params: { q: query, maxResults: 20, key: GOOGLE_BOOKS_API_KEY }
        });
        const books = formatGoogleBooks(response.data.items);
        res.render('index', { books, title: `Kết quả cho: ${query}` });
    } catch (error) {
        res.render('index', { books: [], title: 'Không tìm thấy kết quả' });
    }
});

// 5. Route Chi tiết sách (ĐÃ FIX LỖI MẤT ID)
app.get('/book/:id', async (req, res) => {
    try {
        const bookId = req.params.id;
        const response = await axios.get(`${BASE_URL}/${bookId}?key=${GOOGLE_BOOKS_API_KEY}`);
        
        // Lấy thông tin sách
        const book = response.data.volumeInfo;
        // QUAN TRỌNG: Gán lại ID từ response vào object book để EJS dùng được
        book.id = response.data.id; 

        res.render('book-detail', { book });
    } catch (error) {
        console.error("Lỗi chi tiết sách:", error.message);
        res.status(404).render('index', { books: [], title: 'Không tìm thấy sách' });
    }
});

// 6. Route Đọc truyện (ĐÃ FIX LỖI MẤT ID)
// 6. Route Đọc truyện (Sử dụng nội dung giả lập Demo)
app.get('/read/:id', async (req, res) => {
    try {
        const bookId = req.params.id;
        // Vẫn gọi API để lấy Tên sách + Tên tác giả cho đúng thực tế
        const response = await axios.get(`${BASE_URL}/${bookId}?key=${GOOGLE_BOOKS_API_KEY}`);
        const book = response.data.volumeInfo;
        book.id = response.data.id;

        // --- NỘI DUNG GIẢ LẬP (HARDCODED CONTENT) ---
        // Đây là nội dung mẫu sẽ hiện ra cho TẤT CẢ các cuốn sách
        const dummyContent = `
            <p><strong>Lưu ý:</strong> Đây là nội dung demo do Google Books API không cung cấp toàn văn.</p>
            <br>
            <h3>Chương 1: Tôi Sống Độc Lập Từ Bé</h3>
            <br>
            <p>Tôi sống độc lập từ thuở bé. Ấy là tục lệ lâu đời trong họ nhà dế chúng tôi. Vả lại, mẹ thường bảo chúng tôi rằng: "Phải như thế để các con biết kiếm ăn một mình cho quen đi. Con cái mà cứ nhong nhong ăn bám vào bố mẹ thì chỉ sinh ra tính ỷ lại, xấu lắm, rồi ra đời không làm nên trò trống gì đâu".</p>
            
            <p>Bởi thế, lứa sinh ấy, mẹ tôi sinh cả thảy được ba anh em. Ba anh em tôi ở với mẹ được hai hôm thì mẹ tôi đặt mỗi con ra ở riêng một cái hang, trong cùng một bờ ruộng. Hôm mẹ tôi đưa tôi đến cái hang của tôi, mẹ tôi bảo:</p>
            
            <p>– Phải đấy, con ạ! Ðời còn dài và rất nhiều gian khổ. Con phải tự lập, phải chịu khó kiếm ăn và tập luyện cho người to khỏe. Mẹ sẽ thỉnh thoảng sang thăm con. Bây giờ con hãy vào hang đi!</p>
            
            <p>Tôi chui tọt ngay vào hang. Tôi thích lắm. Mẹ tôi về rồi, tôi còn phổng mũi lên, nằm co một lúc. Rồi tôi lồm cồm bò ra cửa hang, đứng ngắm trời ngắm đất. Tôi thấy tôi oai lắm. Tôi nghĩ: "Mình đã lớn rồi! Mình đã là một chàng dế thanh niên cường tráng!".</p>
            
            <p>Ngày nào cũng vậy, cứ chập tối tôi mới bắt đầu mò ra khỏi hang. Tôi đi ăn uống và đi dạo mát. Tôi ăn uống rất điều độ và làm việc có chừng mực. Tôi đào hang sâu sang hai ngả làm những con đường tắt, những cửa sau, những ngách thượng, phòng khi gặp nguy hiểm, có thể thoát thân ra lối khác được.</p>
            
            <p>Chẳng bao lâu, tôi đã trở thành một chàng dế thanh niên cường tráng. Ðôi càng tôi mẫm bóng. Những cái vuốt ở chân, ở khoeo cứ cứng dần và nhọn hoắt. Thỉnh thoảng, muốn thử sự lợi hại của những chiếc vuốt, tôi co cẳng lên, đạp phanh phách vào các ngọn cỏ. Những ngọn cỏ gãy rạp, y như có nhát dao vừa lia qua.</p>
            
            <p>Đôi cánh tôi, trước kia ngắn hủn hoẳn, bây giờ thành cái áo dài kín xuống tận chấm đuôi. Mỗi khi tôi vũ lên, đã nghe tiếng phành phạch giòn giã. Lúc tôi đi bách bộ thì cả người tôi rung rinh một màu nâu bóng mỡ soi gương được và rất ưa nhìn. Đầu tôi to ra và nổi từng tảng, rất bướng. Hai cái răng đen nhánh lúc nào cũng nhai ngoàm ngoạp như hai lưỡi liềm máy làm việc. Sợi râu tôi dài và uốn cong một vẻ rất đỗi hùng dũng.</p>
            
            <p>Tôi lấy làm hãnh diện với bà con về cặp râu ấy lắm. Cứ chốc chốc tôi lại trịnh trọng và khoan thai đưa cả hai chân lên vuốt râu.</p>
            <p>...</p>
            <p><i>(Hết trích đoạn demo)</i></p>
        `;

        // Truyền biến 'content' xuống view
        res.render('read', { book, content: dummyContent });

    } catch (error) {
        console.error(error);
        res.status(404).send('Lỗi khi tải nội dung truyện.');
    }
});
// Hàm bổ trợ
function formatGoogleBooks(items) {
    if (!items) return [];
    return items.map(item => ({
        id: item.id,
        title: item.volumeInfo.title,
        author: item.volumeInfo.authors ? item.volumeInfo.authors[0] : 'Ẩn danh',
        coverImage: item.volumeInfo.imageLinks 
                    ? item.volumeInfo.imageLinks.thumbnail.replace('http://', 'https://') 
                    : 'https://via.placeholder.com/150x220?text=No+Cover'
    }));
}

app.listen(PORT, () => {
    console.log(`=============================================`);
    console.log(`🚀 Server đang chạy tại: http://localhost:${PORT}`);
    console.log(`=============================================`);
});