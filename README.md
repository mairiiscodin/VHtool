# Puzzle Lab

Level editor 2D nội bộ cho RIPPLE Game. Mở [index.html](index.html) trực tiếp bằng Chrome hoặc Edge để dựng màn, cấu hình luật và playtest. File chạy offline, không cần máy chủ hay cài thư viện.

## Dựng màn

**Hierarchy** bên trái để chọn và lọc object. **Scene** ở giữa để dựng màn và **Game** để chơi thử. **Inspector** bên phải hiển thị thuộc tính hoặc bảng Debug khi chơi. **Prefab** bên dưới chứa object có sẵn và mẫu đã lưu. Kéo thẻ từ Prefab vào Scene để đặt object, hoặc kéo vào danh sách hành động của luật để thêm Create. Kéo đường ngăn giữa các panel để đổi kích thước. Nhấp đúp đường ngăn để về kích thước mặc định.

| Việc cần làm | Điều khiển |
| --- | --- |
| Pan và zoom | Kéo bằng chuột giữa hoặc giữ Space rồi kéo. Cuộn để zoom quanh con trỏ. |
| Tìm vị trí | Home hoặc **Fit** bao toàn bộ object. **F** focus object chính. **0,0** về gốc. |
| Thêm và chỉnh object | Kéo từ Palette vào Scene View. Bấm để chọn, kéo để di chuyển. Kéo ô trắng để resize. |
| Dựng sàn và dốc | Bấm **P** hoặc **Sàn** rồi kéo trong Scene View. Dùng tay nắm vàng hoặc ô độ dốc trong Inspector. Độ dốc âm nâng đầu phải. |
| Thay đổi snapping | Chọn bước lưới hoặc **Tắt**. Giữ Alt để tạm bỏ bám lưới khi kéo. |
| Chọn nhiều và nhóm | Shift/Ctrl/Cmd + bấm vào object hoặc dòng Hierarchy. Ctrl/Cmd+G nhóm, thêm Shift để tách. Một lần chọn một thành viên sẽ chọn cả nhóm. |
| Chỉnh nhiều object | Kéo hoặc dùng phím mũi tên để di chuyển lựa chọn. Resize và các trường thuộc tính tác động lên object chính. |
| Sao chép và phục hồi | Ctrl/Cmd+C, V, D. Ctrl+Z hoàn tác, Ctrl+Y hoặc Ctrl+Shift+Z làm lại. |
| Khóa hoặc ẩn | Dùng nút trong Inspector. Dùng Hierarchy để chọn lại object đã ẩn. Khóa giữ hình học và chặn xóa. Ẩn chỉ có hiệu lực khi dựng. |

Y tăng xuống dưới. Bấm **P** hoặc **Sàn** rồi kéo để vẽ platform. Muốn tạo hố ngay trên sàn có sẵn, chọn sàn, bấm **Cắt hố…** và nhập tọa độ X của hai mép. Hai đoạn giữ độ dốc của sàn gốc. Vẽ thêm một platform thấp hơn nếu muốn có đáy hố. Dùng **Vật cản** cho tường, **Trần thấp** cho đường hầm và **Thang** nối tầng. Chỉnh **Fall Y** trong **Dự án & Scene** để đặt ngưỡng hồi checkpoint theo tọa độ chân người chơi. Khi để trống, giới hạn rơi nằm dưới object thấp nhất 600 đơn vị.

## Playtest

### Luật kéo thả và prefab

Chọn một **Trigger Zone**, thêm luật **Khi đi vào vùng** hoặc **Khi rời vùng**, rồi mở **Thêm hành động**. Kéo **Hiện object** hoặc **Ẩn object** vào luật và chọn đích theo tên hoặc ID. Nếu muốn đích chỉ xuất hiện sau khi vùng kích hoạt, chọn đích trong editor và bật **Ẩn khi bắt đầu chơi**.

Kéo prefab **Ghi chú** từ bảng **Prefab** vào luật để thêm khối **Create**, hoặc kéo **Create** từ danh sách hành động rồi chọn prefab. Tọa độ X/Y là tọa độ world của góc trên trái và mặc định lấy theo object chạy luật. Tỉ lệ thay đổi kích thước hiển thị và va chạm. Góc xoay áp dụng cho hiển thị và va chạm vẫn dùng hình chữ nhật theo trục. Với prefab Ghi chú, sửa trực tiếp ô **Nội dung Note**. Bấm **Lưu object thành prefab** trên object mẫu để dùng lại thuộc tính của nó. Đặt ID riêng trong Create nếu các hành động sau cần hiện hoặc ẩn object vừa tạo.

Thứ tự các khối là thứ tự chạy. Có thể kéo tay nắm hoặc dùng nút mũi tên để thay đổi. Object do Create sinh ra thuộc lần Chơi thử. Khi mở project cũ, các lệnh đã lưu hiển thị dưới dạng khối tương ứng.

Bấm **Chơi thử**. Dùng **A/D** để đi, **Shift + A/D** để chạy, **S** để cúi và **W** để đứng hoặc trèo. **W/S** leo thang, **C** đổi tư thế, **E** tương tác, **G** ghép đồ, **B** ra lệnh chó, **Tab** đổi nhân vật, **F** nắm/thả thùng và **Q** thả vật đang cầm. Trong túi nhiều món, phím 1–9 chọn hoặc bỏ chọn. Khi ghép thành công, thành phẩm được chọn tự động.

- **Ná thun.** Khi cầm vật phẩm bật **đạn ná thun**, giữ chuột trái và kéo ngược hướng bắn. Đường chấm dự báo quỹ đạo. Thả để bắn, Esc để hủy.
- **Ném tay.** Khi cầm vật phẩm bật **ném được**, nhấn R để ngắm và click để ném. Tầm, lực ná, bán kính tiếng động và tiêu hao chỉnh trong danh sách vật phẩm. Vật cản có ba kiểu va chạm: nảy, nảy mạnh và hấp thụ.
- **Thiết lập scene.** Chỉnh tốc độ đi, chạy, đi cúi, gia tốc, tầm trèo và chiều cao bậc. Scene mới giới hạn bậc ở 30 px, scene cũ thiếu thông số dùng 80 px. Khi bật tự đứng, bấm W dưới trần thấp sẽ thực hiện yêu cầu đứng khi ra chỗ thoáng.
- **Tương tác một slot.** Ô E hiện khi vào phạm vi tùy chỉnh của điểm tương tác. Nhặt món mới sẽ thả món cũ. Dùng luật **Khi dùng vật phẩm lên** và lệnh `take id` để giao món cho NPC hoặc đặt vào cơ chế.
- **Trigger Zone.** Có thể chạy một lượt vào/ra hoặc lặp lại theo thiết lập của vùng. `objective 5 Tìm chìa khóa` hiện bong bóng chữ trong 5 giây, `objectivepic practice_key + ?` hiện bong bóng hình và `objective` xóa mục tiêu. Ghép `sound chime`, `zoom 1.3 7 865 410` và `cutscene 2 Nhìn sang cổng` để phát tiếng báo, phóng camera tới tọa độ X/Y và tạm dừng điều khiển. Dùng `zoom reset 7` để trở về mức zoom của scene.

Inspector chuyển sang Debug khi chơi thử. Sử dụng **Kiểm tra** trong chế độ dựng để xem lỗi cấu trúc, tham chiếu và luật. Có thể đặt zoom mặc định cho từng scene trong **Dự án & Scene → Playtest**. Camera đi theo nhân vật và khôi phục vị trí dựng khi thoát playtest.

| Màn mới | Mục tiêu |
| --- | --- |
| 06 · Tuyến vận chuyển | Kéo cần tiếp điện, đi qua checkpoint và dốc đến trạm cuối. |
| 07 · Tháp đo gió | Leo hai thang, lấy cầu chì ở tầng giữa và cấp điện ở tầng trên. |
| 08 · Cống phân lưu | Xuống hố lấy vòng đệm, quay lên ghép van, mở cửa sang phòng xả và tìm lối thoát. |

Mở **Thư viện màn** để chọn **09 · Thử cơ chế M01–M10**, ba màn dựng theo world 2D, năm màn V4 hoặc demo gốc. Xuất project đang làm trước khi nạp một màn mẫu. Trong màn 09, đi qua trần thấp và bậc, dùng chìa mở cổng, rồi bắn ná hoặc ném sỏi trúng đích để hiện điểm kết thúc.

## Lưu và bàn giao cho Unity Developer

Dùng **Xuất JSON** để lưu project đầy đủ gồm scene, platform, tọa độ âm/dương, vật phẩm, công thức, cửa và luật. Khi mở JSON cũ có Auto Ground, schema 6 tạo một platform hữu hạn tại độ cao cũ và giữ điểm đến của cửa. Platform tạo ra có thể chọn và chỉnh như các sàn khác. Hãy giữ JSON gốc nếu cần mở lại bằng editor cũ.

Trình duyệt tự lưu dữ liệu sau chỉnh sửa khi local storage khả dụng. Tệp JSON là phương tiện trao đổi giữa máy và trình duyệt. Unity Developer có thể dùng JSON làm dữ liệu bàn giao và ánh xạ trục Y theo quy ước của project Unity.

## Source và build

Sửa HTML/CSS trong [src/shell.html](src/shell.html) và JavaScript trong [src](src). [src/order.json](src/order.json) xác định thứ tự ghép các phần theo trách nhiệm. Các phần chạy trong cùng một script nội tuyến để hỗ trợ mở file trực tiếp.

```powershell
node build.mjs
node tests/browser.mjs
```

Bộ test dùng Chrome desktop mặc định trên Windows. Có thể truyền đường dẫn Chrome hoặc Edge Chromium làm tham số. Hai bản sao trước nâng cấp nằm trong [backup](backup). Xem [báo cáo thay đổi, kiểm thử và hạn chế](CHANGELOG-QA.md).
