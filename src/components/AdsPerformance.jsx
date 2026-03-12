import React, { useState, useMemo } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, BarChart, Bar,
} from "recharts";
import { C, fmtIDR, fmtNum, calcDelta, MiniSelect, ToggleTabs } from "../theme.js";
import {
  ADS_MONTHLY, SHOPEE_ADS_MONTHLY, SHOPEE_ADS_DAILY,
  SHOPEE_ADS_PRODUCT_MONTHLY, CPAS_MONTHLY, CPAS_CREATIVE, MONTHS_LIST,
} from "../data.js";

// ─── LOCAL FORMAT HELPERS ─────────────────────────────────────────────────────
function fmtRoas(v) { return v ? `${v.toFixed(1)}x` : "—"; }
function fmtCurrency(v) { return v ? fmtIDR(v) : "—"; }
function fmtPctNum(v, dec = 2) { return v != null ? `${v.toFixed(dec)}%` : "—"; }

function DeltaBadge({ curr, prev, invert = false, size = 10 }) {
  if (!prev || prev === 0) return null;
  const d = calcDelta(curr, prev);
  if (!d) return null;
  const good = invert ? !d.up : d.up;
  const color = good ? C.accent : C.red;
  return (
    <span style={{ fontSize: size, fontFamily: C.mono, color, marginLeft: 4 }}>
      {d.up ? "▲" : "▼"}{Math.abs(d.pct)}%
    </span>
  );
}

// ─── ADS OVERVIEW SECTION ─────────────────────────────────────────────────────
function AdsOverview() {
  const [month, setMonth] = useState("2026-02");
  const curr = ADS_MONTHLY.find(d => d.month === month);
  const idx = ADS_MONTHLY.findIndex(d => d.month === month);
  const prev = idx > 0 ? ADS_MONTHLY[idx - 1] : null;

  const totalSpend = curr ? curr.shopee_spend + curr.cpas_spend + curr.boost_spend : 0;
  const prevSpend = prev ? prev.shopee_spend + prev.cpas_spend + prev.boost_spend : null;
  const blendedRoas = curr && totalSpend ? curr.gmv / totalSpend : 0;
  const prevBlendedRoas = prev && prevSpend ? prev.gmv / prevSpend : null;

  const cards = curr ? [
    { label: "Total GMV (Ads Attributed)", value: fmtCurrency(curr.gmv), prev: prev?.gmv, curr: curr.gmv, color: C.accent, icon: "💰" },
    { label: "Total Ads Spend", value: fmtCurrency(totalSpend), prev: prevSpend, curr: totalSpend, color: C.red, icon: "💸", invert: true },
    { label: "Blended ROAS", value: fmtRoas(blendedRoas), prev: prevBlendedRoas, curr: blendedRoas, color: C.blue, icon: "📊" },
    { label: "Shopee Ads ROAS", value: fmtRoas(curr.shopee_roas), prev: prev?.shopee_roas, curr: curr.shopee_roas, color: C.shopee, icon: "🛒" },
    { label: "Meta CPAS ROAS", value: fmtRoas(curr.cpas_roas), prev: prev?.cpas_roas, curr: curr.cpas_roas, color: C.meta, icon: "📘" },
  ] : [];

  const trendData = ADS_MONTHLY.map(d => ({
    label: d.label,
    shopee_roas: d.shopee_roas,
    cpas_roas: d.cpas_roas,
    blended_roas: d.gmv / (d.shopee_spend + d.cpas_spend + d.boost_spend),
    shopee_spend: d.shopee_spend / 1e6,
    cpas_spend: d.cpas_spend / 1e6,
    boost_spend: d.boost_spend / 1e6,
  }));

  const tooltipStyle = { background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060" };

  return (
    <div>
      {/* Section Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 20, background: `linear-gradient(180deg, ${C.shopee}, ${C.meta})`, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 19 }}>Ads Performance Overview</div>
          <div style={{ background: "#ffffff08", border: `1px solid ${C.border}`, borderRadius: 20, padding: "2px 10px", display: "flex", gap: 8 }}>
            {[{ label: "Shopee", color: C.shopee }, { label: "Meta CPAS", color: C.meta }, { label: "Boost", color: C.boost }].map(p => (
              <span key={p.label} style={{ fontSize: 10, fontFamily: C.mono, color: p.color }}>● {p.label}</span>
            ))}
          </div>
        </div>
        <MiniSelect value={month} onChange={setMonth} options={MONTHS_LIST} />
      </div>

      {/* Score Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 24 }}>
        {cards.map((c, i) => (
          <div key={i} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${c.color}, transparent)` }} />
            <div style={{ fontSize: 13, marginBottom: 6 }}>{c.icon}</div>
            <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, letterSpacing: "0.07em", marginBottom: 8, textTransform: "uppercase" }}>{c.label}</div>
            <div style={{ fontSize: 22, color: C.text, fontFamily: C.sans, fontWeight: 700, lineHeight: 1.1, marginBottom: 6 }}>{c.value}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <DeltaBadge curr={c.curr} prev={c.prev} invert={c.invert} />
              {c.prev && <span style={{ fontSize: 9, fontFamily: C.mono, color: C.textDim }}>vs {prev?.label}</span>}
            </div>
          </div>
        ))}
      </div>

      {/* ROAS Trend + Spend Breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 16px 10px" }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>ROAS TREND — Shopee · CPAS · Blended</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={trendData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => `${v.toFixed(1)}x`} width={40} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`${v.toFixed(2)}x`, name]} />
              <Line type="monotone" dataKey="shopee_roas" name="Shopee ROAS" stroke={C.shopee} strokeWidth={2.5} dot={{ fill: C.shopee, r: 4, stroke: C.surface, strokeWidth: 2 }} />
              <Line type="monotone" dataKey="cpas_roas" name="CPAS ROAS" stroke={C.meta} strokeWidth={2.5} dot={{ fill: C.meta, r: 4, stroke: C.surface, strokeWidth: 2 }} />
              <Line type="monotone" dataKey="blended_roas" name="Blended" stroke={C.accent} strokeWidth={2} strokeDasharray="6 3" dot={{ fill: C.accent, r: 3, stroke: C.surface, strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 16px 10px" }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>SPEND MIX (Rp juta) — Shopee · CPAS · Boost</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={trendData} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => `${v}M`} width={40} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [`Rp ${v.toFixed(1)}M`, name]} />
              <Bar dataKey="shopee_spend" name="Shopee" fill={C.shopee} fillOpacity={0.85} radius={[2,2,0,0]} stackId="a" />
              <Bar dataKey="cpas_spend" name="Meta CPAS" fill={C.meta} fillOpacity={0.85} radius={[0,0,0,0]} stackId="a" />
              <Bar dataKey="boost_spend" name="Boost" fill={C.boost} fillOpacity={0.85} radius={[2,2,0,0]} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

// ─── SHOPEE ADS SECTION ───────────────────────────────────────────────────────
const SHOPEE_METRICS = [
  { key: "impressions", label: "Impressions", unit: "num", color: C.purple, short: "Impr." },
  { key: "clicks", label: "Clicks", unit: "num", color: C.blue, short: "Clicks" },
  { key: "ctr", label: "CTR", unit: "pct", color: C.yellow, short: "CTR" },
  { key: "spend", label: "Spend", unit: "idr", color: C.red, short: "Spend" },
  { key: "orders", label: "Orders", unit: "num", color: C.orange, short: "Orders" },
  { key: "gmv", label: "GMV (Ads)", unit: "idr", color: C.accent, short: "GMV" },
  { key: "roas", label: "ROAS", unit: "roas", color: C.shopee, short: "ROAS" },
  { key: "cpc", label: "CPC", unit: "idr_small", color: C.textMid, short: "CPC" },
  { key: "cpo", label: "CPO", unit: "idr_small", color: C.textMid, short: "CPO" },
];

function fmtShopee(v, unit) {
  if (v == null) return "—";
  if (unit === "idr") return fmtIDR(v);
  if (unit === "idr_small") return `Rp ${fmtNum(v)}`;
  if (unit === "num") return fmtNum(v);
  if (unit === "pct") return `${v.toFixed(2)}%`;
  if (unit === "roas") return `${v.toFixed(2)}x`;
  return v;
}

function ShopeeAdsSection() {
  const [month, setMonth] = useState("2026-02");
  const [cardKeys, setCardKeys] = useState(["impressions", "clicks", "spend", "orders", "roas"]);
  const [showPicker, setShowPicker] = useState(false);
  const [trendView, setTrendView] = useState("monthly");
  const [prodMonth, setProdMonth] = useState("2026-02");
  const [sortKey, setSortKey] = useState("spend");
  const [sortDir, setSortDir] = useState("desc");

  const curr = SHOPEE_ADS_MONTHLY.find(d => d.month === month);
  const idx = SHOPEE_ADS_MONTHLY.findIndex(d => d.month === month);
  const prev = idx > 0 ? SHOPEE_ADS_MONTHLY[idx - 1] : null;

  const trendData = trendView === "monthly"
    ? SHOPEE_ADS_MONTHLY.map(d => ({ label: d.label, ...d }))
    : SHOPEE_ADS_DAILY.map(d => ({ label: d.date, ...d }));

  const prodData = useMemo(() => {
    const rows = SHOPEE_ADS_PRODUCT_MONTHLY[prodMonth] || [];
    return [...rows].sort((a, b) => sortDir === "desc" ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]);
  }, [prodMonth, sortKey, sortDir]);

  const prevProdData = useMemo(() => {
    const prevM = MONTHS_LIST.findIndex(m => m.value === prodMonth);
    if (prevM <= 0) return {};
    const prevKey = MONTHS_LIST[prevM - 1].value;
    const m = {};
    (SHOPEE_ADS_PRODUCT_MONTHLY[prevKey] || []).forEach(r => { m[r.name] = r; });
    return m;
  }, [prodMonth]);

  function toggleSort(k) {
    if (sortKey === k) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortKey(k); setSortDir("desc"); }
  }

  const tooltipStyle = { background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060" };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 20, background: C.shopee, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 19 }}>Shopee Ads</div>
          <div style={{ background: C.shopee+"15", color: C.shopee, fontSize: 10, fontFamily: C.mono, padding: "2px 10px", borderRadius: 20, border: `1px solid ${C.shopee}40` }}>SHOPEE MARKETING</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button onClick={() => setShowPicker(true)} style={{ background: C.surfaceUp, color: C.textMid, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer" }}>⚙ Customize</button>
          <MiniSelect value={month} onChange={setMonth} options={MONTHS_LIST} color={C.shopee} />
        </div>
      </div>

      {/* Scorecard */}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cardKeys.length}, 1fr)`, gap: 12, marginBottom: 24 }}>
        {cardKeys.map(key => {
          const m = SHOPEE_METRICS.find(m => m.key === key);
          const val = curr?.[key];
          const prevVal = prev?.[key];
          const delta = val != null && prevVal != null ? calcDelta(val, prevVal) : null;
          const isGoodUp = !["spend", "cpc", "cpo"].includes(key);
          const dColor = delta ? (delta.up === isGoodUp ? C.accent : C.red) : C.textDim;
          return (
            <div key={key} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${m.color}, transparent)` }} />
              <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</div>
              <div style={{ fontSize: 20, color: C.text, fontFamily: C.sans, fontWeight: 700, lineHeight: 1.15, marginBottom: 6 }}>{fmtShopee(val, m.unit)}</div>
              {delta ? (
                <span style={{ background: dColor+"20", color: dColor, fontSize: 10, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20, border: `1px solid ${dColor}40` }}>{delta.up ? "▲" : "▼"} {Math.abs(delta.pct)}%</span>
              ) : <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>No prior data</span>}
            </div>
          );
        })}
      </div>

      {/* Trendline */}
      <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 18px 10px", marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, letterSpacing: "0.06em" }}>TRENDLINE — ROAS · Spend · Orders</div>
          <ToggleTabs value={trendView} onChange={setTrendView} color={C.shopee}
            options={[{ value: "monthly", label: "Monthly" }, { value: "daily", label: "Daily (Feb)" }]} />
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={trendData} margin={{ top: 4, right: 24, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} interval={trendView === "daily" ? 1 : 0} />
            <YAxis yAxisId="roas" orientation="right" tick={{ fill: C.shopee, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => `${v.toFixed(1)}x`} width={44} />
            <YAxis yAxisId="vol" orientation="left" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1e6 ? `${(v/1e6).toFixed(0)}M` : v >= 1e3 ? `${(v/1e3).toFixed(0)}K` : v} width={48} />
            <Tooltip contentStyle={tooltipStyle} />
            <Line yAxisId="roas" type="monotone" dataKey="roas" name="ROAS" stroke={C.shopee} strokeWidth={2.5} dot={{ fill: C.shopee, r: 4, stroke: C.surface, strokeWidth: 2 }} />
            <Line yAxisId="vol" type="monotone" dataKey="spend" name="Spend" stroke={C.red} strokeWidth={2} dot={{ fill: C.red, r: 3, stroke: C.surface, strokeWidth: 2 }} />
            <Line yAxisId="vol" type="monotone" dataKey="orders" name="Orders" stroke={C.accent} strokeWidth={2} dot={{ fill: C.accent, r: 3, stroke: C.surface, strokeWidth: 2 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Product Table */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 3, height: 16, background: C.shopee, borderRadius: 2 }} />
            <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Product-Level Shopee Ads</div>
          </div>
          <MiniSelect value={prodMonth} onChange={setProdMonth} options={MONTHS_LIST} color={C.shopee} />
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
              <thead>
                <tr style={{ background: C.surfaceUp, borderBottom: `1px solid ${C.border}` }}>
                  {["#", "Product", "Spend", "Impressions", "Clicks", "CTR", "Orders", "GMV", "ROAS", "CPC", "CPO"].map((h, i) => (
                    <th key={h} onClick={() => i > 1 && toggleSort(["", "", "spend", "impressions", "clicks", "ctr", "orders", "gmv", "roas", "cpc", "cpo"][i])}
                      style={{ padding: "10px 12px", textAlign: i < 2 ? "left" : "right", fontSize: 9, color: sortKey === ["", "", "spend", "impressions", "clicks", "ctr", "orders", "gmv", "roas", "cpc", "cpo"][i] ? C.shopee : C.textDim, fontFamily: C.mono, fontWeight: 500, letterSpacing: "0.08em", cursor: i > 1 ? "pointer" : "default", whiteSpace: "nowrap", background: C.surfaceUp }}>
                      {h} {i > 1 && sortKey === ["", "", "spend", "impressions", "clicks", "ctr", "orders", "gmv", "roas", "cpc", "cpo"][i] ? (sortDir === "desc" ? "↓" : "↑") : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {prodData.map((row, i) => {
                  const p = prevProdData[row.name];
                  return (
                    <tr key={row.name} style={{ borderBottom: `1px solid ${C.border}22`, background: i % 2 === 0 ? "transparent" : C.surfaceUp+"44" }}>
                      <td style={{ padding: "9px 12px", fontSize: 10, color: C.textDim, fontFamily: C.mono }}>{i + 1}</td>
                      <td style={{ padding: "9px 12px", fontSize: 12, color: C.text, fontWeight: 600, whiteSpace: "nowrap" }}>{row.name}</td>
                      {[
                        { v: row.spend, pu: "idr", pk: "spend" },
                        { v: row.impressions, pu: "num", pk: "impressions" },
                        { v: row.clicks, pu: "num", pk: "clicks" },
                        { v: row.ctr, pu: "pct", pk: "ctr" },
                        { v: row.orders, pu: "num", pk: "orders" },
                        { v: row.gmv, pu: "idr", pk: "gmv" },
                        { v: row.roas, pu: "roas", pk: "roas" },
                        { v: row.cpc, pu: "idr_small", pk: "cpc" },
                        { v: row.cpo, pu: "idr_small", pk: "cpo" },
                      ].map((cell, ci) => {
                        const pVal = p?.[cell.pk];
                        const delta = pVal && cell.v ? ((cell.v - pVal) / pVal * 100) : null;
                        const isUp = delta > 0;
                        const isGoodUp = !["spend", "cpc", "cpo"].includes(cell.pk);
                        const dColor = delta != null ? (isUp === isGoodUp ? C.accent : C.red) : C.textDim;
                        return (
                          <td key={ci} style={{ padding: "9px 12px", textAlign: "right", whiteSpace: "nowrap" }}>
                            <div style={{ fontSize: 11, fontFamily: C.mono, color: C.text }}>{fmtShopee(cell.v, cell.pu)}</div>
                            {delta != null && <div style={{ fontSize: 9, fontFamily: C.mono, color: dColor }}>{isUp ? "▲" : "▼"}{Math.abs(delta).toFixed(1)}%</div>}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 9, color: C.textDim, fontFamily: C.mono }}>% = MoM vs {MONTHS_LIST.find(m => m.value === (MONTHS_LIST.findIndex(m => m.value === prodMonth) > 0 ? MONTHS_LIST[MONTHS_LIST.findIndex(m => m.value === prodMonth) - 1].value : prodMonth))?.label} · Klik header untuk sort</div>
      </div>

      {/* Metric Picker Modal */}
      {showPicker && (
        <div style={{ position: "fixed", inset: 0, background: "#000000AA", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowPicker(false)}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, width: 400, boxShadow: "0 24px 80px #00000080" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Shopee Ads Metrics</div>
              <div style={{ color: C.textDim, fontSize: 11, fontFamily: C.mono }}>Max 6</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
              {SHOPEE_METRICS.map(m => {
                const active = cardKeys.includes(m.key);
                return (
                  <div key={m.key} onClick={() => {
                    if (active) { if (cardKeys.length > 1) setCardKeys(cardKeys.filter(k => k !== m.key)); }
                    else if (cardKeys.length < 6) setCardKeys([...cardKeys, m.key]);
                  }} style={{ background: active ? C.shopee + "15" : C.surfaceUp, border: `1px solid ${active ? C.shopee + "60" : C.border}`, borderRadius: 10, padding: "10px 12px", cursor: "pointer" }}>
                    <div style={{ color: active ? C.shopee : C.text, fontSize: 12, fontFamily: C.sans, fontWeight: 600 }}>{m.label}</div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowPicker(false)} style={{ width: "100%", background: C.shopee, color: "#fff", border: "none", borderRadius: 10, padding: "12px 0", fontFamily: C.sans, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Done ({cardKeys.length})</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── META CPAS SECTION ────────────────────────────────────────────────────────
const CPAS_METRICS = [
  { key: "impressions", label: "Impressions", unit: "num", color: C.purple },
  { key: "reach", label: "Reach", unit: "num", color: C.blue },
  { key: "frequency", label: "Frequency", unit: "x", color: C.yellow },
  { key: "clicks", label: "Clicks", unit: "num", color: C.teal },
  { key: "ctr", label: "CTR", unit: "pct", color: C.orange },
  { key: "spend", label: "Spend", unit: "idr", color: C.red },
  { key: "orders", label: "Orders", unit: "num", color: C.accent },
  { key: "gmv", label: "GMV (Ads)", unit: "idr", color: C.meta },
  { key: "roas", label: "ROAS", unit: "roas", color: C.meta },
  { key: "cpc", label: "CPC", unit: "idr_small", color: C.textMid },
  { key: "cpo", label: "CPO", unit: "idr_small", color: C.textMid },
];

function MetaCPASSection() {
  const [month, setMonth] = useState("2026-02");
  const [cardKeys, setCardKeys] = useState(["impressions", "reach", "spend", "orders", "roas"]);
  const [showPicker, setShowPicker] = useState(false);
  const [sortKey, setSortKey] = useState("spend");
  const [sortDir, setSortDir] = useState("desc");

  const curr = CPAS_MONTHLY.find(d => d.month === month);
  const idx = CPAS_MONTHLY.findIndex(d => d.month === month);
  const prev = idx > 0 ? CPAS_MONTHLY[idx - 1] : null;

  const trendData = CPAS_MONTHLY.map(d => ({ label: d.label, ...d }));
  const sortedCreatives = [...CPAS_CREATIVE].sort((a, b) => sortDir === "desc" ? b[sortKey] - a[sortKey] : a[sortKey] - b[sortKey]);

  function toggleSort(k) {
    if (sortKey === k) setSortDir(d => d === "desc" ? "asc" : "desc");
    else { setSortKey(k); setSortDir("desc"); }
  }

  const tooltipStyle = { background: C.surfaceUp, border: `1px solid ${C.borderLight}`, borderRadius: 12, padding: "12px 16px", fontFamily: C.mono, fontSize: 11, boxShadow: "0 8px 32px #00000060" };

  const typeColors = { "Single Image": C.accent, "Carousel": C.blue, "Video": C.purple, "Dynamic": C.orange };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 3, height: 20, background: C.meta, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 19 }}>Meta CPAS</div>
          <div style={{ background: C.meta+"15", color: C.meta, fontSize: 10, fontFamily: C.mono, padding: "2px 10px", borderRadius: 20, border: `1px solid ${C.meta}40` }}>COLLABORATIVE ADS</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <button onClick={() => setShowPicker(true)} style={{ background: C.surfaceUp, color: C.textMid, border: `1px solid ${C.border}`, borderRadius: 8, padding: "6px 13px", fontSize: 11, fontFamily: C.mono, cursor: "pointer" }}>⚙ Customize</button>
          <MiniSelect value={month} onChange={setMonth} options={MONTHS_LIST} color={C.meta} />
        </div>
      </div>

      {/* Scorecard */}
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cardKeys.length}, 1fr)`, gap: 12, marginBottom: 24 }}>
        {cardKeys.map(key => {
          const m = CPAS_METRICS.find(m => m.key === key);
          const val = curr?.[key];
          const prevVal = prev?.[key];
          const delta = val != null && prevVal != null ? calcDelta(val, prevVal) : null;
          const isGoodUp = !["spend", "cpc", "cpo", "frequency"].includes(key);
          const dColor = delta ? (delta.up === isGoodUp ? C.accent : C.red) : C.textDim;
          return (
            <div key={key} style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "16px 18px", position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${m.color}, transparent)` }} />
              <div style={{ fontSize: 9, color: C.textDim, fontFamily: C.mono, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</div>
              <div style={{ fontSize: 20, color: C.text, fontFamily: C.sans, fontWeight: 700, lineHeight: 1.15, marginBottom: 6 }}>
                {m.unit === "idr" ? fmtIDR(val) : m.unit === "idr_small" ? `Rp ${fmtNum(val)}` : m.unit === "num" ? fmtNum(val) : m.unit === "pct" ? `${val?.toFixed(2)}%` : m.unit === "roas" ? `${val?.toFixed(2)}x` : m.unit === "x" ? `${val?.toFixed(2)}x` : val}
              </div>
              {delta ? (
                <span style={{ background: dColor+"20", color: dColor, fontSize: 10, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20, border: `1px solid ${dColor}40` }}>{delta.up ? "▲" : "▼"} {Math.abs(delta.pct)}%</span>
              ) : <span style={{ color: C.textDim, fontSize: 10, fontFamily: C.mono }}>No prior data</span>}
            </div>
          );
        })}
      </div>

      {/* ROAS + Reach/Frequency chart */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 16px 10px" }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>ROAS & SPEND TREND</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData} margin={{ top: 4, right: 24, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis yAxisId="roas" orientation="right" tick={{ fill: C.meta, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => `${v.toFixed(1)}x`} width={40} />
              <YAxis yAxisId="spend" orientation="left" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1e6).toFixed(0)}M`} width={40} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line yAxisId="roas" type="monotone" dataKey="roas" name="ROAS" stroke={C.meta} strokeWidth={2.5} dot={{ fill: C.meta, r: 4, stroke: C.surface, strokeWidth: 2 }} />
              <Line yAxisId="spend" type="monotone" dataKey="spend" name="Spend" stroke={C.red} strokeWidth={2} dot={{ fill: C.red, r: 3, stroke: C.surface, strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 16px 10px" }}>
          <div style={{ fontSize: 11, color: C.textMid, fontFamily: C.mono, marginBottom: 14, letterSpacing: "0.06em" }}>REACH & FREQUENCY TREND</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trendData} margin={{ top: 4, right: 24, left: 4, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
              <XAxis dataKey="label" tick={{ fill: C.textDim, fontSize: 9, fontFamily: C.mono }} axisLine={{ stroke: C.border }} tickLine={false} />
              <YAxis yAxisId="reach" orientation="left" tick={{ fill: C.blue, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => v >= 1e6 ? `${(v/1e6).toFixed(1)}M` : `${(v/1e3).toFixed(0)}K`} width={44} />
              <YAxis yAxisId="freq" orientation="right" tick={{ fill: C.yellow, fontSize: 9, fontFamily: C.mono }} axisLine={false} tickLine={false} tickFormatter={v => `${v.toFixed(1)}x`} width={36} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line yAxisId="reach" type="monotone" dataKey="reach" name="Reach" stroke={C.blue} strokeWidth={2.5} dot={{ fill: C.blue, r: 4, stroke: C.surface, strokeWidth: 2 }} />
              <Line yAxisId="freq" type="monotone" dataKey="frequency" name="Frequency" stroke={C.yellow} strokeWidth={2} dot={{ fill: C.yellow, r: 3, stroke: C.surface, strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Creative Table */}
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
          <div style={{ width: 3, height: 16, background: C.meta, borderRadius: 2 }} />
          <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Creative Performance</div>
          <div style={{ background: C.meta+"15", color: C.meta, fontSize: 9, fontFamily: C.mono, padding: "2px 8px", borderRadius: 20, border: `1px solid ${C.meta}30` }}>ALL TIME</div>
        </div>
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
              <thead>
                <tr style={{ background: C.surfaceUp, borderBottom: `1px solid ${C.border}` }}>
                  {[
                    { label: "#", key: null }, { label: "Creative", key: null }, { label: "Type", key: null },
                    { label: "Spend", key: "spend" }, { label: "Impressions", key: "impressions" },
                    { label: "Clicks", key: "clicks" }, { label: "CTR", key: "ctr" },
                    { label: "Orders", key: "orders" }, { label: "GMV", key: "gmv" },
                    { label: "ROAS", key: "roas" }, { label: "CPC", key: "cpc" },
                  ].map((h, i) => (
                    <th key={i} onClick={() => h.key && toggleSort(h.key)}
                      style={{ padding: "10px 12px", textAlign: i < 3 ? "left" : "right", fontSize: 9, color: sortKey === h.key ? C.meta : C.textDim, fontFamily: C.mono, fontWeight: 500, letterSpacing: "0.08em", cursor: h.key ? "pointer" : "default", whiteSpace: "nowrap", background: C.surfaceUp }}>
                      {h.label} {h.key && sortKey === h.key ? (sortDir === "desc" ? "↓" : "↑") : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedCreatives.map((row, i) => (
                  <tr key={row.creative} style={{ borderBottom: `1px solid ${C.border}22`, background: i % 2 === 0 ? "transparent" : C.surfaceUp+"44" }}>
                    <td style={{ padding: "9px 12px", fontSize: 10, color: C.textDim, fontFamily: C.mono }}>{i + 1}</td>
                    <td style={{ padding: "9px 12px", fontSize: 12, color: C.text, fontWeight: 600, whiteSpace: "nowrap" }}>{row.creative}</td>
                    <td style={{ padding: "9px 12px" }}>
                      <span style={{ fontSize: 9, fontFamily: C.mono, color: typeColors[row.type] || C.textMid, background: (typeColors[row.type] || C.textMid) + "20", padding: "2px 8px", borderRadius: 12, border: `1px solid ${(typeColors[row.type] || C.textMid)}40` }}>{row.type}</span>
                    </td>
                    {[
                      { v: row.spend, u: "idr" }, { v: row.impressions, u: "num" }, { v: row.clicks, u: "num" },
                      { v: row.ctr, u: "pct" }, { v: row.orders, u: "num" }, { v: row.gmv, u: "idr" },
                      { v: row.roas, u: "roas" }, { v: row.cpc, u: "idr_small" },
                    ].map((cell, ci) => (
                      <td key={ci} style={{ padding: "9px 12px", textAlign: "right", fontSize: 11, fontFamily: C.mono, color: C.text, whiteSpace: "nowrap" }}>
                        {fmtShopee(cell.v, cell.u)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div style={{ marginTop: 8, fontSize: 9, color: C.textDim, fontFamily: C.mono }}>Klik header untuk sort · Data kumulatif semua periode</div>
      </div>

      {/* Metric Picker */}
      {showPicker && (
        <div style={{ position: "fixed", inset: 0, background: "#000000AA", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => setShowPicker(false)}>
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 28, width: 400, boxShadow: "0 24px 80px #00000080" }} onClick={e => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div style={{ color: C.text, fontFamily: C.sans, fontWeight: 700, fontSize: 15 }}>Meta CPAS Metrics</div>
              <div style={{ color: C.textDim, fontSize: 11, fontFamily: C.mono }}>Max 6</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 20 }}>
              {CPAS_METRICS.map(m => {
                const active = cardKeys.includes(m.key);
                return (
                  <div key={m.key} onClick={() => {
                    if (active) { if (cardKeys.length > 1) setCardKeys(cardKeys.filter(k => k !== m.key)); }
                    else if (cardKeys.length < 6) setCardKeys([...cardKeys, m.key]);
                  }} style={{ background: active ? C.meta + "15" : C.surfaceUp, border: `1px solid ${active ? C.meta + "60" : C.border}`, borderRadius: 10, padding: "10px 12px", cursor: "pointer" }}>
                    <div style={{ color: active ? C.meta : C.text, fontSize: 12, fontFamily: C.sans, fontWeight: 600 }}>{m.label}</div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setShowPicker(false)} style={{ width: "100%", background: C.meta, color: "#fff", border: "none", borderRadius: 10, padding: "12px 0", fontFamily: C.sans, fontWeight: 700, fontSize: 13, cursor: "pointer" }}>Done ({cardKeys.length})</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── ADS PERFORMANCE MAIN ─────────────────────────────────────────────────────
export default function AdsPerformance() {
  const divider = <div style={{ height: 1, background: `linear-gradient(90deg, transparent, ${C.border}, transparent)`, margin: "40px 0" }} />;
  return (
    <div>
      <AdsOverview />
      {divider}
      <ShopeeAdsSection />
      {divider}
      <MetaCPASSection />
    </div>
  );
}
