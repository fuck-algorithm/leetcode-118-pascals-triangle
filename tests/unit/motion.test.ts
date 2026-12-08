import { describe, expect, it } from 'vitest';
import { MOTION, motionDuration } from '../../src/animation/motion';

describe('motionDuration', () => {
  it('uses the one-times position token at normal speed', () => {
    expect(motionDuration('position', 1)).toBe(MOTION.position);
    expect(motionDuration('position', 1)).toBeLessThanOrEqual(260);
  });

  it('scales animation duration down with playback speed', () => {
    expect(motionDuration('position', 2)).toBe(MOTION.position / 2);
    expect(motionDuration('position', 3)).toBe(MOTION.position / 3);
  });

  it('disables JavaScript transitions for reduced motion', () => {
    expect(motionDuration('position', 1, true)).toBe(0);
  });

  it('guards against invalid playback rates', () => {
    expect(motionDuration('position', 0)).toBe(MOTION.position);
  });
});
