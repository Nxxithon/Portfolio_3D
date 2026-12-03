import { describe, expect, it, vi } from 'vitest';
import { renderFaceToContext } from './faceTexture';

function createMockContext() {
  return {
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: '',
  } as unknown as CanvasRenderingContext2D;
}

describe('renderFaceToContext (pixel-art face)', () => {
  it('renders all three expressions cleanly and clamps invalid blink values', () => {
    const expressions = ['neutral', 'warmSmile', 'amusedSmirk'] as const;
    for (const expr of expressions) {
      const ctx = createMockContext();
      expect(() => renderFaceToContext(ctx, 128, 128, expr, -2)).not.toThrow();
      expect(() => renderFaceToContext(ctx, 128, 128, expr, 5)).not.toThrow();
      expect(() => renderFaceToContext(ctx, 128, 128, expr, Number.NaN)).not.toThrow();
    }
  });

  it('draws more pixel rects for warmSmile (teeth + outline) than neutral', () => {
    const neutralCtx = createMockContext();
    const smileCtx = createMockContext();

    renderFaceToContext(neutralCtx, 128, 128, 'neutral', 0);
    renderFaceToContext(smileCtx, 128, 128, 'warmSmile', 0);

    const neutralCalls = (neutralCtx.fillRect as ReturnType<typeof vi.fn>).mock.calls.length;
    const smileCalls = (smileCtx.fillRect as ReturnType<typeof vi.fn>).mock.calls.length;
    expect(smileCalls).toBeGreaterThan(neutralCalls);
  });
});
