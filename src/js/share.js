// 생애록을 그림 파일로 저장해요. 기기 안에서만 만들고 어디에도 보내지 않아요.
const W = 1080; const PAD = 72;
export function drawBook(info) {
  const cv = document.createElement('canvas');
  const c = cv.getContext('2d');
  const font = (size, bold) => `${bold ? 700 : 400} ${size}px ${getComputedStyle(document.body).fontFamily}`;
  const wrap = (text, size, bold, width) => {
    c.font = font(size, bold);
    const out = []; let line = '';
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (c.measureText(next).width <= width) { line = next; continue; }
      if (line) out.push(line);
      line = word;
      while (c.measureText(line).width > width) { // 띄어쓰기 없는 긴 글은 글자에서 끊어요
        let n = line.length; while (c.measureText(line.slice(0, n)).width > width) n--;
        out.push(line.slice(0, n)); line = line.slice(n);
      }
    }
    return [...out, line];
  };
  const blocks = [];
  let y = 0;
  const add = (text, size, { bold = false, color = '#16211f', gap = 0, indent = 0 } = {}) => {
    y += gap;
    for (const line of wrap(text, size, bold, W - PAD * 2 - indent)) { blocks.push({ line, size, bold, color, x: PAD + indent, y: y + size }); y += size * 1.5; }
  };
  y = 250;
  add(info.title, 60, { bold: true });
  add(info.sub, 32, { color: '#47545a' });
  for (const s of info.sections) {
    add(s.head, 36, { bold: true, color: info.accent, gap: 36 });
    s.lines.forEach((l) => add(l, 32, { gap: 6 }));
  }
  const H = Math.max(1350, Math.ceil(y + 90));
  cv.width = W; cv.height = H;
  c.fillStyle = '#f5f7f6'; c.fillRect(0, 0, W, H);
  c.fillStyle = info.page; c.fillRect(0, 0, W, 190);
  c.fillStyle = '#fff'; c.font = font(34, true); c.fillText('70만 년째 환생 중이지만', PAD, 84); c.fillText('매번 새롭습니다', PAD, 134);
  c.textAlign = 'right'; c.font = font(34, false); c.fillText(info.era, W - PAD, 134); c.textAlign = 'left';
  for (const b of blocks) { c.font = font(b.size, b.bold); c.fillStyle = b.color; c.fillText(b.line, b.x, b.y); }
  return cv;
}
export function saveBook(info, fileName) {
  drawBook(info).toBlob((blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = fileName; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }, 'image/png');
}
