# Nakano Caro — 五つ子と五目並べ

Trò chơi Caro (Gomoku) desktop xây dựng bằng **Electron**, đấu với 5 chị em nhà Nakano theo phong cách **Warm Pastel Stationery** (không màu neon).

## Cách chạy

```powershell
cd "d:\pokemon 2\nakano-caro"
npm start
```

Kiểm tra thuật toán AI & luật thắng (3×3, 5×5, 20×20, 25×25):

```powershell
npm run test:ai
```

Tạo lại giọng nói 3 ngôn ngữ (**JP / EN / VI**) cho cả 5 chị em và nhân vật người chơi:

```powershell
npm run voices
```

## Tính năng chính
- **5 độ khó tương ứng 5 chị em**:
  - **Yotsuba (Dễ)**: vui vẻ, đôi lúc bỏ lỡ nước mạnh.
  - **Nino (Trung bình)**: tự tin, thiên công, thỉnh thoảng nóng vội.
  - **Miku (Khó)**: điềm tĩnh, phòng thủ – phản công chắc bằng minimax.
  - **Itsuki (Cực khó)**: tính toán sâu bằng alpha-beta pruning.
  - **Ichika (Tinh ranh)**: hợp lệ, không gian lận — ưu tiên giăng bẫy nước đôi (fork) và đánh lệch hướng.
- **4 chế độ bàn cờ**: `3 ô (3×3)`, `4 ô (5×5)`, `5 ô (20×20)`, `6 ô (25×25)`.
- **Tương tác menu & trong trận**: chạm nhân vật ở menu để trò chuyện, thanh thiện cảm lưu cục bộ, gallery **10 biểu cảm/chị em**; trong trận nhân vật người chơi và bot **tự động đối thoại khích tướng/trêu nghẹo/cổ vũ – đáp lời nhau** (bạn chỉ cần tập trung đánh cờ).
- **3 ngôn ngữ giọng nói (`JP` / `EN` / `VI`) + giọng người chơi đáp trả**: chuyển nhanh ngay trên thanh trên cùng; lưu trong `assets/voices/<lang>/<speaker>/<line_id>.mp3` (`speaker` gồm 5 chị em và `player`).
- **Tốc độ thoại**: Yotsuba `+12%`, Nino **`+22%`**, Miku **`+10%`**, Itsuki `-3%/0%`, Ichika **`+16%`**.

## Thay giọng AI clone giống giọng gốc (≥75%)
Ứng dụng đọc trực tiếp file MP3 theo cấu trúc `assets/voices/<lang>/<speaker>/<line_id>.mp3` (danh sách đầy đủ nằm trong `assets/voices/manifest.json`).
Bạn chỉ cần thay file `.mp3` cùng tên bằng output từ mô hình clone giọng của bạn (RVC, GPT-SoVITS, ElevenLabs, Fish Audio...) — **không cần sửa code**.

## Thay hình ảnh nhân vật / background / avatar
- Background: `assets/backgrounds/<sister>.png` (hiện có `yotsuba.png` từ AI; `nino.svg`, `miku.svg`, `itsuki.svg`, `ichika.svg` là nền SVG vẽ riêng; sửa đường dẫn trong `js/art.js` nếu thay sang `.png`).
- Biểu cảm nhân vật (10 biểu cảm mỗi người): `assets/characters/<sister>/<expr>.png` với `expr` là:
  `neutral`, `happy`, `laugh`, `smug`, `tease`, `blush`, `surprised`, `thinking`, `pout`, `sad`.
  Hiện đã có ảnh AI gốc `yotsuba/neutral.png` và `miku/neutral.png`; các biểu cảm/nhân vật còn lại dùng lớp SVG tương thích và **tự động chuyển sang ảnh thật** ngay khi bạn chép file `.png` cùng tên vào đúng thư mục.
- Avatar người chơi: `assets/player/avatar.png`.
