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
- **5 độ khó tương ứng 5 chị em + chế độ Hội đồng `5 chị em Nakano`**:
  - **Yotsuba (Dễ)**, **Nino (Trung bình)**, **Miku (Khó)**, **Itsuki (Cực khó)**, **Ichika (Tinh ranh)**.
  - **5 chị em Nakano (`Tinh ranh ×5`)**: cả 5 chị em bí mật bàn bạc bằng thuật toán tinh ranh để chọn nước thắng nhanh nhất (không lộ chiến thuật), đồng thời ngẫu nhiên 1–5 chị em tung bong bóng trêu chọc/làm phiền ở rìa bàn cờ mà không che ô đánh.
- **Tự động chơi lại tức thì**: ngay khi nhân vật dứt lời câu kết (thắng / thua / hòa), ván mới tự bắt đầu ngay (0 giây chờ) trên **mọi chế độ** (vẫn có nút `Về Menu`).
- **Hàng đợi giọng nói tuần tự + câu chờ `12s`**: mọi câu thoại (gồm bot và người chơi) xếp hàng phát lần lượt, nói hết câu mới chuyển câu tiếp theo; nếu bạn chờ `12 giây` chưa đánh, nhân vật sẽ kêu **"buồn ngủ quá~~~"**.
- **4 chế độ bàn cờ**: `3 ô (3×3)`, `4 ô (5×5)`, `5 ô (20×20)`, `6 ô (25×25)`.
- **Tương tác menu & trong trận**: chạm nhân vật ở menu để trò chuyện, thanh thiện cảm lưu cục bộ, gallery **10 biểu cảm/chị em**; trong trận nhân vật người chơi và bot **tự động đối thoại khích tướng/trêu nghẹo/cổ vũ – đáp lời nhau** (bạn chỉ cần tập trung đánh cờ).
- **3 ngôn ngữ giọng nói (`JP` / `EN` / `VI`) + giọng người chơi đáp trả**: chuyển nhanh ngay trên thanh trên cùng; lưu trong `assets/voices/<lang>/<speaker>/<line_id>.mp3` (`speaker` gồm 5 chị em và `player`).
- **Tốc độ & cao độ đã tối ưu**:
  - Yotsuba: JA `+16Hz / +10%`, EN `+4Hz / +8%`, VI `+8Hz / +10%`
  - Nino: JA `+9Hz / +18%`, EN `+3Hz / +16%`, VI `+4Hz / +18%`
  - Miku: JA `-6Hz / +8%`, EN `-4Hz / +8%`, VI `-3Hz / +8%`
  - Itsuki: JA `-1Hz / +2%`, EN `+0Hz / +2%`, VI `+0Hz / +2%`
  - Ichika: JA `-10Hz / +15%`, EN `-8Hz / +14%`, VI `-5Hz / +14%`
  - Toàn bộ 435 file MP3 đã cắt khoảng lặng đầu/cuối và chuẩn hóa âm lượng bằng `scripts/optimize_audio.py` (`ffmpeg` `-16 LUFS`, mono `24kHz`).
- **Hỗ trợ giao diện điện thoại (`≤768px` & `≤480px`)**: thanh công cụ gọn, bố cục dọc một tay (Bot strip → Bàn cờ → Player strip → Đối thoại), **pinch-to-zoom 2 ngón** & kéo di chuyển vùng bàn cờ, gallery tự chia 2–3 cột.

## Thay giọng AI clone giống giọng gốc (≥75%)
Ứng dụng đọc trực tiếp file MP3 theo cấu trúc `assets/voices/<lang>/<speaker>/<line_id>.mp3` (danh sách đầy đủ nằm trong `assets/voices/manifest.json`).
Bạn chỉ cần thay file `.mp3` cùng tên bằng output từ mô hình clone giọng của bạn (RVC, GPT-SoVITS, ElevenLabs, Fish Audio...) — **không cần sửa code**.

## Thay hình ảnh nhân vật / background / avatar
- Background: `assets/backgrounds/<sister>.png` (hiện có `yotsuba.png` từ AI; `nino.svg`, `miku.svg`, `itsuki.svg`, `ichika.svg` là nền SVG vẽ riêng; sửa đường dẫn trong `js/art.js` nếu thay sang `.png`).
- Biểu cảm nhân vật (10 biểu cảm mỗi người): `assets/characters/<sister>/<expr>.png` với `expr` là:
  `neutral`, `happy`, `laugh`, `smug`, `tease`, `blush`, `surprised`, `thinking`, `pout`, `sad`.
  Hiện **cả 5 chị em** (`yotsuba`, `nino`, `miku`, `itsuki`, `ichika`) đều đã có ảnh AI gốc **`neutral.png`** đồng bộ nét vẽ; 9 biểu cảm phụ còn lại dùng lớp phản ứng anime phủ lên ảnh AI gốc và **tự động chuyển sang ảnh thật** ngay khi bạn chép file `.png` cùng tên vào đúng thư mục.
- Avatar người chơi: `assets/player/avatar.png`.
