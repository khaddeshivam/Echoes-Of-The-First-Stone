/** Shared visual tokens for the 1280x720 Phaser UI. Keep values in logical game pixels. */
export const UI = Object.freeze({
  width: 1280,
  height: 720,
  safe: 24,
  color: {
    ink: 0x0b1419,
    panel: 0x0f1d22,
    panelRaised: 0x172a2f,
    panelHover: 0x29423f,
    border: 0x6d9388,
    teal: 0x87c6b8,
    gold: 0xd5aa64,
    goldSoft: 0xe7c988,
    text: 0xf5ead3,
    muted: 0x9daea6,
    success: 0x8db58b,
    warning: 0xd5aa64,
    error: 0xbb6f63,
  },
  hex: {
    gold: '#d5aa64',
    goldSoft: '#e7c988',
    text: '#f5ead3',
    muted: '#9daea6',
    teal: '#87c6b8',
    success: '#8db58b',
    warning: '#d5aa64',
    error: '#bb6f63',
  },
  font: {
    display: 'Georgia, serif',
    body: 'monospace',
    title: '34px',
    section: '24px',
    button: '17px',
    bodySize: '18px',
    objective: '16px',
    meta: '12px',
    key: '15px',
  },
  depth: {
    background: -30,
    menu: 10,
    hud: 50,
    objective: 70,
    notification: 86,
    interaction: 92,
    dialogue: 100,
    choice: 120,
    pause: 180,
    modal: 200,
  },
  motion: { hover: 120, reveal: 180, dismiss: 130, toast: 180 },
});

export function clamp01(value) {
  return Math.max(0, Math.min(1, Number(value) || 0));
}
