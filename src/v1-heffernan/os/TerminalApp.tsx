import { useState } from 'react';
import { PORTFOLIO } from '../../data/portfolio';

interface HistoryEntry {
  cmd: string;
  output: string[];
}

const INITIAL_HISTORY: HistoryEntry[] = [
  {
    cmd: 'neofetch',
    output: [
      '  _   ___  ____  __    nxxithon@studio-workstation',
      ' | \\ | \\ \\/ /\\ \\/ /    ---------------------------',
      ' |  \\| |\\  /  \\  /     OS: NxxithonOS v1.0 (Spatial WebGL)',
      ' | |\\  |/  \\  /  \\     GPU: Three.js WebGL2 + GLSL',
      ' |_| \\_/_/\\_\\/_/\\_\\    Stack: TypeScript · R3F · GSAP',
      '                       Type "help" to list commands.',
    ],
  },
];

export function TerminalApp() {
  const [history, setHistory] = useState<HistoryEntry[]>(INITIAL_HISTORY);
  const [input, setInput] = useState('');

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    const lower = trimmed.toLowerCase();

    if (!trimmed) return;
    if (lower === 'clear') {
      setHistory([]);
      setInput('');
      return;
    }

    let output: string[];
    if (lower === 'help') {
      output = [
        'Available commands:',
        '  whoami     — display developer summary',
        '  projects   — list featured 3D & engineering builds',
        '  skills     — print technical stack',
        '  neofetch   — workstation hardware & OS banner',
        '  contact    — print GitHub & email endpoints',
        '  clear      — clear terminal buffer',
      ];
    } else if (lower === 'whoami') {
      output = [
        `${PORTFOLIO.name} — ${PORTFOLIO.role}`,
        PORTFOLIO.bio,
      ];
    } else if (lower === 'projects' || lower === 'ls') {
      output = PORTFOLIO.projects.map(
        (p) => `[${p.index}] ${p.title} (${p.category}, ${p.year}) — ${p.role}`
      );
    } else if (lower === 'skills') {
      output = PORTFOLIO.skills.map(
        (s) => `${s.group.padEnd(11, ' ')} ${s.items.join(' · ')}`
      );
    } else if (lower === 'contact') {
      output = PORTFOLIO.links.map((l) => `→ ${l.href}`);
    } else if (lower === 'neofetch') {
      output = INITIAL_HISTORY[0].output;
    } else {
      output = [`zsh: command not found: ${trimmed} (try "help")`];
    }

    setHistory((prev) => [...prev, { cmd: trimmed, output }]);
    setInput('');
  };

  return (
    <div className="h1-terminal">
      <div className="h1-term-chips">
        {['help', 'whoami', 'projects', 'skills', 'neofetch', 'clear'].map(
          (c) => (
            <button key={c} type="button" onClick={() => runCommand(c)}>
              {c}
            </button>
          )
        )}
      </div>

      <div className="h1-term-log">
        {history.map((item, idx) => (
          <div key={idx} className="h1-term-entry">
            <div className="h1-term-prompt">
              <span>nxxithon@studio ~ %</span> {item.cmd}
            </div>
            {item.output.map((line, lIdx) => (
              <pre key={lIdx}>{line}</pre>
            ))}
          </div>
        ))}
      </div>

      <form
        className="h1-term-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
        }}
      >
        <span>nxxithon@studio ~ %</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type a command..."
          aria-label="Terminal command input"
        />
      </form>
    </div>
  );
}
