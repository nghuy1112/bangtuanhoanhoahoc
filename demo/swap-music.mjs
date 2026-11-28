/**
 * Công cụ đổi nhạc nền 1 chạm cho video NGUYÊN TỬ 3D (OpenDesign HyperFrames Edit).
 * Toàn bộ nhịp cắt, hiệu ứng zoom phóng và chuyển cảnh đã được dựng khóa chuẩn 102 BPM
 * (đúng tempo chuẩn của MONTAGEM ZORA - Funk Slowed).
 *
 * Cách dùng:
 *   1. Đặt file nhạc của bạn (ví dụ: montagem-zora-slowed.mp3) vào thư mục demo/
 *   2. Chạy lệnh:
 *        node swap-music.mjs montagem-zora-slowed.mp3 [offset_giay]
 *      (offset_giay mặc định = 0, dùng để căn chỉnh giây bắt đầu khớp đoạn drop nếu cần)
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const audioArg = process.argv[2];
const offsetSec = process.argv[3] || '0';

if (!audioArg) {
  console.log('Cách dùng: node swap-music.mjs <file-nhac.mp3> [offset_giay]');
  process.exit(1);
}

const videoIn = path.join(__dirname, 'nguyen-tu-3d-openmotion-edit.mp4');
const audioIn = path.isAbsolute(audioArg) ? audioArg : path.join(__dirname, audioArg);
const videoOut = path.join(__dirname, 'nguyen-tu-3d-montagem-zora.mp4');

if (!fs.existsSync(audioIn)) {
  console.error('Không tìm thấy file nhạc:', audioIn);
  process.exit(1);
}

// Try system ffmpeg or bundled ffmpeg-static
const bundledFfmpeg =
  'C:/Users/SingPC/.gemini/antigravity/brain/6f68ec60-85e2-484b-8867-f1193bd3b57e/scratch/video-studio/node_modules/ffmpeg-static/ffmpeg.exe';
const ffmpegBin = fs.existsSync(bundledFfmpeg) ? bundledFfmpeg : 'ffmpeg';

const res = spawnSync(
  ffmpegBin,
  [
    '-y',
    '-i', videoIn,
    '-ss', String(offsetSec),
    '-stream_loop', '-1',
    '-i', audioIn,
    '-map', '0:v:0',
    '-map', '1:a:0',
    '-c:v', 'copy',
    '-c:a', 'aac',
    '-b:a', '192k',
    '-shortest',
    '-movflags', '+faststart',
    videoOut,
  ],
  { stdio: 'inherit' }
);

if (res.status === 0) {
  console.log('\nĐã ghép nhạc thành công (giữ nguyên 100% chất lượng 1080p):', videoOut);
} else {
  process.exit(res.status || 1);
}
