# Báo cáo bàn giao Puzzle Lab

## Bản luật kéo thả

- Thêm bảng prefab và trình soạn luật bằng khối hành động. Trigger Zone có thể chọn object cho **Hiện object** và **Ẩn object**. **Create** tạo prefab trong Chơi thử và cho chỉnh X/Y, góc hiển thị, tỉ lệ, ID và nội dung Note.
- Chrome headless đạt 27/27 bài. Bài mới thao tác kéo thả trong editor, kiểm tra thứ tự khối, Note nhiều dòng, transform và hiện/ẩn khi vào/ra Trigger Zone.

## Bản gộp M01–M10

- Tích hợp vào mã nguồn Puzzle Lab trong `build.zip` và tạo lại HTML độc lập bằng `node build.mjs`.
- Thêm màn **09 · Thử cơ chế M01–M10** vào thư viện. Màn này có chỗ chui, bậc 30 px, chìa khóa một slot, vùng zoom lặp lại, sỏi dùng cho ná hoặc ném tay và điểm hoàn thành sau khi trúng đích.
- Chạy `node tests/browser.mjs` trên Chrome headless Windows ở viewport 1500 × 1000. **26/26 bài đạt**, gồm 15 bài hồi quy của bản gốc, 10 bài cho M01–M10 và một lượt chơi màn 09 từ điểm xuất phát đến màn hình hoàn thành bằng phím và chuột mô phỏng. Bộ kiểm thử nhập/xuất JSON xác nhận các thông số trèo và ná được giữ lại.
- Điều khiển và luật mới được ghi trong README. Kiểm thử dùng bước mô phỏng cố định 1/60 giây. Âm báo được kiểm tra ở mức kích hoạt Web Audio trong headless.

## Thay đổi của bản V5 gốc

- Lấy HTML V4 được đính kèm làm nền. Giữ bản V4 nguyên gốc và bản `index.html` trước thay đổi trong thư mục `backup`.
- Tách Scene Manager, Editor Camera, Gameplay Camera, Object Selection và Transform, Terrain, History và Persistence, Physics và Puzzle Rules thành các phần source riêng. Build ra một HTML chạy trực tiếp.
- Giữ world X/Y âm và dương, lưới theo zoom, pan, zoom quanh con trỏ, Fit và Focus của V4. Mở rộng tầm Fit và đưa nền lưới ra khỏi cây DOM chứa object để giảm chi phí cập nhật camera.
- Thêm chọn nhiều, nhóm/tách nhóm, sao chép/dán, khóa/ẩn và lọc Hierarchy theo loại. Nhân bản hoặc dán một nhóm cấp ID mới và remap tham chiếu giữa những object được sao chép trong lệnh `hide`, `show`, `say @id` và `pic @id`.
- Thêm zoom playtest theo scene, camera bám mượt dựa trên thời gian khung hình và giữ lại vị trí camera editor khi kết thúc playtest.
- Schema V5 kiểm tra trường mới, nhập dữ liệu cũ và từ chối schema mới hơn. Khi có quyền truy cập local storage ở cùng origin, V5 tìm các khóa autosave V4, V3 và VH Puzzle Sandbox trước khi dùng màn mẫu mặc định.
- Bổ sung ba màn nguyên bản cho hành lang ngang dài, tháp nhiều tầng và puzzle kết hợp hai scene.

## Kết quả kiểm thử của bản V5 gốc

Chạy 15 kịch bản tự động trong Chrome desktop headless trên Windows, viewport 1500 × 1000. Kịch bản điều khiển nhân vật dùng chuột và phím của ứng dụng. Bước mô phỏng gameplay chạy cố định ở 1/60 giây để có thể lặp lại.

| Phạm vi | Kết quả |
| --- | --- |
| Camera và Scene View | Pan chuột giữa/Space, zoom neo con trỏ, Fit với object ở X −1.500.000 và Y −2.000.000, camera từng scene và khôi phục sau playtest đều đạt. |
| Công cụ dựng | Kéo thả Palette, vẽ sàn tọa độ âm, resize giữ Alt, chỉnh độ dốc, nhóm và di chuyển nhóm, dán, khóa, ẩn, undo/redo và lọc theo loại đều đạt. |
| Màn có sẵn | Demo gốc, Trạm bơm bỏ hoang, Người bạn bốn chân, Tín hiệu cuối cùng, Đêm ở ga hàng và Thám hiểm giếng máy đều tới màn hình hoàn thành. |
| Màn mới | Tuyến vận chuyển, Tháp đo gió và Cống phân lưu đều tới màn hình hoàn thành. |
| Gameplay | Kiểm tra ghép, nhặt và dùng đồ, chó giữ chốt, đổi vai, đẩy thùng, ném đánh lạc hướng lính, trigger, chuyển scene và hồi checkpoint qua Fall Y. |
| JSON | Nhập fixture từ source VHtool trước nâng cấp, xuất qua nút Export, nhập lại Blob JSON đã xuất và từ chối file schema 99. Project hiện hành được giữ nguyên sau file lỗi. |

Phép đo trên máy thử với **2.007 object** ghi nhận khoảng **210–250 ms** cho dựng DOM + Fit, **1 ms** cho 60 lần cập nhật trạng thái camera liên tiếp và **70 ms** cho 60 bước mô phỏng. Đây là số đo JavaScript/DOM trong Chrome headless. Tốc độ vẽ hình thực tế phụ thuộc vào GPU, trình duyệt và nội dung scene.

## Hạn chế

- Vị trí editor camera của từng scene được nhớ trong phiên mở editor. Export JSON lưu zoom gameplay, địa hình và nội dung scene.
- Clipboard hoạt động trong editor. Nhóm là thao tác chọn và di chuyển chung, chưa có hệ phân cấp transform hoặc pivot riêng.
- Physics sử dụng các hình chữ nhật, platform một chiều và dốc thẳng. Dùng vật cản cho cạnh tường hoặc trần có collision ngang. Gameplay không mô phỏng vật lý Unity.
- Lịch sử lưu snapshot toàn project với tối đa 100 bản. Scene rất lớn có chi phí lưu và dựng DOM tăng theo số object.
- Kiểm thử thực tế thực hiện trên Chrome Windows. Edge, thiết bị cảm ứng, tích hợp Unity và FPS khi render bằng GPU chưa được đo.
