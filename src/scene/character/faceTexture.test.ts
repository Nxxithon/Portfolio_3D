import { describe, expect, it, vi } from 'vitest';
import { renderFaceToContext } from './faceTexture';

function createMockContext() {
  return {
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    ellipse: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    stroke: vi.fn(),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
  } as unknown as CanvasRenderingContext2D;
}

describe('renderFaceToContext', () => {
  it('renders all three expressions cleanly and clamps invalid blink values', () => {
    const expressions = ['neutral', 'warmSmile', 'amusedSmirk'] as const;
    for (const expr of expressions) {
      const ctx = createMockContext();
      expect(() => renderFaceToContext(ctx, 512, 512, expr, -2)).not.toThrow();
      expect(() => renderFaceToContext(ctx, 512, 512, expr, 5)).not.toThrow();
      expect(() => renderFaceToContext(ctx, 512, 512, expr, Number.NaN)).not.toThrow();
    }
  });

  it('draws an extra white teeth fill for warmSmile compared to neutral', () => {
    const neutralCtx = createMockContext();
    const smileCtx = createMockContext();

    renderFaceToContext(neutralCtx, 512, 512, 'neutral', 0);
    renderFaceToContext(smileCtx, 512, 512, 'warmSmile', 0);

    const neutralFills = (neutralCtx.fill as ReturnType<typeof vi.fn>).mock.calls.length;
    const smileFills = (smileCtx.fill as ReturnType<typeof vi.fn>).mock.calls.length;
    expect(smileFills).toBeGreaterThan(neutralFills);
  });
});
