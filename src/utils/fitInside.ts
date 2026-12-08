export function fitInside(sourceWidth: number, sourceHeight: number, width: number, height: number) {
  return Math.min(width / sourceWidth, height / sourceHeight);
}
