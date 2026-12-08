# Âm thanh nguyên tố

Website phát một tệp MP3 giới thiệu cho mỗi nguyên tố. Tên nguyên tố dùng giọng [Amy tiếng Anh](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/amy/medium), sau đó dùng giọng [VAIS1000 tiếng Việt](https://huggingface.co/rhasspy/piper-voices/tree/main/vi/vi_VN/vais1000/medium) của [Piper](https://github.com/OHF-Voice/piper1-gpl).

Tên tệp theo ký hiệu hóa học, ví dụ `Na.mp3` cho Sodium và `Cu.mp3` cho Copper. Khi bật âm thanh, trình duyệt phát lời giới thiệu trước rồi dùng cùng giọng tiếng Việt để đọc phần hồ sơ chi tiết. Trình duyệt chỉ tải mô hình khi mở hồ sơ trong lúc bật âm thanh. Mô hình và chuỗi âm vị đi kèm nằm trong `src/assets/narration-engine`.

Trọng số VAIS1000 được lấy nguyên bản từ kho giọng Piper của Rhasspy. [Thẻ mô hình](https://huggingface.co/rhasspy/piper-voices/blob/main/vi/vi_VN/vais1000/medium/MODEL_CARD) ghi nguồn dữ liệu huấn luyện là bộ tiếng nói VAIS-1000, với giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Sau khi sửa dữ liệu nguyên tố hoặc cách đọc trong `src/data/elementNarration.ts`, cập nhật chuỗi âm vị bằng Node.js 22.18 trở lên và `piper-tts` 1.8 trở lên trong môi trường Python. Dùng tệp cấu hình đi cùng mô hình VAIS1000.

```sh
node scripts/generate-narration-inputs.mjs path/to/vi_VN-vais1000-medium.onnx.json
```
