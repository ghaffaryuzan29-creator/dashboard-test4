// ─── THEME ────────────────────────────────────────────────────────────────────
export const C = {
  bg: "#0D0F14", surface: "#13161E", surfaceUp: "#1A1E29",
  border: "#222636", borderLight: "#2A2F42",
  accent: "#4FFFB0", accentDim: "#4FFFB015", accentMid: "#4FFFB040",
  blue: "#5B9CF6", blueDim: "#5B9CF615",
  orange: "#FF9B54", orangeDim: "#FF9B5415",
  red: "#FF5370", redDim: "#FF537015",
  purple: "#C792EA", purpleDim: "#C792EA15",
  yellow: "#FFCB6B",
  teal: "#26C6DA",
  pink: "#F48FB1",
  text: "#E4E8F0", textMid: "#7A84A0", textDim: "#3D4560",
  mono: "'IBM Plex Mono', monospace", sans: "'Plus Jakarta Sans', sans-serif",
  shopee: "#FF5722", shopeeDim: "#FF572215",
  meta: "#1877F2", metaDim: "#1877F215",
  boost: "#FF9B54",
};

// ─── FORMAT HELPERS ───────────────────────────────────────────────────────────
export function fmtIDR(val) {
  if (!val && val !== 0) return "—";
  if (val >= 1e9) return `Rp ${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `Rp ${(val / 1e6).toFixed(1)}M`;
  return `Rp ${(val / 1e3).toFixed(0)}K`;
}
export function fmtNum(val) {
  if (!val && val !== 0) return "—";
  if (val >= 1e6) return `${(val / 1e6).toFixed(2)}M`;
  if (val >= 1e3) return `${(val / 1e3).toFixed(1)}K`;
  return val.toLocaleString("id-ID");
}
export function fmtPct(val, dec = 2) {
  if (!val && val !== 0) return "—";
  return `${val.toFixed(dec)}%`;
}
export function calcDelta(curr, prev) {
  if (!prev || prev === 0) return null;
  const pct = ((curr - prev) / prev) * 100;
  return { pct: parseFloat(pct.toFixed(1)), up: pct > 0 };
}

// ─── SHARED UI COMPONENTS ─────────────────────────────────────────────────────
export function DeltaBadge({ curr, prev, invert = false }) {
  if (!prev) return null;
  const delta = calcDelta(curr, prev);
  if (!delta) return null;
  const isGood = invert ? !delta.up : delta.up;
  const color = isGood ? C.accent : C.red;
  return (
    <span style={{ fontSize: 9, fontFamily: C.mono, color, marginLeft: 4 }}>
      {delta.up ? "▲" : "▼"}{Math.abs(delta.pct)}%
    </span>
  );
}

export function MiniSelect({ value, onChange, options, color }) {
  return (
    <div style={{ position: "relative" }}>
      <select value={value} onChange={e => onChange(e.target.value)}
        style={{ appearance: "none", WebkitAppearance: "none", background: C.surfaceUp, color: color || C.text, border: `1px solid ${color ? color + "50" : C.border}`, borderRadius: 8, padding: "6px 28px 6px 12px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", outline: "none" }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <span style={{ position: "absolute", right: 9, top: "50%", transform: "translateY(-50%)", color: color || C.textDim, fontSize: 9, pointerEvents: "none" }}>▼</span>
    </div>
  );
}

export function ToggleTabs({ value, onChange, options, color }) {
  return (
    <div style={{ display: "flex", background: C.surfaceUp, borderRadius: 10, border: `1px solid ${C.border}`, padding: 3, gap: 2 }}>
      {options.map(o => (
        <button key={o.value} onClick={() => onChange(o.value)}
          style={{ background: value === o.value ? (color || C.blue) + "30" : "transparent", color: value === o.value ? (color || C.blue) : C.textDim, border: `1px solid ${value === o.value ? (color || C.blue) + "50" : "transparent"}`, borderRadius: 7, padding: "5px 14px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", transition: "all 0.15s" }}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Divider() {
  return <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`, margin: "36px 0" }} />;
}
