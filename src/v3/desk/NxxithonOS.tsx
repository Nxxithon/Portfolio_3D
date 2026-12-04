import { useState } from 'react';
import {
  PORTFOLIO,
  type ProjectItem,
} from '../../data/portfolio';
import actionSheetUrl from '../../scene/character/oak-action-sheet.jpg';
import type { StudioLightingTheme } from './deskState';

type OsTab = 'identity' | 'portals' | 'stack' | 'signal';

type BadgeMood = 'focused' | 'excited' | 'wink';

const BADGE_CROPS: Record<BadgeMood, { label: string; bgPos: string }> = {
  focused: { label: 'Focused', bgPos: '94.2% 11%' },
  excited: { label: 'Excited', bgPos: '94.2% 46%' },
  wink: { label: 'Playful Wink', bgPos: '94.5% 81%' },
};

interface NxxithonOSProps {
  isFocused: boolean;
  lightingTheme: StudioLightingTheme;
  onExitFocus: () => void;
  onToggleLighting: () => void;
  onLaunchPortal: (project: ProjectItem) => void;
}

/**
 * Crisp 960x540 vector OS rendered directly onto the 3D Ultrawide OLED monitor.
 * Note (B1.1 & B1.2): Avoids nested backdrop-filter inside CSS3D/transformed HTML
 * to keep subpixel text razor-sharp, and disables pointer-events when not focused
 * so page wheel scrolling never gets trapped.
 */
export function NxxithonOS({
  isFocused,
  lightingTheme,
  onExitFocus,
  onToggleLighting,
  onLaunchPortal,
}: NxxithonOSProps) {
  const [tab, setTab] = useState<OsTab>('identity');
  const [badgeMood, setBadgeMood] = useState<BadgeMood>('focused');

  return (
    <div
      className={`nxx-os-screen ${isFocused ? 'focused' : 'preview-only'}`}
      style={{ pointerEvents: isFocused ? 'auto' : 'none' }}
    >
      {/* Top OS Status Bar */}
      <div className="nxx-os-topbar">
        <div className="nxx-os-brand">
          <span className="nxx-os-dot" />
          <span>nxxithonOS v3.0 · ~/studio</span>
        </div>

        <div className="nxx-os-top-actions">
          <button
            type="button"
            className="nxx-os-chip"
            onClick={onToggleLighting}
          >
            lamp: {lightingTheme === 'midnight' ? 'midnight' : 'sunset'}
          </button>
          {isFocused ? (
            <button
              type="button"
              className="nxx-os-chip accent"
              onClick={onExitFocus}
            >
              ← studio overview (Esc)
            </button>
          ) : (
            <span className="nxx-os-hint">click monitor to interact ↗</span>
          )}
        </div>
      </div>

      {/* Main OS Body */}
      <div className="nxx-os-body">
        {/* Left Navigation Dock */}
        <aside className="nxx-os-sidebar">
          <button
            type="button"
            className={`nxx-os-nav ${tab === 'identity' ? 'active' : ''}`}
            onClick={() => setTab('identity')}
          >
            <span>01</span> Identity
          </button>
          <button
            type="button"
            className={`nxx-os-nav ${tab === 'portals' ? 'active' : ''}`}
            onClick={() => setTab('portals')}
          >
            <span>02</span> 3D Portals
          </button>
          <button
            type="button"
            className={`nxx-os-nav ${tab === 'stack' ? 'active' : ''}`}
            onClick={() => setTab('stack')}
          >
            <span>03</span> Architecture
          </button>
          <button
            type="button"
            className={`nxx-os-nav ${tab === 'signal' ? 'active' : ''}`}
            onClick={() => setTab('signal')}
          >
            <span>04</span> Signal
          </button>
        </aside>

        {/* Active OS Workspace Pane */}
        <div className="nxx-os-main">
          {tab === 'identity' && (
            <div className="nxx-os-identity-grid">
              {/* Developer ID Card featuring your 2D anime reaction portraits cleanly */}
              <div className="nxx-id-card">
                <div
                  className="nxx-id-avatar"
                  style={{
                    backgroundImage: `url(${actionSheetUrl})`,
                    backgroundSize: '920% auto',
                    backgroundPosition: BADGE_CROPS[badgeMood].bgPos,
                  }}
                />
                <div className="nxx-id-meta">
                  <div className="nxx-id-name">{PORTFOLIO.name}</div>
                  <div className="nxx-id-loc">{PORTFOLIO.location}</div>
                </div>
                <div className="nxx-id-moods">
                  {(Object.keys(BADGE_CROPS) as BadgeMood[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className={`nxx-mood-pill ${badgeMood === m ? 'active' : ''}`}
                      onClick={() => setBadgeMood(m)}
                    >
                      {BADGE_CROPS[m].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="nxx-os-bio-col">
                <h2>{PORTFOLIO.role}</h2>
                <p>{PORTFOLIO.bio}</p>
                <div className="nxx-os-cta-row">
                  <button
                    type="button"
                    className="nxx-os-primary-btn"
                    onClick={() => setTab('portals')}
                  >
                    Explore 3D Portals →
                  </button>
                  <button
                    type="button"
                    className="nxx-os-ghost-btn"
                    onClick={() => setTab('signal')}
                  >
                    Open Contact
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'portals' && (
            <div className="nxx-os-portals-list">
              {PORTFOLIO.projects.map((p) => (
                <div key={p.id} className="nxx-os-portal-row">
                  <div>
                    <div className="nxx-portal-title">
                      <span>{p.index}</span> {p.title}
                    </div>
                    <div className="nxx-portal-sub">
                      {p.category} · {p.stack.join(' · ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="nxx-os-primary-btn compact"
                    onClick={() => onLaunchPortal(p)}
                  >
                    Fly Into Portal ↗
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'stack' && (
            <div className="nxx-os-stack-grid">
              {PORTFOLIO.skills.map((group) => (
                <div key={group.group} className="nxx-stack-card">
                  <div className="nxx-stack-head">{group.group}</div>
                  <ul>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {tab === 'signal' && (
            <div className="nxx-os-signal">
              <h2>Let&apos;s Engineer Something Memorable</h2>
              <p>
                Available for interactive WebGL products, shader systems, and
                creative frontend architecture.
              </p>
              <div className="nxx-signal-links">
                {PORTFOLIO.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="nxx-os-primary-btn"
                  >
                    {l.label} ↗
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
