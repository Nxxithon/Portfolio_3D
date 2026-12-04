import { useState } from 'react';
import { PORTFOLIO } from '../../data/portfolio';

const CODE_FILES: Record<string, string[]> = {
  'scene.ts': [
    ...PORTFOLIO.codeSnippet,
    '',
    '// Workstation Camera & Multi-Window OS Bridge',
    'export function mountWorkstation(canvas: HTMLCanvasElement) {',
    '  const foley = new FoleyAudioEngine();',
    '  const desktop = createInitialDesktopState();',
    '  return { foley, desktop, targetFps: 60 };',
    '}',
  ],
  'lusionGlass.glsl': [
    '// Style v2: Thin-Film Iridescent & Curl-Noise Flow',
    'uniform float uTime;',
    'uniform vec2 uPointer;',
    '',
    'vec3 thinFilmSpectrum(float fresnel) {',
    '  vec3 a = vec3(0.52, 0.68, 0.88);',
    '  vec3 b = vec3(0.38, 0.34, 0.42);',
    '  return a + b * cos(6.28318 * (fresnel + vec3(0.08, 0.24, 0.45)));',
    '}',
  ],
  'projects.json': PORTFOLIO.projects.flatMap((p) => [
    `{ "id": "${p.id}", "title": "${p.title}", "category": "${p.category}", "year": "${p.year}" },`,
  ]),
};

export function CodeStudioApp() {
  const fileNames = Object.keys(CODE_FILES);
  const [activeFile, setActiveFile] = useState(fileNames[0]);
  const lines = CODE_FILES[activeFile];

  return (
    <div className="h1-codestudio">
      <div className="h1-cs-tabs">
        {fileNames.map((fn) => (
          <button
            key={fn}
            type="button"
            className={`h1-cs-tab ${activeFile === fn ? 'active' : ''}`}
            onClick={() => setActiveFile(fn)}
          >
            {fn}
          </button>
        ))}
      </div>

      <div className="h1-cs-editor">
        {lines.map((line, i) => (
          <div key={i} className="h1-cs-line">
            <span className="h1-cs-gutter">{String(i + 1).padStart(2, '0')}</span>
            <span
              className={
                line.trim().startsWith('//')
                  ? 'comment'
                  : line.includes('export ') ||
                    line.includes('uniform ') ||
                    line.includes('const ')
                  ? 'keyword'
                  : line.includes('"')
                  ? 'string'
                  : ''
              }
            >
              {line || ' '}
            </span>
          </div>
        ))}
      </div>

      <div className="h1-cs-status">
        <span>main* · TypeScript / GLSL</span>
        <span>UTF-8 · 60 FPS · WebGL2</span>
      </div>
    </div>
  );
}
