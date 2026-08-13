import type { Theme } from "./themes";

export interface CardFields {
  name: string;
  tagline: string;
  title: string;
  skills: string[];
}

/**
 * Load and process an uploaded image file.
 * Handles HEIC conversion and returns a ready-to-draw HTMLImageElement.
 */
export async function loadAndProcessImage(
  file: File
): Promise<HTMLImageElement> {
  let blob: Blob = file;

  // Detect HEIC files
  const isHeic =
    file.type === "image/heic" ||
    file.type === "image/heif" ||
    /\.heic$/i.test(file.name) ||
    /\.heif$/i.test(file.name);

  if (isHeic) {
    const heic2any = (await import("heic2any")).default;
    const converted = await heic2any({
      blob: file,
      toType: "image/jpeg",
      quality: 0.92,
    });
    blob = Array.isArray(converted) ? converted[0] : converted;
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}

/**
 * Smart crop: center-crops an image to fill a target aspect ratio.
 */
function smartCrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const targetRatio = dw / dh;
  const imgRatio = img.width / img.height;

  let sx: number, sy: number, sw: number, sh: number;

  if (imgRatio > targetRatio) {
    // Image is wider — crop sides
    sh = img.height;
    sw = sh * targetRatio;
    sx = (img.width - sw) / 2;
    sy = 0;
  } else {
    // Image is taller — crop top/bottom
    sw = img.width;
    sh = sw / targetRatio;
    sx = 0;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

/**
 * Draw a circular image with a gradient border.
 */
function drawCircularImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  radius: number,
  theme: Theme,
  borderWidth: number = 6
) {
  // Gradient border ring
  const grad = ctx.createLinearGradient(
    cx - radius,
    cy - radius,
    cx + radius,
    cy + radius
  );
  grad.addColorStop(0, theme.primary);
  grad.addColorStop(0.5, theme.accent);
  grad.addColorStop(1, theme.primary);

  ctx.beginPath();
  ctx.arc(cx, cy, radius + borderWidth, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Clip and draw image
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  smartCrop(
    ctx,
    img,
    cx - radius,
    cy - radius,
    radius * 2,
    radius * 2
  );
  ctx.restore();
}

/**
 * Draws a subtle grid pattern (tech/circuit vibe).
 */
function drawGridPattern(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: Theme
) {
  ctx.strokeStyle = theme.primary + "0a";
  ctx.lineWidth = 1;
  const gap = 40;

  for (let x = 0; x < width; x += gap) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gap) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Random dots at intersections
  ctx.fillStyle = theme.primary + "15";
  for (let x = 0; x < width; x += gap) {
    for (let y = 0; y < height; y += gap) {
      if (Math.random() > 0.7) {
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

/**
 * Draws decorative corner accents on the frame.
 */
function drawCornerAccents(
  ctx: CanvasRenderingContext2D,
  size: number,
  theme: Theme
) {
  const len = 60;
  const offset = 30;
  const width = 3;

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = width;
  ctx.lineCap = "round";

  // Top-left
  ctx.beginPath();
  ctx.moveTo(offset, offset + len);
  ctx.lineTo(offset, offset);
  ctx.lineTo(offset + len, offset);
  ctx.stroke();

  // Top-right
  ctx.beginPath();
  ctx.moveTo(size - offset - len, offset);
  ctx.lineTo(size - offset, offset);
  ctx.lineTo(size - offset, offset + len);
  ctx.stroke();

  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(offset, size - offset - len);
  ctx.lineTo(offset, size - offset);
  ctx.lineTo(offset + len, size - offset);
  ctx.stroke();

  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(size - offset - len, size - offset);
  ctx.lineTo(size - offset, size - offset);
  ctx.lineTo(size - offset, size - offset - len);
  ctx.stroke();
}

/**
 * Render PFP Frame — 1080x1080 square with branded frame overlay.
 */
export function renderPFPFrame(
  img: HTMLImageElement,
  fields: CardFields,
  canvas: HTMLCanvasElement,
  theme: Theme
) {
  const SIZE = 1080;
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;

  // Draw photo (center-cropped to fill)
  smartCrop(ctx, img, 0, 0, SIZE, SIZE);

  // Semi-transparent dark overlay for contrast
  const overlay = ctx.createRadialGradient(
    SIZE / 2,
    SIZE / 2,
    SIZE * 0.3,
    SIZE / 2,
    SIZE / 2,
    SIZE * 0.7
  );
  overlay.addColorStop(0, "rgba(0,0,0,0)");
  overlay.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, SIZE, SIZE);

  // Gradient border ring
  const borderWidth = 18;
  const grad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
  grad.addColorStop(0, theme.primary);
  grad.addColorStop(0.5, theme.accent);
  grad.addColorStop(1, theme.primary);

  ctx.strokeStyle = grad;
  ctx.lineWidth = borderWidth;
  ctx.strokeRect(
    borderWidth / 2,
    borderWidth / 2,
    SIZE - borderWidth,
    SIZE - borderWidth
  );

  // Inner subtle border
  ctx.strokeStyle = "rgba(255,255,255,0.1)";
  ctx.lineWidth = 1;
  ctx.strokeRect(30, 30, SIZE - 60, SIZE - 60);

  // Corner accents
  drawCornerAccents(ctx, SIZE, theme);

  // Helper to force Title Case on text
  const titleCase = (str: string) => {
    if (!str) return "";
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  };

  const cName = titleCase(fields.name || "");
  const cTagline = titleCase(fields.tagline || "");

  // Bottom text area with glass effect
  const textAreaHeight = 180; // Reduced since we only have 2 lines now
  const textAreaY = SIZE - textAreaHeight - 20;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(20, textAreaY, SIZE - 40, textAreaHeight, 16);
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fill();
  ctx.strokeStyle = theme.primary + "50";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // User Name as Headline (replaces HH GOA 2026)
  ctx.font = "bold 64px 'Outfit', sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText(cName || "HH GOA 2026", SIZE / 2, textAreaY + 80);

  // User tagline
  if (cTagline) {
    ctx.font = "italic 32px 'Space Grotesk', sans-serif";
    ctx.fillStyle = theme.accent;
    ctx.fillText(cTagline, SIZE / 2, textAreaY + 135, SIZE - 100);
  }

  // Small decorative line above text area
  const lineGrad = ctx.createLinearGradient(SIZE * 0.2, 0, SIZE * 0.8, 0);
  lineGrad.addColorStop(0, "transparent");
  lineGrad.addColorStop(0.3, theme.primary);
  lineGrad.addColorStop(0.7, theme.accent);
  lineGrad.addColorStop(1, "transparent");
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(SIZE * 0.2, textAreaY - 10);
  ctx.lineTo(SIZE * 0.8, textAreaY - 10);
  ctx.stroke();

  // Top-left badge
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(20, 20, 160, 48, 24);
  ctx.fillStyle = "rgba(0,0,0,0.6)";
  ctx.fill();
  ctx.font = "bold 16px 'Space Grotesk', sans-serif";
  ctx.fillStyle = theme.primary;
  ctx.textAlign = "center";
  ctx.fillText("#FrameInGoa", 100, 50);
  ctx.restore();
}

/**
 * Draws a dot-grid texture overlay across the entire card.
 */
function drawDotGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  theme: Theme
) {
  const gap = 20;
  ctx.fillStyle = theme.primary + "08";
  for (let x = gap; x < width; x += gap) {
    for (let y = gap; y < height; y += gap) {
      ctx.beginPath();
      ctx.arc(x, y, 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Draws a decorative QR-code-like pattern (not a real QR code).
 */
function drawQRPattern(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  theme: Theme
) {
  const cellSize = size / 9;
  const startX = cx - size / 2;
  const startY = cy - size / 2;

  const pattern = [
    [1,1,1,0,1,0,1,1,1],
    [1,0,1,0,0,1,1,0,1],
    [1,1,1,0,1,0,1,1,1],
    [0,0,0,1,0,1,0,0,0],
    [1,0,1,0,1,0,1,0,1],
    [0,1,0,1,0,1,0,0,0],
    [1,1,1,0,1,0,1,1,1],
    [1,0,1,0,0,1,1,0,1],
    [1,1,1,0,1,0,1,1,1],
  ];

  ctx.fillStyle = theme.primary + "30";
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (pattern[row][col]) {
        ctx.fillRect(
          startX + col * cellSize + 0.5,
          startY + row * cellSize + 0.5,
          cellSize - 1,
          cellSize - 1
        );
      }
    }
  }

  ctx.strokeStyle = theme.primary + "15";
  ctx.lineWidth = 1;
  ctx.strokeRect(startX, startY, size, size);
}

/**
 * Apply accent text shadow glow to canvas text.
 */
function setTextGlow(ctx: CanvasRenderingContext2D, color: string, blur: number = 4) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
}

function clearShadow(ctx: CanvasRenderingContext2D) {
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
}

/**
 * Helper to draw organic leaf/swoosh shapes
 */
function drawLeaf(
  ctx: CanvasRenderingContext2D,
  startX: number,
  startY: number,
  cp1X: number,
  cp1Y: number,
  cp2X: number,
  cp2Y: number,
  endX: number,
  endY: number,
  fillColor: string
) {
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.bezierCurveTo(cp1X, cp1Y, cp2X, cp2Y, endX, endY);
  // Curve back to form a leaf (simple symmetric return for now, or just fill to corner)
  ctx.lineTo(startX, endY); // simplistic bounding
  ctx.lineTo(startX, startY);
  ctx.fillStyle = fillColor;
  ctx.fill();
}

/**
 * Render ID Card — Vertical Physical Badge Design
 * 750x1200 portrait, organic layered leaf shapes, rectangular photo.
 */
export function renderIDCard(
  img: HTMLImageElement,
  fields: CardFields,
  canvas: HTMLCanvasElement,
  theme: Theme
) {
  const W = 750;
  const H = 1200;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // ===== BACKGROUND =====
  ctx.fillStyle = theme.surface;
  ctx.fillRect(0, 0, W, H);

  // Background subtle gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, theme.background);
  bgGrad.addColorStop(1, theme.surface);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // ===== ORGANIC SHAPES (Top Right) =====
  ctx.save();
  // Shape 1 (Large underlying)
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W / 2, 0);
  ctx.bezierCurveTo(W * 0.6, H * 0.1, W * 0.4, H * 0.25, W, H * 0.35);
  ctx.closePath();
  ctx.fillStyle = theme.primary + "60";
  ctx.fill();

  // Shape 2 (Mid)
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W * 0.65, 0);
  ctx.bezierCurveTo(W * 0.8, H * 0.15, W * 0.6, H * 0.2, W, H * 0.25);
  ctx.closePath();
  ctx.fillStyle = theme.accent + "80";
  ctx.fill();

  // Shape 3 (Top foreground)
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W * 0.8, 0);
  ctx.bezierCurveTo(W * 0.9, H * 0.08, W * 0.75, H * 0.12, W, H * 0.18);
  ctx.closePath();
  ctx.fillStyle = theme.primary;
  ctx.fill();
  ctx.restore();

  // ===== ORGANIC SHAPES (Bottom Left) =====
  ctx.save();
  // Shape 1 (Large underlying)
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.6);
  ctx.bezierCurveTo(W * 0.3, H * 0.7, W * 0.2, H * 0.85, W * 0.6, H);
  ctx.closePath();
  ctx.fillStyle = theme.accent + "60";
  ctx.fill();

  // Shape 2 (Mid)
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.75);
  ctx.bezierCurveTo(W * 0.2, H * 0.8, W * 0.1, H * 0.9, W * 0.4, H);
  ctx.closePath();
  ctx.fillStyle = theme.primary + "90";
  ctx.fill();

  // Shape 3 (Foreground)
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, H * 0.85);
  ctx.bezierCurveTo(W * 0.1, H * 0.9, W * 0.05, H * 0.95, W * 0.2, H);
  ctx.closePath();
  ctx.fillStyle = theme.accent;
  ctx.fill();
  ctx.restore();

  // Helper to force Title Case on text
  const titleCase = (str: string) => {
    if (!str) return "";
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
  };

  const cName = titleCase(fields.name || "Your Name");
  const cTitle = titleCase(fields.title);
  const cTagline = titleCase(fields.tagline);

  // ===== EVENT LOGO / HEADER =====
  ctx.font = "bold 28px 'Outfit', sans-serif";
  ctx.fillStyle = theme.text;
  ctx.textAlign = "center";
  ctx.fillText("HH GOA 2026", W / 2, 70);

  // ===== PHOTO (Large, Centered, Rectangular with rounded corners) =====
  const photoW = 550;
  const photoH = 550;
  const photoX = (W - photoW) / 2;
  const photoY = 120;
  const photoRadius = 32;

  // Photo drop shadow
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.3)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 10;
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, photoRadius);
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.restore();

  // Photo clip and draw
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, photoRadius);
  ctx.clip();
  smartCrop(ctx, img, photoX, photoY, photoW, photoH);
  ctx.restore();

  // Photo border
  ctx.strokeStyle = theme.primary + "40";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, photoRadius);
  ctx.stroke();

  // ===== NAME, TITLE, TAGLINE (Centered below photo) =====
  let textY = photoY + photoH + 70;

  // Name (Massive bold font)
  ctx.font = "900 64px 'Outfit', sans-serif";
  ctx.fillStyle = theme.text;
  ctx.textAlign = "center";
  
  // Wrap name if incredibly long, but normally it fits centered
  const words = cName.split(" ");
  let line = "";
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > (W - 80) && i > 0) {
      ctx.fillText(line, W / 2, textY);
      line = words[i] + " ";
      textY += 68;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, W / 2, textY);

  // Title / Role
  if (cTitle) {
    textY += 55;
    ctx.font = "bold 32px 'Space Grotesk', sans-serif";
    ctx.fillStyle = theme.accent;
    ctx.fillText(cTitle, W / 2, textY);
  }

  // Tagline
  if (cTagline) {
    textY += 45;
    ctx.font = "italic 22px 'Space Grotesk', sans-serif";
    ctx.fillStyle = theme.textMuted;
    ctx.fillText(
      cTagline.length > 50 ? cTagline.substring(0, 47) + "..." : cTagline,
      W / 2, textY
    );
  }

  // ===== SKILLS PILLS (Bottom section) =====
  if (fields.skills.length > 0) {
    let currentY = textY + 60;
    
    // First, calculate total width of all pills to center the row
    const pillHeight = 44;
    const pillPadding = 24;
    const pillGap = 16;
    ctx.font = "600 18px 'Space Grotesk', sans-serif";
    
    // For simplicity, assuming skills fit on one line or we center the first line
    // If it overflows, we wrap it
    let lines = [];
    let currentLine = [];
    let currentLineWidth = 0;
    const maxW = W - 100;

    for (const skill of fields.skills) {
      const cSkill = titleCase(skill);
      const textWidth = ctx.measureText(cSkill).width;
      const pillWidth = textWidth + pillPadding * 2;

      if (currentLineWidth + pillWidth > maxW && currentLine.length > 0) {
        lines.push({ items: currentLine, width: currentLineWidth - pillGap });
        currentLine = [];
        currentLineWidth = 0;
      }
      currentLine.push({ text: cSkill, width: pillWidth });
      currentLineWidth += pillWidth + pillGap;
    }
    if (currentLine.length > 0) {
      lines.push({ items: currentLine, width: currentLineWidth - pillGap });
    }

    for (const l of lines) {
      let pillX = (W - l.width) / 2;
      for (const item of l.items) {
        // Pill background
        ctx.beginPath();
        ctx.roundRect(pillX, currentY - pillHeight + 12, item.width, pillHeight, pillHeight / 2);
        ctx.fillStyle = theme.primary;
        ctx.fill();

        // Pill text
        ctx.fillStyle = theme.background; // Dark text on light primary
        ctx.textAlign = "left";
        ctx.fillText(item.text, pillX + pillPadding, currentY + 3);

        pillX += item.width + pillGap;
      }
      currentY += pillHeight + pillGap;
    }
  }

  // ===== BOTTOM FOOTER (Pass type & Hashtag) =====
  const bottomY = H - 50;
  
  // Left: Builder Pass
  ctx.font = "bold 18px 'Space Grotesk', sans-serif";
  ctx.fillStyle = theme.text;
  ctx.textAlign = "left";
  ctx.fillText("BUILDER PASS • 2026", 50, bottomY);

  // Right: Hashtag
  ctx.font = "bold 24px 'Outfit', sans-serif";
  ctx.fillStyle = theme.accent;
  ctx.textAlign = "right";
  ctx.fillText("#FrameInGoa", W - 50, bottomY);
}

/**
 * Export canvas as a downloadable PNG blob.
 */
export async function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  // Use modern File System Access API first if available. 
  // This completely bypasses download managers like IDM that intercept blobs/data URIs 
  // and strip the filename/extension.
  if ('showSaveFilePicker' in window) {
    try {
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, "image/png"));
      if (blob) {
        const handle = await (window as any).showSaveFilePicker({
          suggestedName: filename,
          types: [{
            description: 'PNG Image',
            accept: { 'image/png': ['.png'] },
          }],
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return; // Success
      }
    } catch (err: any) {
      // If user aborted the save dialog, just exit.
      if (err.name === 'AbortError') return;
      console.error("SaveFilePicker failed, falling back:", err);
    }
  }

  // Fallback for older browsers or if the API fails
  const url = canvas.toDataURL("image/png", 1.0);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

/**
 * Get the Share to X intent URL.
 */
export function getShareURL(): string {
  const text = encodeURIComponent(
    "Just got my HH Goa 2026 builder pass! 🏖️🚀 See you there!\n\nGet yours →"
  );
  return `https://twitter.com/intent/tweet?text=${text}&hashtags=FrameInGoa`;
}
