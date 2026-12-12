import * as THREE from 'three';

/**
 * Create a crisp glowing holographic label sprite texture for an orbiting skill node.
 */
export function createSkillLabelTexture(text, hexColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Pill backdrop
  const padX = 28;
  const boxH = 66;
  const boxY = (canvas.height - boxH) / 2;
  ctx.font = '600 28px "JetBrains Mono", monospace';
  const metrics = ctx.measureText(text);
  const boxW = Math.min(canvas.width - 20, metrics.width + padX * 2);
  const boxX = (canvas.width - boxW) / 2;

  ctx.fillStyle = 'rgba(10, 14, 23, 0.84)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = hexColor;
  ctx.shadowColor = hexColor;
  ctx.shadowBlur = 14;
  roundRect(ctx, boxX, boxY, boxW, boxH, 12);
  ctx.stroke();

  // Text
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#e2e8f0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1, boxW - 24);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Create a high-resolution holographic card texture for a 3D floating project panel.
 */
export function createProjectCardTexture(project) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');

  const accent = project.color || '#00f0ff';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, 'rgba(12, 19, 34, 0.94)');
  grad.addColorStop(1, 'rgba(18, 16, 40, 0.94)');
  ctx.fillStyle = grad;
  roundRect(ctx, 12, 12, canvas.width - 24, canvas.height - 24, 24);
  ctx.fill();

  // Subtle grid lines inside card
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 36; x < canvas.width - 36; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 24);
    ctx.lineTo(x, canvas.height - 24);
    ctx.stroke();
  }
  for (let y = 36; y < canvas.height - 36; y += 48) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(canvas.width - 24, y);
    ctx.stroke();
  }

  // Outer glowing border
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.shadowColor = accent;
  ctx.shadowBlur = 20;
  roundRect(ctx, 12, 12, canvas.width - 24, canvas.height - 24, 24);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Top badge
  ctx.fillStyle = `${accent}22`;
  roundRect(ctx, 44, 44, 240, 40, 10);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 44, 44, 240, 40, 10);
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '700 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`// ${project.badge}`, 62, 65);

  // Project Title
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 44px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(project.name, 44, 134);

  // Description wrapped
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '400 22px "Space Grotesk", system-ui, sans-serif';
  wrapText(ctx, project.description, 44, 192, canvas.width - 88, 32, 3);

  // Stack pills
  let chipX = 44;
  const chipY = 326;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  for (const tech of project.stack.slice(0, 5)) {
    const w = ctx.measureText(tech).width + 28;
    if (chipX + w > canvas.width - 44) break;
    ctx.fillStyle = 'rgba(139, 92, 246, 0.22)';
    roundRect(ctx, chipX, chipY, w, 38, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.55)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, chipX, chipY, w, 38, 8);
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(tech, chipX + 14, chipY + 20);
    chipX += w + 12;
  }

  // Footer metrics bar
  ctx.fillStyle = `${accent}18`;
  roundRect(ctx, 44, 392, canvas.width - 88, 48, 10);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`TELEMETRY: ${project.metrics}`, 60, 417, 450);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('INSPECT ↗', canvas.width - 60, 417);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  let line = '';
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lineCount++;
      if (lineCount >= maxLines) {
        ctx.fillText(`${line}...`, x, y);
        return;
      }
      ctx.fillText(line, x, y);
      line = words[i];
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y);
  }
}
