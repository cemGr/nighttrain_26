/** Maße und Bewegungen der 360×800-Bühne (rein, ohne DOM). */
import { WOFF, WSTEP } from './art/artwork';

export const STAGE = { width: 360, height: 800 } as const;
const PHONE_MAX_WIDTH = 480;

/** Skalierung der Bühne: Auf Handys bildschirmfüllend, sonst höchstens 100 % mit runden Ecken. */
export function stageScale(width: number, height: number): { scale: number; radius: number } {
  const phone = width <= PHONE_MAX_WIDTH;
  let scale = Math.min(width / STAGE.width, height / STAGE.height);
  if (!phone) scale = Math.min(scale, 1);
  return { scale: Number(scale.toFixed(4)), radius: phone ? 0 : 22 };
}

/** Welcher Waggon ist bei dieser Scroll-Position zu sehen? -1 = Lok. */
export function wagonAtScroll(x: number): number {
  if (x < WOFF / 2) return -1;
  return Math.max(0, Math.min(3, Math.round((x - WOFF) / WSTEP)));
}

export function scrollTargetFor(wagon: number, maxScroll: number): number {
  return Math.max(0, Math.min(maxScroll, wagon < 0 ? 0 : WOFF + wagon * WSTEP));
}

export const easeInOutCubic = (p: number): number =>
  p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
