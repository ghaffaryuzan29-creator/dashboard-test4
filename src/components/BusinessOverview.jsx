import React, { useState, useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, BarChart, Bar } from "recharts";
import { C, fmtIDR, fmtNum, fmtPct, calcDelta, MiniSelect, ToggleTabs, Divider } from "../theme.js";
import { MONTHLY_DATA, DAILY_DATA, PRODUCT_RAW, MONTHS_LIST } from "../data.js";

// ─── FORMAT HELPERS (local) ───────────────────────────────────────────────────
function fmtVal(val, unit) {
  if (val === null || val === undefined) return "—";
  if (unit === "idr") return fmtIDR(val);
  if (unit === "num") return fmtNum(val);
  if (unit === "pct_raw") return `${(val * 100).toFixed(2)}%`;
  if (unit === "pct_raw_monthly") return `${(val * 100).toFixed(2)}%`;
  return String(val);
}
function fmtTrendVal(val, unit) {
  if (unit === "idr") {
    if (val >= 1e9) return `${(val / 1e9).toFixed(1)}B`;
    if (val >= 1e6) return `${(val / 1e6).toFixed(0)}M`;
    return `${(val / 1e3).toFixed(0)}K`;
  }
  if (unit === "num") {
    if (val >= 1e6) return `${(val / 1e6).toFixed(1)}M`;
    if (val >= 1e3) return `${(val / 1e3).toFixed(0)}K`;
    return val;
  }
  if (unit === "pct_raw" || unit === "pct_raw_monthly") return `${(val * 100).toFixed(1)}%`;
  return val;
}
function fmtProd(val, unit) {
  if (val == null) return "—";
  if (unit === "idr") {
    if (val >= 1e9) return `${(val/1e9).toFixed(2)}B`;
    if (val >= 1e6) return `${(val/1e6).toFixed(1)}M`;
    return `${(val/1e3).toFixed(0)}K`;
  }
  if (unit === "pct2") return `${(val*100).toFixed(2)}%`;
  if (unit === "num") {
    if (val >= 1e6) return `${(val/1e6).toFixed(1)}M`;
    if (val >= 1e3) return `${(val/1e3).toFixed(1)}K`;
    return val.toLocaleString();
  }
  return val;
}

const ALL_METRICS = [
  { key: "gmv", label: "Total GMV", unit: "idr", color: C.accent, desc: "Total Penjualan" },
  { key: "orders", label: "Total Orders", unit: "num", color: C.blue, desc: "Total Pesanan" },
  { key: "visitors", label: "Visitors", unit: "num", color: C.purple, desc: "Total Pengunjung" },
  { key: "buyers", label: "Buyers", unit: "num", color: C.orange, desc: "Total Pembeli" },
  { key: "aov", label: "Avg Order Value", unit: "idr", color: C.yellow, desc: "Penjualan per Pesanan" },
  { key: "cvr", label: "Conv. Rate", unit: "pct_raw", color: C.red, desc: "Tingkat Konversi" },
  { key: "new_buyers", label: "New Buyers", unit: "num", color: C.blue, desc: "Pembeli Baru" },
  { key: "product_clicks", label: "Product Clicks", unit: "num", color: C.purple, desc: "Produk Diklik" },
  { key: "repeat_rate", label: "Repeat Rate", unit: "pct_raw_monthly", color: C.orange, desc: "Tingkat Pembelian Berulang" },
  { key: "cancelled_orders", label: "Cancelled Orders", unit: "num", color: C.red, desc: "Pesanan Dibatalkan" },
];

const PROD_METRICS = [
  { key: "sales", label: "Penjualan", unit: "idr", short: "Sales" },
  { key: "visitors", label: "Pengunjung Produk", unit: "num", short: "Visitors" },
  { key: "cvr", label: "CVR (Siap Kirim)", unit: "pct2", short: "CVR" },
  { key: "views", label: "Produk Dilihat", unit: "num", short: "Views" },
  { key: "clicks", label: "Produk Diklik", unit: "num", short: "Clicks" },
  { key: "ctr", label: "CTR", unit: "pct2", short: "CTR" },
  { key: "qty", label: "Qty Terjual", unit: "num", short: "Qty" },
  { key: "buyers", label: "Total Pembeli", unit: "num", short: "Buyers" },
  { key: "aov", label: "AOV", unit: "idr", short: "AOV" },
  { key: "add_to_cart", label: "Add to Cart", unit: "num", short: "ATC" },
  { key: "atc_rate", label: "ATC Rate", unit: "pct2", short: "ATC Rate" },
];

const METRIC_COLORS = {
  sales: "#4FFFB0", visitors: "#5B9CF6", cvr: "#FF9B54", views: "#C792EA",
  clicks: "#FFCB6B", ctr: "#FF5370", qty: "#4FC3F7", buyers: "#A5D6A7",
  aov: "#FFB74D", add_to_cart: "#CE93D8", atc_rate: "#80CBC4",
};

// ─── SCORECARD ────────────────────────────────────────────────────────────────
function Scorecard({ metricKey, selectedMonth, onToggleTrend, inTrend }) {
  const metric = ALL_METRICS.find(m => m.key === metricKey);
  const curr = MONTHLY_DATA.find(d => d.month === selectedMonth);
  const currIdx = MONTHLY_DATA.findIndex(d => d.month === selectedMonth);
  const prev = currIdx > 0 ? MONTHLY_DATA[currIdx - 1] : null;
  const val = curr ? curr[metricKey] : null;
  const prevVal = prev ? prev[metricKey] : null;
  const delta = val !== null && prevVal !== null ? calcDelta(val, prevVal) : null;
  const isUp = delta?.up;
  const isGoodUp = !["cancelled_orders", "cancelled_sales", "returned_orders"].includes(metricKey);
  const deltaColor = delta ? (isUp === isGoodUp ? C.accent : C.red) : C.textMid;
  return (
    <div onClick={() => onToggleTrend(metricKey)}
      style={{ background: C.surface, border: `1px solid ${inTrend ? metric.color + "60" : C.border}`, borderRadius: 14, padding: "18px 20px 16px", position: "relative", overflow: "hidden", cursor: "pointer", transition: "border-color 0.2s, transform 0.15s", transform: inTrend ? "translateY(-2px)" : "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: inTrend ? `linear-gradient(90deg, ${metric.color}, transparent)` : "transparent", transition: "background 0.2s" }} />
      {inTrend && <div style={{ position: "absolute", top: 10, right: 12, background: metric.color + "20", color: metric.color, fontSize: 9, fontFamily: C.mono, padding: "2px 7px", borderRadius: 20, border: `1px solid ${metric.color}40` }}>● CHART</div>}
      <div style={{ color: C.textMid, fontSize: 10, fontFamily: C.mono, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>{metric.label}</div>
      <div style={{ color: C.text, fontSize: 24, fontFamily: C.sans, fontWeight: 700, lineHeight: 1.15, marginBottom: 6 }}>{fmtVal(val, metric.unit)}</div>
      {delta ? (
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
          <span style={{ background: deltaColor + "20", color: deltaColor, fontSize: 11, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20, border: `1px solid ${deltaColor}40` }}>{delta.up ? "▲" : "▼"} {Math.abs(delta.pct)}%</span>
          <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>vs {prev ? MONTHLY_DATA.find(d => d.month === prev.month)?.label : "—"}</span>
        </div>
      ) : <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, marginTop: 4 }}>No prior period</div>}
    </div>
  );
}

// ─── TRENDLINE ────────────────────────────────────────────────────────────────
function Trendline({ selectedMetrics, viewMode, selectedMonth, monthRange }) {
  const metrics = ALL_METRICS.filter(m => selectedMetrics.includes(m.key));
  if (metrics.length === 0) return (
    <div style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center", color: C.textDim, fontFamily: C.mono, fontSize: 12 }}>Click any scorecard metric above to add it to the chart</div>
  );
  let chartData = [];
  if (viewMode === "monthly") {
    const startIdx = MONTHLY_DATA.findIndex(d => d.month === monthRange[0]);
    const endIdx = MONTHLY_DATA.findIndex(d => d.month === monthRange[1]);
    const sliceFrom = Math.max(0, startIdx === -1 ? 0 : startIdx - 1);
    const fullSlice = MONTHLY_DATA.slice(sliceFrom, endIdx === -1 ? MONTHLY_DATA.length : endIdx + 1);
    chartData = fullSlice.map((d, i) => {
      const row = { label: d.label, _month: d.month, _hidden: i === 0 && startIdx > 0 };
      metrics.forEach(m => { row[m.key] = d[m.key]; });
      return row;
    });
  } else {
    const filtered = DAILY_DATA.filter(d => d.month === selectedMonth);
    chartData = filtered.map(d => {
      const row = { label: d.date.slice(-5) };
      metrics.forEach(m => { row[m.key] = d[m.key]; });
      return row;
    });
  }
  const getMoM = (dataKey, index) => {
    if (viewMode !== "monthly" || index === 0) return null;
    const curr = chartData[index]?.[dataKey];
    const prev = chartData[index - 1]?.[dataKey];
    if (!prev || prev === 0 || curr == null) return null;
    const pct = ((curr - prev) / prev) * 100;
    const isUp = pct > 0;
    const isGoodUp = !["cancelled_orders", "cancelled_sales", "returned_orders"].includes(dataKey);
    return { pct: parseFloat(pct.toFixed(1)), isUp, good: isUp === isGoodUp };
  };
  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const idx = chartData.findIndex(d => d.label === label);
    return (
      <div style={{ background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 180 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => {
          const m = ALL_METRICS.find(m => m.key === p.dataKey);
          const mom = getMoM(p.dataKey, idx);
          return (
            <div key={i} style={{ marginBottom: i < payload.length - 1 ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                <span style={{ color: C.textMid, fontSize: 10 }}>{m?.label}</span>
              </div>
              <div style={{ color: C.text, fontSize: 13, fontWeight: 600, paddingLeft: 12 }}>{fmtVal(p.value, m?.unit)}</div>
              {mom && <div style={{ paddingLeft: 12, marginTop: 3, display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ color: mom.good ? C.accent : C.red, fontSize: 10, fontWeight: 600 }}>{mom.isUp ? "▲" : "▼"} {Math.abs(mom.pct)}%</span>
                <span style={{ color: C.textDim, fontSize: 9 }}>vs {chartData[idx - 1]?.label}</span>
              </div>}
            </div>
          );
        })}
      </div>
    );
  };
  const visibleData = chartData.filter(d => !d._hidden);
  return (
    <ResponsiveContainer width="100%" height={290}>
      <LineChart data={visibleData} margin={{ top: 12, right: 24, left: 10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
        <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 10, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} interval={viewMode === "daily" ? 4 : 0} />
        {metrics.map((m, i) => (
          <YAxis key={m.key} yAxisId={m.key} orientation={i === 0 ? "left" : "right"} tick={{ fill: m.color, fontSize: 10, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => fmtTrendVal(v, m.unit)} width={64} />
        ))}
        <Tooltip content={customTooltip} cursor={{ stroke: C.borderLight, strokeWidth: 1, strokeDasharray: "4 4" }} />
        <Legend wrapperStyle={{ fontSize: 11, fontFamily: C.mono, paddingTop: 12 }} formatter={(value) => { const m = ALL_METRICS.find(m => m.key === value); return <span style={{ color: C.textMid }}>{m?.label || value}</span>; }} />
        {metrics.map((m) => (
          <Line key={m.key} yAxisId={m.key} type="monotone" dataKey={m.key} stroke={m.color} strokeWidth={2.5} dot={viewMode === "monthly" ? { fill: m.color, r: 4, strokeWidth: 2, stroke: C.surface } : false} activeDot={{ r: 6, fill: m.color, strokeWidth: 2, stroke: C.surface }} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}

// ─── METRIC PICKER ────────────────────────────────────────────────────────────
function MetricPicker({ currentCards, onChange, onClose }) {
  const [selected, setSelected] = useState([...currentCards]);
  const toggle = (key) => {
    if (selected.includes(key)) { if (selected.length > 1) setSelected(selected.filter(k => k !== key)); }
    else { if (selected.length < 6) setSelected([...selected, key]); }
  };
  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000AA", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, width: 420, boxShadow: "0 24px 80px #00000080" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Customize Scorecards</div>
          <div style={{ color: C.textDim, fontSize: 11, fontFamily: C.mono }}>Max 6 · Min 1</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
          {ALL_METRICS.map(m => {
            const active = selected.includes(m.key);
            return (
              <div key={m.key} onClick={() => toggle(m.key)} style={{ background: active ? m.color + "15" : C.surfaceUp, border: `1px solid ${active ? m.color + "60" : C.border}`, borderRadius: 10, padding: "10px 12px", cursor: "pointer", transition: "all 0.15s" }}>
                <div style={{ color: active ? m.color : C.text, fontSize: 12, fontFamily: C.sans, fontWeight: 600 }}>{m.label}</div>
                <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, marginTop: 2 }}>{m.desc}</div>
              </div>
            );
          })}
        </div>
        <button onClick={() => { onChange(selected); onClose(); }} style={{ width: "100%", background: C.accent, color: "#000", border: "none", borderRadius: 10, padding: "12px 0", fontFamily: C.sans, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Apply ({selected.length} metrics)</button>
      </div>
    </div>
  );
}

// ─── PRODUCT TABLE ────────────────────────────────────────────────────────────
function ProductTable() {
  const [prodMonth, setProdMonth] = useState("2026-02");
  const [visMetrics, setVisMetrics] = useState(["sales", "visitors", "cvr"]);
  const [showProdModal, setShowProdModal] = useState(false);
  const [sortKey, setSortKey] = useState("sales");
  const [sortDir, setSortDir] = useState("desc");

  const dataMap = useMemo(() => {
    const m = {};
    PRODUCT_RAW.forEach(r => { if (!m[r.month]) m[r.month] = {}; m[r.month][r.kode] = r; });
    return m;
  }, []);

  const prevMonth = useMemo(() => {
    const idx = MONTHS_LIST.findIndex(m => m.value === prodMonth);
    return idx > 0 ? MONTHS_LIST[idx - 1].value : null;
  }, [prodMonth]);

  const rows = useMemo(() => {
    const curr = dataMap[prodMonth] || {};
    const prev = prevMonth ? (dataMap[prevMonth] || {}) : {};
    return Object.values(curr).map(row => ({ ...row, _prev: prev[row.kode] || null })).sort((a, b) => {
      const av = a[sortKey] ?? 0, bv = b[sortKey] ?? 0;
      return sortDir === "desc" ? bv - av : av - bv;
    });
  }, [dataMap, prodMonth, prevMonth, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortKey(key); setSortDir("desc"); }
  }
  function toggleProdMetric(key) {
    setVisMetrics(prev => prev.includes(key) ? prev.length > 1 ? prev.filter(k => k !== key) : prev : prev.length < 5 ? [...prev, key] : prev);
  }

  const metricDefs = PROD_METRICS.filter(m => visMetrics.includes(m.key));
  const prevLabel = prevMonth ? MONTHS_LIST.find(m => m.value === prevMonth)?.label : null;
  const totalSales = rows.reduce((s, r) => s + (r.sales || 0), 0);
  const totalVisitors = rows.reduce((s, r) => s + (r.visitors || 0), 0);

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.yellow, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Product Performance</div>
          <div style={{ background: C.yellow+"15", color: C.yellow, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.yellow}40` }}>{rows.length} PRODUK</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <MiniSelect value={prodMonth} onChange={setProdMonth} options={MONTHS_LIST} />
          <button onClick={() => setShowProdModal(true)} style={{ background: C.surfaceUp, color: C.textMid, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer" }}>
            ⚙ Metrik <span style={{ background: C.yellow+"22", color: C.yellow, borderRadius: 4, padding: "1px 5px", fontSize: 10 }}>{visMetrics.length}</span>
          </button>
        </div>
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <div style={{ overflowY: "auto", maxHeight: 480 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
              <thead>
                <tr style={{ background: C.surfaceUp, borderBottom: `1px solid ${C.border}`, position: "sticky", top: 0, zIndex: 2 }}>
                  <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 10, color: C.textDim, fontFamily: C.mono, fontWeight: 500, letterSpacing: "0.08em", width: 28, background: C.surfaceUp }}>#</th>
                  <th style={{ padding: "11px 14px", textAlign: "left", fontSize: 10, color: C.textDim, fontFamily: C.mono, fontWeight: 500, letterSpacing: "0.08em", background: C.surfaceUp }}>PRODUK</th>
                  {metricDefs.map(m => (
                    <React.Fragment key={m.key}>
                      <th onClick={() => toggleSort(m.key)} style={{ padding: "11px 14px", textAlign: "right", fontSize: 10, color: sortKey === m.key ? C.yellow : C.textDim, fontFamily: C.mono, fontWeight: 500, letterSpacing: "0.08em", whiteSpace: "nowrap", cursor: "pointer", userSelect: "none", background: C.surfaceUp }}>
                        {m.short.toUpperCase()} {sortKey === m.key ? (sortDir === "desc" ? "↓" : "↑") : ""}
                      </th>
                      {(m.key === "sales" || m.key === "visitors") && (
                        <th style={{ padding: "11px 10px", textAlign: "right", fontSize: 10, color: C.textDim+"99", fontFamily: C.mono, fontWeight: 500, background: C.surfaceUp, minWidth: 72 }}>SHARE</th>
                      )}
                    </React.Fragment>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => (
                  <tr key={row.kode} style={{ borderBottom: `1px solid ${C.border}22`, background: idx % 2 === 0 ? "transparent" : C.surfaceUp + "44" }}>
                    <td style={{ padding: "10px 14px", fontSize: 10, color: C.textDim, fontFamily: C.mono }}>{idx + 1}</td>
                    <td style={{ padding: "10px 14px", minWidth: 160, maxWidth: 240 }}>
                      <div style={{ fontSize: 12, color: C.text, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 230 }}>{row.name}</div>
                      <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, marginTop: 1 }}>{row.kode}</div>
                    </td>
                    {metricDefs.map(m => {
                      const curr = row[m.key];
                      const prevVal = row._prev ? row._prev[m.key] : null;
                      const change = (curr != null && prevVal != null && prevVal !== 0) ? ((curr - prevVal) / prevVal) * 100 : null;
                      const isUp = change !== null && change >= 0;
                      const sharePct = m.key === "sales" && totalSales > 0 ? (curr / totalSales) * 100
                        : m.key === "visitors" && totalVisitors > 0 ? (curr / totalVisitors) * 100 : null;
                      return (
                        <React.Fragment key={m.key}>
                          <td style={{ padding: "10px 14px", textAlign: "right", whiteSpace: "nowrap" }}>
                            <div style={{ fontSize: 12, fontFamily: C.mono, color: C.text, fontWeight: 500 }}>{fmtProd(curr, m.unit)}</div>
                            {change !== null && <div style={{ fontSize: 10, fontFamily: C.mono, marginTop: 1, color: isUp ? C.accent : C.red }}>{isUp ? "▲" : "▼"} {Math.abs(change).toFixed(1)}%</div>}
                          </td>
                          {(m.key === "sales" || m.key === "visitors") && (
                            <td style={{ padding: "10px 10px", textAlign: "right", whiteSpace: "nowrap" }}>
                              {sharePct != null ? (
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                                  <span style={{ fontSize: 11, fontFamily: C.mono, color: m.key === "sales" ? C.accent : C.purple, fontWeight: 600 }}>{sharePct.toFixed(1)}%</span>
                                  <div style={{ width: 56, height: 3, borderRadius: 2, background: C.border, overflow: "hidden" }}>
                                    <div style={{ width: `${Math.min(sharePct, 100)}%`, height: "100%", borderRadius: 2, background: m.key === "sales" ? C.accent : C.purple }} />
                                  </div>
                                </div>
                              ) : "—"}
                            </td>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 8, fontSize: 10, color: C.textDim, fontFamily: C.mono }}>Klik header kolom untuk sort · % vs {prevLabel || "bulan sebelumnya"}</div>

      {showProdModal && (
        <div style={{ position: "fixed", inset: 0, background: "#00000088", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowProdModal(false)}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: 24, width: 380, maxWidth: "90vw" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Pilih Metrik Produk</div>
              <button onClick={() => setShowProdModal(false)} style={{ background: "none", border: "none", color: C.textMid, fontSize: 18, cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {PROD_METRICS.map(m => {
                const active = visMetrics.includes(m.key);
                const disabled = !active && visMetrics.length >= 5;
                return (
                  <div key={m.key} onClick={() => !disabled && toggleProdMetric(m.key)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", borderRadius: 8, border: `1px solid ${active ? C.yellow : C.border}`, background: active ? C.yellow+"10" : C.surfaceUp, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1 }}>
                    <div>
                      <div style={{ fontSize: 12, color: active ? C.yellow : C.text, fontWeight: 600 }}>{m.label}</div>
                      <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono }}>{m.key}</div>
                    </div>
                    <div style={{ width: 16, height: 16, borderRadius: 4, border: `1.5px solid ${active ? C.yellow : C.border}`, background: active ? C.yellow : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {active && <span style={{ fontSize: 10, color: "#000", fontWeight: 700 }}>✓</span>}
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowProdModal(false)} style={{ marginTop: 16, width: "100%", background: C.yellow, color: "#000", border: "none", borderRadius: 8, padding: "10px 0", fontSize: 13, fontWeight: 700, fontFamily: C.sans, cursor: "pointer" }}>Selesai</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── PRODUCT TRENDLINE ────────────────────────────────────────────────────────
function ProductTrendline() {
  const allProducts = useMemo(() => {
    const seen = new Set(); const list = [];
    PRODUCT_RAW.forEach(r => { if (!seen.has(r.kode)) { seen.add(r.kode); list.push({ kode: r.kode, name: r.name }); } });
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const [selectedKode, setSelectedKode] = useState("");
  const [range, setRange] = useState(["2025-11", "2026-02"]);
  const [selMetrics, setSelMetrics] = useState(["sales", "visitors"]);
  const [showProdPicker, setShowProdPicker] = useState(false);
  const [showMetricPicker, setShowMetricPicker] = useState(false);
  const [search, setSearch] = useState("");

  const initRef = React.useRef(false);
  React.useEffect(() => {
    if (!initRef.current && allProducts.length > 0) {
      initRef.current = true;
      setSelectedKode(allProducts.find(p => p.name.toLowerCase().includes("elsa set"))?.kode || allProducts[0].kode);
    }
  }, [allProducts]);

  const selectedProd = allProducts.find(p => p.kode === selectedKode);
  const filteredProds = allProducts.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.kode.includes(search));

  const chartData = useMemo(() => {
    if (!selectedKode) return [];
    const si = MONTHS_LIST.findIndex(m => m.value === range[0]);
    const ei = MONTHS_LIST.findIndex(m => m.value === range[1]);
    const sliceFrom = Math.max(0, si - 1);
    const months = MONTHS_LIST.slice(sliceFrom, ei + 1);
    const lookup = {};
    PRODUCT_RAW.forEach(r => { if (!lookup[r.kode]) lookup[r.kode] = {}; lookup[r.kode][r.month] = r; });
    return months.map((m, i) => {
      const row = { label: m.label, _month: m.value, _hidden: i === 0 && si > 0 };
      selMetrics.forEach(mk => { row[mk] = lookup[selectedKode]?.[m.value]?.[mk] ?? null; });
      return row;
    });
  }, [selectedKode, range, selMetrics]);

  const visibleData = chartData.filter(d => !d._hidden);
  const lines = useMemo(() => selMetrics.map(mk => { const metDef = PROD_METRICS.find(m => m.key === mk); return { key: mk, metDef, color: METRIC_COLORS[mk] || "#aaa" }; }), [selMetrics]);

  const getMoM = (dataKey, index) => {
    if (index === 0) return null;
    const curr = visibleData[index]?.[dataKey];
    const hiddenPrev = chartData.find(d => d._hidden);
    const prev = index === 1 && hiddenPrev ? hiddenPrev[dataKey] : visibleData[index - 1]?.[dataKey];
    if (curr == null || prev == null || prev === 0) return null;
    const pct = ((curr - prev) / prev) * 100;
    return { pct: parseFloat(pct.toFixed(1)), isUp: pct > 0 };
  };

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    const idx = visibleData.findIndex(d => d.label === label);
    return (
      <div style={{ background: C.surfaceUp, border: "1px solid " + C.borderLight, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 200 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => {
          const line = lines.find(l => l.key === p.dataKey);
          if (!line) return null;
          const mom = getMoM(p.dataKey, idx);
          return (
            <div key={i} style={{ marginBottom: i < payload.length - 1 ? 10 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
                <span style={{ color: C.textMid, fontSize: 9 }}>{line.metDef?.label}</span>
              </div>
              <div style={{ color: C.text, fontSize: 13, fontWeight: 600, paddingLeft: 12 }}>{fmtProd(p.value, line.metDef?.unit)}</div>
              {mom && <div style={{ paddingLeft: 12, marginTop: 2, display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ color: mom.isUp ? C.accent : C.red, fontSize: 10, fontWeight: 600 }}>{mom.isUp ? "▲" : "▼"} {Math.abs(mom.pct)}%</span>
                <span style={{ color: C.textDim, fontSize: 9 }}>vs {visibleData[idx - 1]?.label}</span>
              </div>}
            </div>
          );
        })}
      </div>
    );
  };

  function toggleMetric(key) { setSelMetrics(prev => prev.includes(key) ? (prev.length > 1 ? prev.filter(k => k !== key) : prev) : prev.length < 4 ? [...prev, key] : prev); }
  function handleRangeStart(val) { const si = MONTHS_LIST.findIndex(m => m.value === val); const ei = MONTHS_LIST.findIndex(m => m.value === range[1]); setRange([val, si <= ei ? range[1] : val]); }
  function handleRangeEnd(val) { const si = MONTHS_LIST.findIndex(m => m.value === range[0]); const ei = MONTHS_LIST.findIndex(m => m.value === val); setRange([ei >= si ? range[0] : val, val]); }
  const dropStyle = (color) => ({ appearance: "none", WebkitAppearance: "none", background: C.surfaceUp, color: color || C.text, border: "1px solid " + (color ? color+"50" : C.border), borderRadius: 8, padding: "6px 30px 6px 12px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", outline: "none" });

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div style={{ width: 3, height: 18, background: C.orange, borderRadius: 2 }} />
        <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Product Trendline</div>
        <div style={{ background: C.orange+"15", color: C.orange, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: "1px solid " + C.orange+"40" }}>PER PRODUK</div>
      </div>
      <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 14, padding: "20px 20px 12px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>FROM</span>
            <div style={{ position: "relative" }}>
              <select value={range[0]} onChange={e => handleRangeStart(e.target.value)} style={dropStyle(C.orange)}>{MONTHS_LIST.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>
              <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: C.orange, fontSize: 9, pointerEvents: "none" }}>▼</span>
            </div>
            <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>TO</span>
            <div style={{ position: "relative" }}>
              <select value={range[1]} onChange={e => handleRangeEnd(e.target.value)} style={dropStyle(C.orange)}>{MONTHS_LIST.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>
              <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: C.orange, fontSize: 9, pointerEvents: "none" }}>▼</span>
            </div>
          </div>
          <div style={{ width: 1, height: 20, background: C.border }} />
          <button onClick={() => { setSearch(""); setShowProdPicker(true); }} style={{ background: C.surfaceUp, color: C.textMid, border: "1px solid " + C.border, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, maxWidth: 240 }}>
            <span>📦</span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: selectedProd ? C.text : C.textDim }}>{selectedProd ? selectedProd.name : "Pilih produk..."}</span>
            <span style={{ color: C.textDim, fontSize: 10, flexShrink: 0 }}>▼</span>
          </button>
          <button onClick={() => setShowMetricPicker(true)} style={{ background: C.surfaceUp, color: C.textMid, border: "1px solid " + C.border, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}>
            📊 Metrik <span style={{ background: C.blue+"25", color: C.blue, borderRadius: 4, padding: "1px 6px", fontSize: 10 }}>{selMetrics.length}</span>
          </button>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
          {lines.map(l => (
            <div key={l.key} style={{ display: "flex", alignItems: "center", gap: 5, background: l.color+"15", border: "1px solid " + l.color+"40", borderRadius: 6, padding: "3px 9px", fontSize: 10, fontFamily: C.mono }}>
              <span style={{ width: 14, height: 2, borderRadius: 1, background: l.color, display: "inline-block" }} />
              <span style={{ color: l.color, fontWeight: 600 }}>{l.metDef?.short}</span>
            </div>
          ))}
        </div>
        {visibleData.length > 0 ? (
          <ResponsiveContainer width="100%" height={290}>
            <LineChart data={visibleData} margin={{ top: 12, right: 24, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 10, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
              {lines.map((l, i) => <YAxis key={l.key} yAxisId={l.key} orientation={i % 2 === 0 ? "left" : "right"} tick={{ fill: l.color, fontSize: 10, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => fmtProd(v, l.metDef?.unit)} width={64} />)}
              <Tooltip content={customTooltip} cursor={{ stroke: C.borderLight, strokeWidth: 1, strokeDasharray: "4 4" }} />
              {lines.map(l => <Line key={l.key} yAxisId={l.key} type="monotone" dataKey={l.key} stroke={l.color} strokeWidth={2.5} dot={{ fill: l.color, r: 4, strokeWidth: 2, stroke: C.surface }} activeDot={{ r: 6 }} connectNulls />)}
            </LineChart>
          </ResponsiveContainer>
        ) : <div style={{ height: 290, display: "flex", alignItems: "center", justifyContent: "center", color: C.textDim, fontFamily: C.mono, fontSize: 12 }}>Pilih produk untuk melihat tren</div>}
        <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, textAlign: "center", marginTop: 6 }}>Hover untuk nilai dan % MoM per bulan</div>
      </div>

      {/* Product Picker Modal */}
      {showProdPicker && (
        <div style={{ position: "fixed", inset: 0, background: "#00000088", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowProdPicker(false)}>
          <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 14, padding: 24, width: 420, maxWidth: "90vw", maxHeight: "80vh", display: "flex", flexDirection: "column" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Pilih Produk</div>
              <button onClick={() => setShowProdPicker(false)} style={{ background: "none", border: "none", color: C.textMid, fontSize: 18, cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ position: "relative", marginBottom: 10 }}>
              <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Cari nama atau kode produk..." style={{ width: "100%", background: C.surfaceUp, border: "1px solid " + C.border, borderRadius: 8, padding: "8px 12px", fontSize: 12, fontFamily: C.sans, color: C.text, outline: "none", boxSizing: "border-box" }} />
            </div>
            <div style={{ overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
              {filteredProds.map(p => {
                const active = selectedKode === p.kode;
                return (
                  <div key={p.kode} onClick={() => { setSelectedKode(p.kode); setShowProdPicker(false); setSearch(""); }} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, border: "1px solid " + (active ? C.orange : C.border), background: active ? C.orange+"15" : C.surfaceUp, cursor: "pointer" }}>
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: active ? C.orange : C.textDim }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, color: active ? C.orange : C.text, fontWeight: 600 }}>{p.name}</div>
                      <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono }}>{p.kode}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Metric Picker Modal */}
      {showMetricPicker && (
        <div style={{ position: "fixed", inset: 0, background: "#00000088", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowMetricPicker(false)}>
          <div style={{ background: C.surface, border: "1px solid " + C.border, borderRadius: 14, padding: 24, width: 380, maxWidth: "90vw" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Pilih Metrik</div>
              <button onClick={() => setShowMetricPicker(false)} style={{ background: "none", border: "none", color: C.textMid, fontSize: 18, cursor: "pointer" }}>✕</button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {PROD_METRICS.map(m => {
                const active = selMetrics.includes(m.key);
                const disabled = !active && selMetrics.length >= 4;
                const mColor = METRIC_COLORS[m.key] || C.blue;
                return (
                  <div key={m.key} onClick={() => !disabled && toggleMetric(m.key)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 12px", borderRadius: 8, border: "1px solid " + (active ? mColor : C.border), background: active ? mColor+"15" : C.surfaceUp, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.4 : 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 14, height: 3, borderRadius: 2, background: active ? mColor : C.textDim }} />
                      <div style={{ fontSize: 12, color: active ? mColor : C.text, fontWeight: 600 }}>{m.label}</div>
                    </div>
                    <div style={{ width: 16, height: 16, borderRadius: 4, border: "1.5px solid " + (active ? mColor : C.border), background: active ? mColor : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {active && <span style={{ fontSize: 10, color: "#000", fontWeight: 700 }}>✓</span>}
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowMetricPicker(false)} style={{ marginTop: 16, width: "100%", background: C.orange, color: "#000", border: "none", borderRadius: 8, padding: "10px 0", fontSize: 13, fontWeight: 700, fontFamily: C.sans, cursor: "pointer" }}>Selesai ({selMetrics.length} dipilih)</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── CONVERSION FUNNEL ────────────────────────────────────────────────────────
function ConversionFunnel() {
  const [funnelMonth, setFunnelMonth] = useState("2026-02");

  const funnelData = useMemo(() => {
    const d = MONTHLY_DATA.find(m => m.month === funnelMonth);
    if (!d) return [];
    return [
      { stage: "Visitors", value: d.visitors, color: C.purple, icon: "👁" },
      { stage: "Product Clicks", value: d.product_clicks, color: C.blue, icon: "🖱" },
      { stage: "Potential Buyers", value: d.potential_buyers || 0, color: C.yellow, icon: "💛" },
      { stage: "Buyers", value: d.buyers, color: C.accent, icon: "✅" },
    ];
  }, [funnelMonth]);

  const maxVal = funnelData[0]?.value || 1;

  const prevMonthValue = useMemo(() => {
    const idx = MONTHS_LIST.findIndex(m => m.value === funnelMonth);
    if (idx <= 0) return null;
    const prevM = MONTHS_LIST[idx - 1].value;
    const d = MONTHLY_DATA.find(m => m.month === prevM);
    if (!d) return null;
    return [
      { stage: "Visitors", value: d.visitors },
      { stage: "Product Clicks", value: d.product_clicks },
      { stage: "Potential Buyers", value: d.potential_buyers || 0 },
      { stage: "Buyers", value: d.buyers },
    ];
  }, [funnelMonth]);

  const prevLabel = useMemo(() => {
    const idx = MONTHS_LIST.findIndex(m => m.value === funnelMonth);
    return idx > 0 ? MONTHS_LIST[idx - 1].label : null;
  }, [funnelMonth]);

  function fmtN(v) {
    if (v >= 1e6) return `${(v/1e6).toFixed(2)}M`;
    if (v >= 1e3) return `${(v/1e3).toFixed(1)}K`;
    return v?.toLocaleString() || "0";
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.teal, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Conversion Funnel</div>
          <div style={{ background: C.teal+"15", color: C.teal, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.teal}40` }}>STEP-BY-STEP</div>
        </div>
        <MiniSelect value={funnelMonth} onChange={setFunnelMonth} options={MONTHS_LIST} />
      </div>

      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "28px 32px" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
          {funnelData.map((stage, idx) => {
            const widthPct = (stage.value / maxVal) * 100;
            const prevStageConv = idx > 0 ? (stage.value / funnelData[idx-1].value * 100) : 100;
            const prevVal = prevMonthValue ? prevMonthValue[idx]?.value : null;
            const momPct = prevVal ? ((stage.value - prevVal) / prevVal * 100) : null;

            return (
              <div key={stage.stage}>
                {idx > 0 && (
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "4px 0", gap: 6 }}>
                    <div style={{ width: 1, height: 20, background: C.border }} />
                    <span style={{ color: C.red, fontSize: 10, fontFamily: C.mono, fontWeight: 600 }}>
                      ▼ {Math.abs(100 - prevStageConv).toFixed(1)}% drop ({fmtN(funnelData[idx-1].value - stage.value)} lost)
                    </span>
                  </div>
                )}
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <div style={{ width: 130, flexShrink: 0, textAlign: "right" }}>
                    <div style={{ fontSize: 11, color: stage.color, fontFamily: C.mono, fontWeight: 600 }}>{stage.icon} {stage.stage}</div>
                    <div style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono, marginTop: 1 }}>{(stage.value / maxVal * 100).toFixed(1)}% of top</div>
                  </div>
                  <div style={{ flex: 1, position: "relative", height: 48 }}>
                    <div style={{ position: "absolute", top: "50%", transform: "translateY(-50%)", left: 0, right: 0, height: 36, background: C.surfaceUp, borderRadius: 6 }} />
                    <div style={{ position: "absolute", top: "50%", transform: "translateY(-50%)", left: `${(100 - widthPct) / 2}%`, width: `${widthPct}%`, height: 36, borderRadius: 6, background: `linear-gradient(90deg, ${stage.color}40, ${stage.color}90)`, border: `1px solid ${stage.color}50`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      {widthPct > 20 && <span style={{ fontSize: 11, fontFamily: C.mono, color: stage.color, fontWeight: 700 }}>{fmtN(stage.value)}</span>}
                    </div>
                  </div>
                  <div style={{ width: 140, flexShrink: 0 }}>
                    <div style={{ fontSize: 13, color: C.text, fontFamily: C.mono, fontWeight: 700 }}>{fmtN(stage.value)}</div>
                    <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 2 }}>
                      {idx > 0 && <span style={{ fontSize: 10, fontFamily: C.mono, color: C.teal }}>{prevStageConv.toFixed(1)}% pass</span>}
                      {momPct !== null && <span style={{ fontSize: 10, fontFamily: C.mono, color: momPct >= 0 ? C.accent : C.red }}>{momPct >= 0 ? "▲" : "▼"}{Math.abs(momPct).toFixed(1)}%</span>}
                    </div>
                    {prevVal && <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono }}>vs {prevLabel}: {fmtN(prevVal)}</div>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {funnelData.length > 0 && (
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: `1px solid ${C.border}`, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <div style={{ background: C.surfaceUp, borderRadius: 10, padding: "10px 16px", border: `1px solid ${C.border}`, flex: 1, minWidth: 140 }}>
              <div style={{ fontSize: 10, color: C.textDim, fontFamily: C.mono, marginBottom: 4 }}>OVERALL CONV.</div>
              <div style={{ fontSize: 18, color: C.accent, fontFamily: C.mono, fontWeight: 700 }}>
                {((funnelData[funnelData.length-1].value / funnelData[0].value) * 100).toFixed(2)}%
              </div>
              <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono }}>{funnelData[0].stage} → {funnelData[funnelData.length-1].stage}</div>
            </div>
            {funnelData.slice(1).map((stage, idx) => {
              const prevStage = funnelData[idx];
              const rate = (stage.value / prevStage.value * 100).toFixed(1);
              return (
                <div key={stage.stage} style={{ background: C.surfaceUp, borderRadius: 10, padding: "10px 16px", border: `1px solid ${stage.color}25`, flex: 1, minWidth: 120 }}>
                  <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, marginBottom: 4 }}>{prevStage.stage} → {stage.stage}</div>
                  <div style={{ fontSize: 18, color: stage.color, fontFamily: C.mono, fontWeight: 700 }}>{rate}%</div>
                  <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono }}>step conv.</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── TRAFFIC & CONVERSION ─────────────────────────────────────────────────────
function TrafficConversionBreakdown() {
  const [tcMonth, setTcMonth] = useState("2026-02");
  const [tcView, setTcView] = useState("monthly");

  const monthlyChartData = useMemo(() => MONTHLY_DATA.map(d => ({
    label: d.label, visitors: d.visitors, product_clicks: d.product_clicks, buyers: d.buyers,
    cvr: parseFloat((d.cvr * 100).toFixed(3)),
    buyer_rate: d.visitors > 0 ? parseFloat(((d.buyers / d.visitors) * 100).toFixed(3)) : 0,
  })), []);

  const dailyChartData = useMemo(() => DAILY_DATA.filter(d => d.month === tcMonth).map(d => ({
    label: d.date.slice(-5), visitors: d.visitors, product_clicks: d.product_clicks, buyers: d.buyers, cvr: d.cvr,
  })), [tcMonth]);

  const chartData = tcView === "monthly" ? monthlyChartData : dailyChartData;

  const stats = useMemo(() => {
    const d = MONTHLY_DATA.find(m => m.month === tcMonth);
    const idx = MONTHLY_DATA.findIndex(m => m.month === tcMonth);
    const prev = idx > 0 ? MONTHLY_DATA[idx - 1] : null;
    if (!d) return [];
    const buyerRate = d.visitors > 0 ? (d.buyers / d.visitors * 100) : 0;
    const prevBuyerRate = prev && prev.visitors > 0 ? (prev.buyers / prev.visitors * 100) : null;
    return [
      { label: "Visitors", value: d.visitors, unit: "num", color: C.purple, prev: prev?.visitors, icon: "👁" },
      { label: "Product Clicks", value: d.product_clicks, unit: "num", color: C.blue, prev: prev?.product_clicks, icon: "🖱" },
      { label: "Potential Buyers", value: d.potential_buyers || 0, unit: "num", color: C.yellow, prev: prev?.potential_buyers || 0, icon: "💛" },
      { label: "Buyers", value: d.buyers, unit: "num", color: C.accent, prev: prev?.buyers, icon: "✅" },
      { label: "Buyer Rate", value: buyerRate, unit: "pct", color: C.orange, prev: prevBuyerRate, icon: "🎯", decimals: 3 },
      { label: "CVR (Ready Ship)", value: d.cvr * 100, unit: "pct", color: C.red, prev: prev ? prev.cvr * 100 : null, icon: "📦", decimals: 2 },
    ];
  }, [tcMonth]);

  function fmtStat(v, unit, decimals = 1) {
    if (v == null) return "—";
    if (unit === "num") {
      if (v >= 1e6) return `${(v/1e6).toFixed(2)}M`;
      if (v >= 1e3) return `${(v/1e3).toFixed(1)}K`;
      return Math.round(v).toLocaleString();
    }
    if (unit === "pct") return `${v.toFixed(decimals)}%`;
    return v;
  }

  const tooltipTC = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060", minWidth: 180 }}>
        <div style={{ color: C.textMid, fontSize: 10, marginBottom: 10 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ marginBottom: i < payload.length - 1 ? 8 : 0, display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 6, height: 6, borderRadius: "50%", background: p.color }} />
            <span style={{ color: C.textMid, fontSize: 10, minWidth: 90 }}>{p.name}</span>
            <span style={{ color: C.text, fontWeight: 600 }}>
              {p.name === "CVR" || p.name === "Buyer Rate" ? `${p.value}%` : p.value >= 1e6 ? `${(p.value/1e6).toFixed(2)}M` : p.value >= 1e3 ? `${(p.value/1e3).toFixed(1)}K` : p.value}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.pink, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Traffic & Conversion</div>
          <div style={{ background: C.pink+"15", color: C.pink, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.pink}40` }}>BREAKDOWN</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <ToggleTabs value={tcView} onChange={setTcView} color={C.pink}
            options={[{ value: "monthly", label: "Monthly" }, { value: "daily", label: "Daily" }]} />
          {tcView === "daily" && <MiniSelect value={tcMonth} onChange={setTcMonth} options={MONTHS_LIST} />}
        </div>
      </div>

      {tcView === "monthly" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, marginBottom: 20 }}>
          {stats.map(s => {
            const delta = s.prev != null && s.prev !== 0 ? ((s.value - s.prev) / s.prev * 100) : null;
            const isUp = delta !== null && delta > 0;
            const dColor = delta ? (isUp ? C.accent : C.red) : C.textDim;
            return (
              <div key={s.label} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: "14px 14px 12px", position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${s.color}, transparent)` }} />
                <div style={{ fontSize: 10, color: s.color, marginBottom: 6 }}>{s.icon}</div>
                <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, marginBottom: 6, letterSpacing: "0.06em", lineHeight: 1.3 }}>{s.label.toUpperCase()}</div>
                <div style={{ fontSize: 15, color: C.text, fontFamily: C.mono, fontWeight: 700, marginBottom: 4 }}>{fmtStat(s.value, s.unit, s.decimals)}</div>
                {delta !== null && <div style={{ fontSize: 9, fontFamily: C.mono, color: dColor }}>{isUp ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%</div>}
              </div>
            );
          })}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 16px 8px" }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>VOLUME — Visitors · Clicks · Buyers</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }} barGap={2}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} interval={tcView === "daily" ? 5 : 0} />
              <YAxis tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1e6 ? `${(v/1e6).toFixed(1)}M` : v >= 1e3 ? `${(v/1e3).toFixed(0)}K` : v} width={52} />
              <Tooltip content={tooltipTC} />
              <Bar dataKey="visitors" name="Visitors" fill={C.purple} fillOpacity={0.7} radius={[2,2,0,0]} />
              <Bar dataKey="product_clicks" name="Clicks" fill={C.blue} fillOpacity={0.8} radius={[2,2,0,0]} />
              <Bar dataKey="buyers" name="Buyers" fill={C.accent} fillOpacity={0.9} radius={[2,2,0,0]} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 6 }}>
            {[{ c: C.purple, l: "Visitors" }, { c: C.blue, l: "Clicks" }, { c: C.accent, l: "Buyers" }].map(({ c, l }) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9, fontFamily: C.mono, color: C.textDim }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c }} />{l}
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 16px 8px" }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>RATES — CVR · Buyer Rate</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} interval={tcView === "daily" ? 5 : 0} />
              <YAxis tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} width={40} />
              <Tooltip content={tooltipTC} />
              <Line type="monotone" dataKey="cvr" name="CVR" stroke={C.red} strokeWidth={2} dot={{ fill: C.red, r: 3, stroke: C.surface, strokeWidth: 2 }} />
              {tcView === "monthly" && <Line type="monotone" dataKey="buyer_rate" name="Buyer Rate" stroke={C.orange} strokeWidth={2} dot={{ fill: C.orange, r: 3, stroke: C.surface, strokeWidth: 2 }} />}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN BUSINESS OVERVIEW ───────────────────────────────────────────────────
export default function BusinessOverview() {
  const [selectedMonth, setSelectedMonth] = useState("2026-02");
  const [cardMetrics, setCardMetrics] = useState(["gmv", "orders", "visitors", "buyers", "aov"]);
  const [trendMetrics, setTrendMetrics] = useState(["gmv"]);
  const [viewMode, setViewMode] = useState("monthly");
  const [showPicker, setShowPicker] = useState(false);
  const [monthRange, setMonthRange] = useState(["2025-11", "2026-02"]);

  const toggleTrend = (key) => {
    if (trendMetrics.includes(key)) {
      if (trendMetrics.length > 1) setTrendMetrics(trendMetrics.filter(k => k !== key));
      else setTrendMetrics([]);
    } else {
      if (trendMetrics.length < 4) setTrendMetrics([...trendMetrics, key]);
      else setTrendMetrics([trendMetrics[1], trendMetrics[2], trendMetrics[3], key]);
    }
  };
  const handleRangeStart = (val) => {
    const si = MONTHLY_DATA.findIndex(d => d.month === val);
    const ei = MONTHLY_DATA.findIndex(d => d.month === monthRange[1]);
    setMonthRange([val, si <= ei ? monthRange[1] : val]);
  };
  const handleRangeEnd = (val) => {
    const si = MONTHLY_DATA.findIndex(d => d.month === monthRange[0]);
    const ei = MONTHLY_DATA.findIndex(d => d.month === val);
    setMonthRange([ei >= si ? monthRange[0] : val, val]);
  };

  const dropStyle = { appearance: "none", WebkitAppearance: "none", background: C.surfaceUp, color: C.blue, border: `1px solid ${C.blue}50`, borderRadius: 8, padding: "6px 30px 6px 12px", fontSize: 11, fontFamily: C.mono, cursor: "pointer", outline: "none" };

  return (
    <div>
      {/* SCORECARD */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.accent, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Scorecard</div>
          <div style={{ background: C.accentDim, color: C.accent, fontSize: 10, fontFamily: C.mono, padding: "2px 9px", borderRadius: 20, border: `1px solid ${C.accentMid}` }}>MONTHLY OVERVIEW</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <MiniSelect value={selectedMonth} onChange={setSelectedMonth} options={MONTHS_LIST} />
          <button onClick={() => setShowPicker(true)} style={{ background: C.surfaceUp, color: C.textMid, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer" }}>⚙ Customize</button>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cardMetrics.length}, 1fr)`, gap: 12, marginBottom: 28 }}>
        {cardMetrics.map(key => <Scorecard key={key} metricKey={key} selectedMonth={selectedMonth} onToggleTrend={toggleTrend} inTrend={trendMetrics.includes(key)} />)}
      </div>

      {/* TRENDLINE */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 18, background: C.blue, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 17 }}>Trendline</div>
          <div style={{ display: "flex", gap: 6 }}>
            {trendMetrics.map(key => { const m = ALL_METRICS.find(m => m.key === key); return <span key={key} style={{ background: m.color + "15", color: m.color, border: `1px solid ${m.color}40`, fontSize: 10, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20 }}>{m.label}</span>; })}
          </div>
        </div>
        <ToggleTabs value={viewMode} onChange={setViewMode} color={C.blue}
          options={[{ value: "monthly", label: "Monthly" }, { value: "daily", label: "Daily" }]} />
      </div>
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 20px 8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
          {viewMode === "monthly" ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>FROM</span>
              <div style={{ position: "relative" }}>
                <select value={monthRange[0]} onChange={e => handleRangeStart(e.target.value)} style={dropStyle}>{MONTHS_LIST.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>
                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: C.blue, fontSize: 9, pointerEvents: "none" }}>▼</span>
              </div>
              <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>TO</span>
              <div style={{ position: "relative" }}>
                <select value={monthRange[1]} onChange={e => handleRangeEnd(e.target.value)} style={dropStyle}>{MONTHS_LIST.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>
                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: C.blue, fontSize: 9, pointerEvents: "none" }}>▼</span>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>MONTH</span>
              <div style={{ position: "relative" }}>
                <select value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} style={dropStyle}>{MONTHS_LIST.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}</select>
                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", color: C.blue, fontSize: 9, pointerEvents: "none" }}>▼</span>
              </div>
            </div>
          )}
        </div>
        <Trendline selectedMetrics={trendMetrics} viewMode={viewMode} selectedMonth={selectedMonth} monthRange={monthRange} />
        <div style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono, textAlign: "center", marginTop: 6, paddingBottom: 4 }}>
          {viewMode === "monthly" ? "▲▼ labels show MoM change · Click scorecard to toggle metrics · Max 4" : `Daily breakdown · Click scorecard to change metrics`}
        </div>
      </div>

      {/* TRAFFIC & CONVERSION */}
      <div style={{ marginTop: 28 }}><TrafficConversionBreakdown /></div>
      {/* CONVERSION FUNNEL */}
      <div style={{ marginTop: 28 }}><ConversionFunnel /></div>
      {/* PRODUCT TABLE */}
      <div style={{ marginTop: 28 }}><ProductTable /></div>
      {/* PRODUCT TRENDLINE */}
      <div style={{ marginTop: 28 }}><ProductTrendline /></div>

      {showPicker && <MetricPicker currentCards={cardMetrics} onChange={setCardMetrics} onClose={() => setShowPicker(false)} />}
    </div>
  );
}
