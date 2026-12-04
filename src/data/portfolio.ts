export type AvatarExpression =
  | 'neutral'
  | 'warmSmile'
  | 'amusedSmirk'
  | 'focused'
  | 'excited'
  | 'playfulWink';

export type AvatarPose = 'chill' | 'wave' | 'present' | 'devMode' | 'thinking';

export type ProjectCategory = 'All' | 'WebGL' | 'Frontend' | 'Systems';

export const PROJECT_CATEGORIES: ReadonlyArray<ProjectCategory> = [
  'All',
  'WebGL',
  'Frontend',
  'Systems',
];

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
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

export const ILLUSTRATED_EXPRESSION_ORDER: ReadonlyArray<AvatarExpression> = [
  'neutral',
  'warmSmile',
  'amusedSmirk',
  'focused',
  'excited',
  'playfulWink',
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
  focused: {
    label: 'Focused',
    command: 'mood.set("focused")',
  },
  excited: {
    label: 'Excited',
    command: 'mood.set("excited")',
  },
  playfulWink: {
    label: 'Playful Wink',
    command: 'mood.set("playfulWink")',
  },
};

/**
 * Edit this file to customize your identity, projects, skills, and links.
 */
export const PORTFOLIO: PortfolioData = {
  handle: 'nxxithon',
  name: 'Nxxithon',
  role: 'Creative Developer & Graphics Engineer',
  tagline:
    'Engineering interactive 3D worlds, real-time shaders, and expressive web interfaces.',
  location: 'Bangkok, TH',
  status: '©2026 · open to collaborate',
  bio: 'Software engineer focused on real-time 3D graphics, Three.js choreography, and tactile frontend systems. I bridge low-level rendering math with editorial motion so digital experiences feel effortless at 60fps.',
  codeSnippet: [
    '// ~/nxxithon/scene.ts',
    'export const engineer = {',
    '  handle: "Nxxithon",',
    '  focus: ["Three.js", "GLSL", "TypeScript"],',
    '  craft: "interactive-3d-web",',
    '  fpsTarget: 60,',
    '};',
    '',
    'renderWorld(engineer, { mode: "unseen" });',
  ],
  skills: [
    {
      group: 'graphics/',
      items: ['Three.js', 'WebGL / GLSL', 'React Three Fiber', 'Procedural Shaders'],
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
      category: 'WebGL',
      role: 'Portfolio Website, Immersive WebGL',
      year: '2026',
      summary:
        'A browser-based real-time raymarching and fluid-noise playground with live uniform telemetry and procedural audio reactivity.',
      challenge:
        'Maintaining crisp 60fps fragment shaders across mid-range GPUs using adaptive resolution scaling and single-pass FBO ping-ponging.',
      stack: ['Three.js', 'GLSL', 'TypeScript', 'Web Audio'],
      accentColor: '#5b8ec9',
      secondaryColor: '#132338',
      shaderVariant: 0,
      liveUrl: 'https://github.com/Nxxithon/Portfolio_3D',
      repoUrl: 'https://github.com/Nxxithon/Portfolio_3D',
    },
    {
      id: 'kinetix-grid',
      index: '02',
      title: 'Kinetix Spatial OS',
      category: 'Frontend',
      role: 'Interactive Design & Motion Engineering',
      year: '2026',
      summary:
        'An experimental spatial workspace combining deterministic keyboard navigation with physics-damped 3D viewports.',
      challenge:
        'Synchronizing accessible DOM focus states and screen-reader semantics with a continuously moving 3D camera rail.',
      stack: ['React Three Fiber', 'GSAP', 'Lenis', 'TypeScript'],
      accentColor: '#d4956a',
      secondaryColor: '#2d1f18',
      shaderVariant: 1,
      liveUrl: 'https://github.com/Nxxithon/Portfolio_3D',
      repoUrl: 'https://github.com/Nxxithon/Portfolio_3D',
    },
    {
      id: 'pulse-telemetry',
      index: '03',
      title: 'Pulse Mesh Telemetry',
      category: 'Systems',
      role: 'Real-Time Data Visualization & WebGL',
      year: '2025',
      summary:
        'Real-time 3D node-graph visualizer streaming distributed service latency as instanced WebGL geometry.',
      challenge:
        'Rendering 50,000+ live telemetry particles via GPU instancing and custom vertex attributes with zero main-thread jank.',
      stack: ['Three.js', 'InstancedMesh', 'WebSockets', 'Vite'],
      accentColor: '#6fa8dc',
      secondaryColor: '#162436',
      shaderVariant: 2,
      liveUrl: 'https://github.com/Nxxithon/Portfolio_3D',
      repoUrl: 'https://github.com/Nxxithon/Portfolio_3D',
    },
    {
      id: 'monolith-archive',
      index: '04',
      title: 'Monolith Design Archive',
      category: 'WebGL',
      role: 'Brand, Digital Gallery & Shaders',
      year: '2025',
      summary:
        'A sculptural virtual gallery showcasing generative typography and custom cel-shaded artifacts along an architectural hall.',
      challenge:
        'Balancing stylized non-photorealistic shading with sunlit architectural colonnades and zero external 3D asset bloat.',
      stack: ['Three.js', 'Custom Shaders', 'React', 'CSS Tokens'],
      accentColor: '#9882c4',
      secondaryColor: '#221c33',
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
