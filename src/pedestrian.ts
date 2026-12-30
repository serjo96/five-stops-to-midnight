// Horizontal body anchor and sole line, measured in each source frame.
export const winterAnchors = [
  [[99, 172], [91, 171], [84, 173], [86, 173]],
  [[90, 171], [82, 172], [81, 172], [82, 172]],
  [[100, 170], [87, 171], [85, 172], [86, 172]],
  [[87, 170], [83, 170], [78, 171], [84, 171]],
];
export const riversideAnchors = [
  [126, 237], [117, 236], [120, 236], [120, 237],
];
export const viennaAnchors = [
  [[121, 239], [120, 239], [121, 239], [119, 240]],
  [[121, 238], [117, 239], [119, 238], [121, 239]],
  [[124, 239], [123, 240], [125, 239], [124, 240]],
  [[130, 235], [130, 237], [128, 235], [133, 237]],
];
export const beijingAnchors = [
  [[163, 246], [161, 248], [157, 247], [153, 248]],
  [[150, 244], [150, 244], [146, 244], [142, 245]],
  [[162, 248], [156, 250], [158, 247], [157, 250]],
];

export function stride(distance: number, height: number) {
  return Math.floor(Math.abs(distance) / (height * 0.0475)) % 8;
}

// Each row contains a complete cycle, with the feet aligned to the cell baseline.
export function drawWalkFrame(
  g: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  rows: number,
  row: number,
  phase: number,
  height: number,
) {
  const cell = sheet.width / 8;
  const frameHeight = sheet.height / rows;
  const width = Math.round(height * cell / frameHeight);
  g.drawImage(sheet, phase * cell, row * frameHeight, cell, frameHeight,
    -width / 2, -height, width, height);
}

export function drawPedestrianPose(
  g: CanvasRenderingContext2D,
  sheet: HTMLImageElement,
  rows: number,
  row: number,
  pose: number,
  height: number,
  anchor: number[],
  phase?: number,
) {
  const cellWidth = sheet.width / 4;
  const cellHeight = sheet.height / rows;
  const scale = height / cellHeight;
  const [center, sole] = anchor;
  if (phase !== undefined) {
    const sx = pose * cellWidth;
    const sy = row * cellHeight;
    const top = Math.round(sole * 0.59);
    const spread = [1, 0.78, 0.46, 0.78][phase % 4];
    const rise = Math.round((1 - spread) * height * 0.045);
    const bodyY = -Math.round(sole * scale) - rise;
    const bodyX = -Math.round(center * scale);
    g.drawImage(sheet, sx, sy, cellWidth, top, bodyX, bodyY, cellWidth * scale, top * scale);
    // Close the stride progressively from the knees to the soles.
    for (let i = 0; i < 6; i++) {
      const start = top + (sole - top) * i / 6;
      const end = top + (sole - top) * (i + 1) / 6;
      const factor = 1 - (1 - spread) * (i + 1) / 6;
      const y = Math.round(bodyY + start * scale + rise * i / 6);
      const bottom = Math.round(bodyY + end * scale + rise * (i + 1) / 6);
      g.drawImage(sheet, sx, sy + start, cellWidth, end - start,
        bodyX * factor, y, cellWidth * scale * factor, bottom - y);
    }
    return;
  }
  g.drawImage(sheet, pose * cellWidth, row * cellHeight, cellWidth, cellHeight,
    -Math.round(center * scale), -Math.round(sole * scale),
    Math.round(cellWidth * scale), height);
}
