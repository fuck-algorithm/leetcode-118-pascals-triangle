export const MOTION = {
  position: 260,
} as const;

export type MotionToken = keyof typeof MOTION;

export function motionDuration(token: MotionToken, speed: number, reducedMotion = false): number {
  if (reducedMotion) return 0;
  const safeSpeed = Number.isFinite(speed) && speed > 0 ? speed : 1;
  return MOTION[token] / safeSpeed;
}
