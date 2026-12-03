export type AvatarExpression = 'neutral' | 'warmSmile' | 'amusedSmirk';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  role: string;
  year: string;
  summary: string;
  challenge: string;
  stack: string[];
  accentColor: string;
  secondaryColor: string;
  shaderVariant: 0 | 1 | 2 | 3;
  liveUrl: string;
  repoUrl: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface PortfolioLink {
  label: string;
  href: string;
}

export interface PortfolioData {
  handle: string;
  name: string;
  role: string;
  tagline: string;
  location: string;
  status: string;
  bio: string;
  codeSnippet: string[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  links: PortfolioLink[];
}

export const EXPRESSION_ORDER: ReadonlyArray<AvatarExpression> = [
  'neutral',
  'warmSmile',
  'amusedSmirk',
];

export const EXPRESSION_META: Record<
  AvatarExpression,
  { label: string; command: string }
> = {
  neutral: {
    label: 'Neutral',
    command: 'mood.set("neutral")',
  },
  warmSmile: {
    label: 'Warm Smile',
    command: 'mood.set("warmSmile")',
  },
  amusedSmirk: {
    label: 'Amused Smirk',
    command: 'mood.set("amusedSmirk")',
  },
};

/**
 * Edit this file to customize your identity, projects, skills, and links.
 * All 3D monoliths, HUD labels, and case-study drawers read directly from here.
 */
export const PORTFOLIO: PortfolioData = {
  handle: 'Nxxithon',
  name: 'Nxxithon',
  role: 'Creative Developer & Graphics Engineer',
  tagline:
    'Engineering interactive 3D worlds, real-time shaders, and expressive web interfaces.',
  location: 'Bangkok, TH',
  status: 'status: open_to_collaborate',
  bio: 'Software engineer focused on real-time 3D graphics, Three.js choreography, and tactile frontend systems. I bridge low-level rendering math with editorial motion so digital products feel alive at 60fps.',
  codeSnippet: [
    '// ~/nxxithon/scene.ts',
    'export const engineer = {',
    '  handle: "Nxxithon",',
    '  focus: ["Three.js", "GLSL", "TypeScript"],',
    '  craft: "interactive-3d-web",',
    '  fpsTarget: 60,',
    '};',
    '',
    'renderWorld(engineer, { mode: "experience" });',
  ],
  skills: [
    {
      group: 'graphics/',
      items: ['Three.js', 'WebGL / GLSL', 'React Three Fiber', 'Procedural Meshes'],
    },
    {
      group: 'frontend/',
      items: ['TypeScript', 'React', 'GSAP & Lenis', 'Design Systems'],
    },
    {
      group: 'systems/',
      items: ['Vite', 'Node.js', 'Web Audio API', 'Performance Profiling'],
    },
  ],
  projects: [
    {
      id: 'aether-synth',
      index: '01',
      title: 'Aether Shader Lab',
      role: 'WebGL & GLSL Engineering',
      year: '2026',
      summary:
        'A browser-based real-time raymarching and fluid-noise playground with live uniform telemetry and procedural audio reactivity.',
      challenge:
        'Maintaining crisp 60fps fragment shaders across mid-range GPUs using adaptive resolution scaling and single-pass FBO ping-ponging.',
      stack: ['Three.js', 'GLSL', 'TypeScript', 'Web Audio'],
      accentColor: '#9ec1e3',
      secondaryColor: '#274060',
      shaderVariant: 0,
      liveUrl: 'https://github.com/Nxxithon/Portfolio_3D',
      repoUrl: 'https://github.com/Nxxithon/Portfolio_3D',
    },
    {
      id: 'kinetix-grid',
      index: '02',
      title: 'Kinetix Spatial OS',
      role: 'Creative Frontend & Motion',
      year: '2026',
      summary:
        'An experimental spatial workspace combining deterministic keyboard navigation with physics-damped 3D viewports.',
      challenge:
        'Synchronizing accessible DOM focus states and screen-reader semantics with a continuously moving 3D camera rail.',
      stack: ['React Three Fiber', 'GSAP', 'Lenis', 'TypeScript'],
      accentColor: '#d4a276',
      secondaryColor: '#3a2d24',
      shaderVariant: 1,
      liveUrl: 'https://github.com/Nxxithon/Portfolio_3D',
      repoUrl: 'https://github.com/Nxxithon/Portfolio_3D',
    },
    {
      id: 'pulse-telemetry',
      index: '03',
      title: 'Pulse Mesh Telemetry',
      role: 'Full-Stack & Data Visualization',
      year: '2025',
      summary:
        'Real-time 3D node-graph visualizer streaming distributed service latency as instanced WebGL geometry.',
      challenge:
        'Rendering 50,000+ live telemetry particles via GPU instancing and custom vertex attributes with zero main-thread jank.',
      stack: ['Three.js', 'InstancedMesh', 'WebSockets', 'Vite'],
      accentColor: '#7eb8da',
      secondaryColor: '#1b2b3d',
      shaderVariant: 2,
      liveUrl: 'https://github.com/Nxxithon/Portfolio_3D',
      repoUrl: 'https://github.com/Nxxithon/Portfolio_3D',
    },
    {
      id: 'monolith-archive',
      index: '04',
      title: 'Monolith Design Archive',
      role: 'Interactive Art Direction',
      year: '2025',
      summary:
        'A sculptural virtual gallery showcasing generative typography and custom cel-shaded artifacts along a curved camera track.',
      challenge:
        'Balancing stylized non-photorealistic toon shading with dramatic studio rim lighting and zero external 3D asset bloat.',
      stack: ['Three.js', 'Custom Shaders', 'React', 'CSS Tokens'],
      accentColor: '#c5d6e8',
      secondaryColor: '#1e2433',
      shaderVariant: 3,
      liveUrl: 'https://github.com/Nxxithon/Portfolio_3D',
      repoUrl: 'https://github.com/Nxxithon/Portfolio_3D',
    },
  ],
  links: [
    {
      label: 'github.com/Nxxithon/Portfolio_3D',
      href: 'https://github.com/Nxxithon/Portfolio_3D',
    },
    {
      label: 'github.com/Nxxithon',
      href: 'https://github.com/Nxxithon',
    },
    {
      label: 'mailto:hello@nxxithon.dev',
      href: 'mailto:hello@nxxithon.dev',
    },
  ],
};
