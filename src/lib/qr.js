// QR 생성과 스캔 (블록체인과 무관한 화면 기능).

import QRCode from 'qrcode';
import { Html5Qrcode } from 'html5-qrcode';

export async function drawQr(canvas, text) {
  await QRCode.toCanvas(canvas, text, { width: 264, margin: 1, errorCorrectionLevel: 'M' });
}

export function downloadCanvas(canvas, filename) {
  const a = document.createElement('a');
  a.href = canvas.toDataURL('image/png');
  a.download = filename;
  a.click();
}

// 카메라로 스캔. 반환값은 멈추는 함수.
export async function startCamera(elementId, onText) {
  const scanner = new Html5Qrcode(elementId);
  let stopped = false;
  const stop = async () => {
    if (stopped) return;
    stopped = true;
    try { await scanner.stop(); scanner.clear(); } catch { /* 이미 멈춤 */ }
  };
  await scanner.start(
    { facingMode: 'environment' },
    { fps: 10, qrbox: 220 },
    async (text) => { await stop(); onText(text); },
    () => {},
  );
  return stop;
}

// QR 이미지 파일에서 읽기
export async function scanFile(elementId, file) {
  const scanner = new Html5Qrcode(elementId);
  try {
    return await scanner.scanFile(file, false);
  } finally {
    scanner.clear();
  }
}
