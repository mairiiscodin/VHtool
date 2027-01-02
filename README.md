# VH Puzzle Sandbox

Tool để dựng và chơi thử màn giải đố kiểu **Valiant Hearts** mà không cần viết doc hay làm asset. Mọi thứ đều là khối hình (greybox): kéo thả để dựng scene, viết luật bằng chữ, bấm **▶ Chơi thử** là chơi được ngay.

Tool chỉ có một file `index.html`, không cần cài gì.

## Mở tool

- Tải `index.html` về rồi mở bằng Chrome hoặc Edge.
- Hoặc bật GitHub Pages cho repo này (Settings → Pages → nhánh `main`) để cả team mở bằng một đường link.

Lần đầu mở, tool có sẵn một **màn demo** dùng tất cả cơ chế. Nên chơi thử demo trước để nắm cách hoạt động.

Trong project demo, chọn scene **Thử cơ chế M01–M10** rồi bấm **Chơi thử**. Đi sang phải, cúi qua trần thấp, trèo bậc, nhặt chìa và dùng lên ổ khóa. Nhặt sỏi rồi thử bắn ná hoặc ném tay vào đích. Hãy xuất JSON trước nếu cần bấm **Demo** để nạp lại project mẫu, vì nút này thay project đang mở.

---

## 1. Giao diện

| Khu vực | Chức năng |
|---|---|
| **✏️ Dựng / ▶ Chơi thử** | Chuyển giữa chế độ dựng và chơi thử |
| **Scene** | Chọn scene, **＋** thêm scene, **🗑** xoá scene |
| **Thêm** | Các loại khối có thể đặt vào scene |
| **↶ Hoàn tác** | Quay lại thao tác trước (Ctrl+Z) |
| **⬇ Xuất JSON / ⬆ Nhập JSON** | Lưu project ra file / mở file project |
| **Demo / Mới** | Nạp lại màn demo / tạo project trống |
| **Panel bên phải** | Thuộc tính của khối đang chọn. Khi không chọn khối nào thì hiện thiết lập dự án, scene và danh sách vật phẩm. Khi chơi thử thì thành bảng debug |

**Lưu dữ liệu:** tool tự lưu vào trình duyệt sau mỗi thay đổi. Dữ liệu này chỉ có trên máy và trình duyệt đang dùng, nên hãy **Xuất JSON** để giữ project lâu dài, gửi cho người khác hoặc đưa lên repo.

---

## 2. Dựng scene

### Thao tác

| Thao tác | Cách làm |
|---|---|
| Thêm khối | Bấm nút trên thanh **Thêm**. Khối xuất hiện giữa màn hình, đặt sát mặt đất |
| Di chuyển | Kéo khối |
| Đổi kích thước | Kéo ô trắng ở góc phải dưới |
| Đặt tự do, không bám lưới 10px | Giữ **Alt** khi kéo |
| Sửa thuộc tính | Bấm vào khối, sửa ở panel bên phải |
| Bỏ chọn | Bấm vào chỗ trống trong scene |
| Xoá / Nhân bản / Hoàn tác | **Del** / **Ctrl+D** / **Ctrl+Z** |

Đường kẻ ngang trong scene là **mặt đất**. Độ cao mặt đất, chiều rộng và chiều cao scene chỉnh ở panel bên phải khi không chọn khối nào.

### Các loại khối

| Khối | Dùng để |
|---|---|
| **Điểm xuất phát** | Vị trí người chơi khi bắt đầu scene. Mỗi scene một cái |
| **Vật phẩm** | Đồ để nhặt. Chọn loại vật phẩm ở panel |
| **Điểm tương tác** | Vật để bấm E: công tắc, bàn, cần gạt, máy móc… |
| **NPC** | Nhân vật để nói chuyện, đổi đồ |
| **Cửa / lối đi** | Chuyển sang scene khác. Có điều kiện mở và câu thoại khi bị khoá |
| **Sàn tầng trên** | Mặt trên đi được, có thể làm dốc. Đi bên dưới thoải mái. Đi ra khỏi mép thì rơi xuống |
| **Dốc** | Sàn nghiêng có sẵn, chân dốc chạm mặt đất |
| **Thang** | Leo lên xuống giữa các tầng. Đầu trên đặt ngang mặt sàn |
| **Vật cản** | Tường, rào, đống đổ nát. Chặn đường đi, mặt trên đứng được |
| **Trần thấp** | Người đứng không qua được, phải cúi để chui qua |
| **Vật nặng** | Thùng có thể đẩy/kéo, trèo lên, dùng để nấp |
| **Chỗ nấp** | Cúi trong vùng này thì lính gác không thấy |
| **Lính gác** | Có tầm nhìn, tầm nghe, đi tuần |
| **Vùng kích hoạt** | Chạy luật khi người chơi hoặc vật nặng đi vào/ra. Dùng cho thoại tự động, checkpoint, công tắc áp lực |
| **Ghi chú** | Chữ ghi chú cho người dựng, không ảnh hưởng gameplay |

### Thuộc tính chung

- **ID**: tên định danh, dùng trong luật (`hide fence`, `say @soldier …`). Không được trùng.
- **Tên hiển thị**: chữ hiện trên đầu khối.
- **Tồn tại khi**: điều kiện để khối có mặt trong màn. Để trống thì luôn có. Ví dụ `bridge_down` thì cây cầu chỉ xuất hiện sau khi flag `bridge_down` được bật.

---

## 3. Vật phẩm

Khai báo vật phẩm ở panel bên phải khi **không chọn khối nào**, mục **Danh sách vật phẩm**:

- **màu**: màu của ô vật phẩm trong scene và trong bong bóng hình.
- **id**: tên dùng trong luật, ví dụ `bread`.
- **tên**: chữ hiển thị, ví dụ `Bánh mì`.
- **ném được**: cho phép ném vật này.
- **mất khi ném**: ném xong thì vật biến mất (như lựu đạn). Bỏ tick thì vật rơi xuống đất và nhặt lại được (như hòn đá).

Đổi id vật phẩm thì các luật đang dùng id đó cũng tự được đổi theo.

### Chế độ cầm 1 món

Tuỳ chọn **Cầm 1 món** nằm ở mục **Dự án** (mặc định bật, giống Valiant Hearts):

- **Bật**: chỉ cầm được 1 món. Bấm E lên một vật thì món đang cầm được dùng luôn. Nhặt món mới thì món cũ rơi xuống đất.
- **Tắt**: túi chứa nhiều món. Chọn món bằng phím 1–9 hoặc bấm vào ô túi đồ, rồi bấm E để dùng.

---

## 4. Luật tương tác

Mỗi khối (trừ sàn, thang, trần thấp, chỗ nấp, ghi chú) có danh sách **luật**. Một luật gồm 3 phần:

1. **Khi nào**: loại sự kiện.
2. **Điều kiện**: phải đúng thì luật mới chạy (để trống là luôn đúng).
3. **Lệnh**: mỗi dòng một lệnh, chạy từ trên xuống.

Khi có sự kiện, tool chạy **luật đầu tiên khớp**, tính từ trên xuống. Dùng nút ↑ ↓ để đổi thứ tự.

### Các loại sự kiện

| Sự kiện | Xảy ra khi |
|---|---|
| **Khi tương tác (E)** | Người chơi bấm E tay không (hoặc đang cầm đồ nhưng không có luật “dùng” nào khớp) |
| **Khi dùng vật phẩm lên** | Người chơi dùng một vật phẩm cụ thể lên khối này |
| **Khi bị ném trúng** | Vật ném trúng khối này. Chọn vật cụ thể, hoặc để “bất kỳ” |
| **Khi đi vào vùng / Khi rời vùng** | Chỉ có ở vùng kích hoạt |
| **Khi phát hiện người chơi** | Chỉ có ở lính gác |

### Điều kiện

Viết cách nhau bởi dấu cách, **tất cả** phải đúng:

| Viết | Nghĩa |
|---|---|
| `door_open` | flag `door_open` đang bật |
| `!door_open` | flag `door_open` đang tắt |
| `has:key` | đang có vật phẩm `key` |
| `!has:key` | không có vật phẩm `key` |

Ví dụ: `!soldier_fed has:bread` nghĩa là lính chưa được cho ăn **và** người chơi đang có bánh mì.

### Lệnh

| Lệnh | Tác dụng |
|---|---|
| `say Câu thoại` | Bong bóng chữ trên đầu người chơi |
| `say @soldier Câu thoại` | Bong bóng chữ trên đầu khối có id `soldier` |
| `pic bread + ?` | Bong bóng hình trên đầu chính khối này (xem mục 6) |
| `pic @guard1 !` | Bong bóng hình trên đầu khối khác |
| `set flag` / `unset flag` | Bật / tắt flag |
| `give item` / `take item` | Đưa / lấy vật phẩm |
| `hide` | Ẩn chính khối này (vd: rào bị cắt) |
| `hide id` / `show id` | Ẩn / hiện khối khác |
| `goto sceneId` | Chuyển scene, đến điểm xuất phát của scene đó |
| `goto sceneId x y` | Chuyển scene, đến toạ độ x (chân ở độ cao y) |
| `checkpoint` | Lưu điểm hồi sinh tại đây |
| `noise` | Tạo tiếng động tại khối này (lính gác trong tầm nghe sẽ đi tới xem) |
| `end Nội dung` | Kết thúc màn, hiện màn hình hoàn thành |
| `# ghi chú` | Dòng bắt đầu bằng `#` bị bỏ qua |

### Hành vi mặc định khi không có luật nào khớp

- **Vật phẩm**: bấm E thì nhặt.
- **Cửa**: kiểm tra **Điều kiện mở**. Đúng thì chuyển scene, sai thì nói **Câu khi khoá**.
- **NPC có bong bóng hình khi lại gần**: hiện lại bong bóng đó.
- **Đang cầm đồ**: báo “Không dùng được … lên …”.

### Ví dụ: NPC đổi đồ

NPC `soldier` đói, muốn bánh mì, đưa lại chìa khoá:

| Thứ tự | Khi nào | Vật phẩm | Điều kiện | Lệnh |
|---|---|---|---|---|
| 1 | Khi dùng vật phẩm lên | Bánh mì | | `take bread`<br>`set soldier_fed`<br>`give key`<br>`say @soldier Cảm ơn!` |
| 2 | Khi tương tác (E) | | `!soldier_fed` | `pic bread + ?` |
| 3 | Khi tương tác (E) | | `soldier_fed` | `say @soldier Đi cẩn thận nhé.` |

### Ví dụ: hàng rào cần kìm

Khối **Vật cản** id `fence`:

| Khi nào | Vật phẩm | Lệnh |
|---|---|---|
| Khi dùng vật phẩm lên | Kìm cắt | `hide`<br>`set fence_cut`<br>`say Cắt đứt hàng rào rồi!` |
| Khi tương tác (E) | | `pic pliers + ?` |

### Ví dụ: thùng đè lên công tắc

Khối **Vùng kích hoạt** đặt trên sàn, **Ai kích hoạt** = Vật nặng:

| Khi nào | Lệnh |
|---|---|
| Khi đi vào vùng | `set plate_down`<br>`show gate_open`<br>`hide gate` |
| Khi rời vùng | `unset plate_down`<br>`show gate`<br>`hide gate_open` |

---

## 5. Các cơ chế gameplay

### Nhiều tầng trong một scene
- Đặt **Sàn tầng trên** ở độ cao mong muốn, đặt **Thang** sao cho đầu trên ngang mặt sàn và đầu dưới chạm mặt đất (hoặc sàn bên dưới).
- **Sàn dốc**: chọn một sàn rồi kéo **chấm vàng** ở đầu phải lên/xuống, hoặc nhập **Độ dốc (px)** ở panel: số âm thì đầu phải cao hơn (dốc lên về bên phải), số dương thì dốc xuống. Nút **Dốc** trên thanh Thêm tạo sẵn một con dốc có chân chạm đất. Người chơi và thùng đi theo mặt dốc. Đi dưới mặt đất chui qua gầm dốc được, chỉ bước lên dốc từ phía chân dốc.
- Bấm **W** để trèo lên bậc, thùng hoặc mép tường trong giới hạn chiều cao và tầm trèo của scene. Với chỗ cao hơn, dùng thang hoặc kê thùng nếu chiều cao thùng nằm trong giới hạn trèo.
- Đi ra khỏi mép sàn thì rơi xuống.
- Cửa sang scene khác có thể đặt ở tầng trên: điền **Y chân đến** để người chơi xuất hiện đúng tầng.

### Bò, cúi
- Người chơi đứng cao 60, cúi cao 30.
- **Trần thấp** mặc định có đáy cách mặt đất 36, nên chỉ người cúi mới chui qua được.
- Không đứng dậy được khi đang ở dưới trần thấp.

### Đẩy, kéo vật nặng
- Đứng sát thùng, bấm **F** để nắm, A/D để đẩy hoặc kéo, **F** lần nữa để thả.
- Thùng có trọng lực: đẩy ra khỏi mép sàn thì rơi xuống.
- Có thể trèo lên thùng (W) để với tới chỗ cao hơn.
- Thùng cao hơn người sẽ che tầm nhìn lính gác. Thùng 50px che được người đang cúi, không che được người đứng.

### Ném theo đường cong
- Cầm vật **ném được**, bấm **R** để ngắm. Di chuột để chọn điểm rơi, đường cong hiện trước. Click để ném, R hoặc Esc để huỷ.
- Tầm ném tối đa khoảng 600px.
- Vòng tròn ở điểm rơi chuyển **đỏ** khi vật sẽ trúng một khối có luật **Khi bị ném trúng**.
- Vật rơi xuống tạo **tiếng động** ở chỗ rơi.

### Lén lút
Thiết lập **Lính gác**:

| Thuộc tính | Ý nghĩa |
|---|---|
| Hướng nhìn | Trái hoặc phải |
| Tầm nhìn | Lính nhìn xa bao nhiêu px (vùng vàng trong scene) |
| Tầm nghe | Tiếng động trong khoảng này thì lính đi tới xem 3 giây rồi quay về |
| Tuần tra từ X … đến X | Đi qua lại giữa hai điểm. Để trống thì đứng yên |
| Tốc độ / Dừng ở đầu | Tốc độ đi và thời gian dừng ở mỗi đầu đường tuần tra |
| Canh gác khi | Điều kiện để lính canh. Ví dụ `!guard_asleep`: khi flag `guard_asleep` bật thì lính không nhìn, không nghe |

Người chơi **không bị thấy** khi:
- đang cúi trong **Chỗ nấp**, hoặc
- có vật cản / thùng cao hơn người chắn giữa người chơi và lính.

Bị nhìn thấy khoảng 0,35 giây thì **bị phát hiện**: tool chạy luật **Khi phát hiện người chơi** (nếu có), rồi đưa người chơi về **checkpoint** gần nhất. Checkpoint tự được lưu khi bắt đầu chơi và khi vào scene mới. Muốn đặt thêm thì dùng lệnh `checkpoint`, thường đặt trong một vùng kích hoạt có tick **Chỉ 1 lần**.

---

## 6. Bong bóng hình ảnh

Game không cần thoại bằng chữ: bong bóng hình dùng các **ô hình** thay cho tranh. Bạn chỉ cần viết chữ, tool tự vẽ ô hình:

```
pic bread + ?
```

- Các phần cách nhau bởi `+`, mỗi phần là một ô.
- Phần trùng với **id hoặc tên vật phẩm** thì vẽ ô vật phẩm (màu + tên).
- Phần khác (`?`, `!`, `đói`, `bị thương`…) thì vẽ ô chữ.

**Bong bóng khi lại gần:** NPC, điểm tương tác, lính gác, cửa, vật nặng, vật cản có trường **Bong bóng hình khi lại gần**. Ví dụ NPC lính đặt `bread + ?` với điều kiện `!soldier_fed`: người chơi đến gần là thấy lính muốn bánh mì, cho ăn xong thì bong bóng tự tắt.

---

## 7. Chơi thử

### Phím điều khiển

| Phím | Tác dụng |
|---|---|
| **A / D** (hoặc ← →) | Đi trái / phải |
| **Shift + A / D** | Chạy trái / phải |
| **W** (hoặc ↑) | Trèo lên chỗ cao, đứng dậy, leo thang lên |
| **S** (hoặc ↓) | Cúi / bò, leo thang xuống |
| **C** | Bật / tắt cúi |
| **E** hoặc **Space** | Tương tác / dùng món đang cầm |
| **F** | Nắm / thả vật nặng |
| **R** | Ngắm ném. Click chuột để ném |
| **Kéo chuột trái** | Khi cầm đạn ná thun, kéo ngược hướng bắn để xem đường ngắm chấm. Thả chuột để bắn |
| **Q** | Bỏ món đang cầm xuống đất |
| **1–9** | Chọn đồ (khi tắt chế độ cầm 1 món) |
| **Esc** | Huỷ ngắm / bỏ chọn đồ |

Thanh dưới màn hình luôn gợi ý các phím đang dùng được ở vị trí hiện tại (E dùng gì lên cái gì, F, W…).

### Bảng debug (bên phải khi chơi thử)

- **↺ Về checkpoint**: quay lại checkpoint gần nhất.
- **Đang cầm / Túi đồ**: xem, xoá, hoặc đưa thẳng vật phẩm vào túi để test nhanh.
- **Flags**: tick để bật/tắt flag bất kỳ, dùng để nhảy cóc đến giữa chuỗi giải đố.
- **Đi tới scene**: chuyển thẳng tới scene khác.
- **Nhật ký**: mọi luật đã chạy, flag thay đổi, vật phẩm nhận/mất. Lỗi (lệnh sai, vật phẩm chưa khai báo…) hiện màu đỏ.

Tick **hiện trigger** trên thanh công cụ để thấy các vùng kích hoạt khi chơi.

### Cấu hình M01–M10

- Bấm chỗ trống trong scene để chỉnh tốc độ đi, chạy, đi cúi, gia tốc và giới hạn trèo. Người chơi cao 60 px khi đứng và 30 px khi cúi. Khi bật **Tự đứng khi thoát trần thấp**, yêu cầu đứng bằng W dưới trần sẽ được thực hiện khi đủ khoảng trống. Scene mới dùng bậc tối đa 30 px. Scene cũ thiếu thiết lập giữ giới hạn 80 px.
- Trigger ẩn khi chơi. **Chỉ 1 lần** cho phép một lượt vào/ra trong mỗi lần chơi, đồng thời ghi nhận với checkpoint. Để trống tùy chọn này để dùng lại mỗi lần đi vào vùng.
- Trong luật, `objective 5 Tìm chìa khóa` hiện mục tiêu 5 giây, `objectivepic practice_key + ?` hiện ô hình cho đến khi đổi mục tiêu và `objective` xóa mục tiêu. Bong bóng nhặt đồ hoặc thoại tạm ưu tiên trên cùng vị trí.
- Đặt `zoom 1.3 7 865 410` trong luật vào vùng để phóng tới 130%, tốc độ chuyển 7 và neo tại tọa độ X/Y 865/410. Bỏ tọa độ để camera bám người chơi. Dùng `zoom 1 7` trong luật ra vùng để thu về bình thường. Có thể ghép `sound chime` hoặc `sound tap` và `cutscene 2 Nhìn sang cổng` để phát tiếng báo và tạm khóa điều khiển 2 giây.
- Điểm tương tác có ô **E** khi vào phạm vi của khối. Ở chế độ một slot, nhặt hoặc nhận món mới sẽ thả món cũ. Dùng luật **Khi dùng vật phẩm lên** để giao hoặc đặt món và `take id` để lấy món khỏi tay khi giao thành công.
- Trong danh sách vật phẩm, bật riêng **ném được** và **đạn ná thun**. Có thể đặt tầm, lực bắn, bán kính tiếng động và việc tiêu hao. Vật cản có thể nảy, nảy mạnh hoặc hấp thụ cú chạm. Lính gác chỉ điều tra nếu cú rơi nằm trong cả bán kính của vật và tầm nghe của lính.

---

## 8. Mẹo dựng giải đố

- Đặt tên flag rõ nghĩa theo dạng `vật_trạng thái`: `fence_cut`, `soldier_fed`, `bridge_down`.
- Dùng **Ghi chú** để ghi chuỗi giải đố ngay trong scene cho người test đọc.
- Đặt checkpoint ngay trước đoạn lén lút để test lại nhanh.
- Với chế độ cầm 1 món, kiểm tra xem người chơi có thể bỏ một món quan trọng ở chỗ không quay lại được không (ví dụ bỏ ở tầng trên rồi rơi xuống mà không có thang).
- Dùng bảng debug để bật flag và đưa đồ, nhảy thẳng tới bước cần test thay vì chơi lại từ đầu.

## 9. File project (JSON)

**Xuất JSON** tạo file `puzzle-project.json` chứa toàn bộ dự án: danh sách vật phẩm, các scene, khối, luật. File này đọc được bằng mắt, đưa lên repo để theo dõi thay đổi được, và lập trình viên có thể dùng nó để nạp màn chơi vào engine thật.

## Chưa hỗ trợ

- Chó đồng hành và ra lệnh cho chó
- Đổi nhân vật, kỹ năng riêng của từng nhân vật
- Ghép hai vật phẩm trong túi
- Bộ kiểm tra tự động tìm chỗ người chơi bị kẹt
- Gợi ý tăng dần
- Né pháo kích, khí độc, QTE, đoạn lái xe
