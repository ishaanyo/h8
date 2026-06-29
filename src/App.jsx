import { useState, useEffect, useRef, useCallback } from "react";

// ═══════════════════════════════════════════════════════════
// DESIGN TOKENS
// ═══════════════════════════════════════════════════════════
const T = {
  bg: "#07090F",
  surface: "#0D1117",
  card: "#111827",
  cardHover: "#141f2e",
  border: "#1C2A3A",
  borderLight: "#243345",
  accent: "#2563EB",
  accentHover: "#1D4ED8",
  accentGlow: "#2563EB33",
  cyan: "#06B6D4",
  green: "#10B981",
  orange: "#F59E0B",
  red: "#EF4444",
  purple: "#8B5CF6",
  pink: "#EC4899",
  text: "#F1F5F9",
  textSub: "#94A3B8",
  textMuted: "#475569",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  sans: "'Inter', 'Segoe UI', system-ui, sans-serif",
};

// ═══════════════════════════════════════════════════════════
// SEED DATA
// ═══════════════════════════════════════════════════════════
const FRANCHISES = [
  { id: "FR-01", name: "Rajkot Central Networks", city: "Rajkot", contact: "Bhavesh Patel", phone: "9825001001", balance: 42800, credit: 50000, customers: 1240, active: 1190, status: "active" },
  { id: "FR-02", name: "Surat Fiber Zone", city: "Surat", contact: "Manish Shah", phone: "9825002002", balance: 18500, credit: 30000, customers: 870, active: 820, status: "active" },
  { id: "FR-03", name: "Ahmedabad NetHub", city: "Ahmedabad", contact: "Dhruv Mehta", phone: "9825003003", balance: 2100, credit: 25000, customers: 650, active: 590, status: "warning" },
  { id: "FR-04", name: "Vadodara FiberLink", city: "Vadodara", contact: "Ravi Joshi", phone: "9825004004", balance: -3500, credit: 20000, customers: 410, active: 380, status: "overdue" },
];

const PLANS = [
  { id: "PL-001", name: "Starter 30M", speed: "30Mbps/30Mbps", type: "dynamic", price: 299, mrp: 399, validity: 30, data: "Unlimited", pool: "POOL_30M", radiusAttr: "30M/30M" },
  { id: "PL-002", name: "Home 100M", speed: "100Mbps/100Mbps", type: "dynamic", price: 599, mrp: 799, validity: 30, data: "Unlimited", pool: "POOL_100M", radiusAttr: "100M/100M" },
  { id: "PL-003", name: "Home 200M", speed: "200Mbps/200Mbps", type: "dynamic", price: 999, mrp: 1299, validity: 30, data: "Unlimited", pool: "POOL_200M", radiusAttr: "200M/200M" },
  { id: "PL-004", name: "Pro 500M", speed: "500Mbps/500Mbps", type: "dynamic", price: 1499, mrp: 1999, validity: 30, data: "Unlimited", pool: "POOL_500M", radiusAttr: "500M/500M" },
  { id: "PL-005", name: "Business 100M Static", speed: "100Mbps/100Mbps", type: "static", price: 1999, mrp: 2499, validity: 30, data: "Unlimited", pool: null, radiusAttr: "100M/100M" },
  { id: "PL-006", name: "Leased 1Gbps", speed: "1Gbps/1Gbps", type: "leased", price: 14999, mrp: 19999, validity: 30, data: "Unlimited", pool: null, radiusAttr: "1000M/1000M" },
];

const CUSTOMERS = [
  { id: "CUS-10001", name: "Arvind Patel", username: "arvind.patel@ftth", franchise: "FR-01", plan: "PL-002", type: "dynamic", ip: "100.64.12.45", mac: "AC:9A:96:11:22:33", olt: "OLT-RJK-01", ont: "ONT-0001", port: "1/1/3", status: "online", expiry: "2026-07-20", balance: 0, uptime: "8d 4h", rx: "142 GB", tx: "18 GB", signal: -19.2 },
  { id: "CUS-10002", name: "Hetal Shah", username: "hetal.shah@ftth", franchise: "FR-01", plan: "PL-003", type: "dynamic", ip: "100.64.12.67", mac: "AC:9A:96:44:55:66", olt: "OLT-RJK-01", ont: "ONT-0002", port: "1/1/4", status: "online", expiry: "2026-07-18", balance: 0, uptime: "3d 11h", rx: "89 GB", tx: "9 GB", signal: -21.0 },
  { id: "CUS-10003", name: "Brijesh Industries", username: "brijesh.ind@ftth", franchise: "FR-02", plan: "PL-005", type: "static", ip: "203.122.14.50", mac: "AC:9A:96:77:88:99", olt: "OLT-SRT-01", ont: "ONT-0101", port: "2/1/1", status: "online", expiry: "2026-07-15", balance: 0, uptime: "14d 2h", rx: "620 GB", tx: "280 GB", signal: -18.5 },
  { id: "CUS-10004", name: "Nirali Desai", username: "nirali.desai@ftth", franchise: "FR-02", plan: "PL-001", type: "dynamic", ip: "—", mac: "AC:9A:96:AA:BB:CC", olt: "OLT-SRT-01", ont: "ONT-0102", port: "2/1/2", status: "offline", expiry: "2026-06-25", balance: -299, uptime: "—", rx: "—", tx: "—", signal: -23.1 },
  { id: "CUS-10005", name: "Purvesh Telecom (LL)", username: "purvesh.ll@ftth", franchise: "FR-03", plan: "PL-006", type: "leased", ip: "203.122.15.10", mac: "AC:9A:96:DD:EE:FF", olt: "OLT-AMD-01", ont: "ONT-0201", port: "3/1/1", status: "online", expiry: "2026-07-30", balance: 0, uptime: "22d 7h", rx: "1.8 TB", tx: "890 GB", signal: -17.8 },
];

const NAS_LIST = [
  { id: "NAS-01", name: "MikroTik-BNG-01", type: "MikroTik", ip: "10.10.10.1", secret: "RadiusSecret123", port: 1812, sessions: 2841, max: 5000, status: "online", location: "Rajkot DC" },
  { id: "NAS-02", name: "MikroTik-BNG-02", type: "MikroTik", ip: "10.10.10.2", secret: "RadiusSecret123", port: 1812, sessions: 1200, max: 5000, status: "online", location: "Surat DC" },
  { id: "NAS-03", name: "Huawei-NE40-WAN", type: "Huawei NE40", ip: "10.10.10.5", secret: "HuaweiSecret456", port: 1812, sessions: 0, max: 50000, status: "online", location: "Core DC" },
];

const VOUCHERS = [
  { id: "VCH-001", code: "NEWFTTH299", plan: "PL-001", discount: 100, type: "flat", used: 45, total: 100, expiry: "2026-08-01", status: "active" },
  { id: "VCH-002", code: "SUMMER20", plan: null, discount: 20, type: "percent", used: 120, total: 500, expiry: "2026-07-31", status: "active" },
  { id: "VCH-003", code: "BRIJESH100", plan: "PL-005", discount: 500, type: "flat", used: 1, total: 1, expiry: "2026-07-15", status: "exhausted" },
];

const TRANSACTIONS = [
  { id: "TXN-5001", customer: "CUS-10001", franchise: "FR-01", amount: 599, plan: "PL-002", type: "renewal", mode: "online", ts: "2026-06-20 10:14", status: "success" },
  { id: "TXN-5002", customer: "CUS-10002", franchise: "FR-01", amount: 999, plan: "PL-003", type: "renewal", mode: "cash", ts: "2026-06-18 15:30", status: "success" },
  { id: "TXN-5003", customer: "CUS-10003", franchise: "FR-02", amount: 1999, plan: "PL-005", type: "renewal", mode: "bank", ts: "2026-06-15 11:00", status: "success" },
  { id: "TXN-5004", customer: "CUS-10004", franchise: "FR-02", amount: 299, plan: "PL-001", type: "renewal", mode: "online", ts: "2026-06-10 09:45", status: "failed" },
];

const STATIC_IPS = [
  { ip: "203.122.14.50", customer: "CUS-10003", plan: "PL-005", franchise: "FR-02", assigned: "2026-01-15", type: "public", status: "assigned" },
  { ip: "203.122.14.51", customer: null, plan: null, franchise: null, assigned: null, type: "public", status: "available" },
  { ip: "203.122.14.52", customer: null, plan: null, franchise: null, assigned: null, type: "public", status: "reserved" },
  { ip: "203.122.15.10", customer: "CUS-10005", plan: "PL-006", franchise: "FR-03", assigned: "2026-02-01", type: "public", status: "assigned" },
];

const LEDGER_ENTRIES = [
  { id: "LED-001", franchise: "FR-01", type: "credit", amount: 50000, desc: "Top-up by admin", ts: "2026-06-01", balance: 92800 },
  { id: "LED-002", franchise: "FR-01", type: "debit", amount: 599, desc: "CUS-10001 renewal", ts: "2026-06-20", balance: 92201 },
  { id: "LED-003", franchise: "FR-01", type: "debit", amount: 999, desc: "CUS-10002 renewal", ts: "2026-06-18", balance: 91202 },
];

const PRICEBOOK = [
  { id: "PB-01", name: "Standard Retail", franchise: "FR-01", plans: ["PL-001", "PL-002", "PL-003", "PL-004"], discount: 0, status: "active" },
  { id: "PB-02", name: "Surat Premium Book", franchise: "FR-02", plans: ["PL-002", "PL-003", "PL-005"], discount: 10, status: "active" },
  { id: "PB-03", name: "Enterprise LL Book", franchise: "FR-03", plans: ["PL-005", "PL-006"], discount: 15, status: "active" },
];

const IPDR_RECORDS = [
  { ts: "2026-06-26 09:01:22", username: "arvind.patel@ftth", ip: "100.64.12.45", dst: "142.250.10.14", dst_port: 443, proto: "TCP", bytes: 284000, nat_ip: "202.47.112.50" },
  { ts: "2026-06-26 09:01:35", username: "hetal.shah@ftth", ip: "100.64.12.67", dst: "13.107.42.14", dst_port: 443, proto: "TCP", bytes: 91200, nat_ip: "202.47.112.51" },
  { ts: "2026-06-26 09:02:01", username: "brijesh.ind@ftth", ip: "203.122.14.50", dst: "52.84.12.100", dst_port: 80, proto: "TCP", bytes: 120400, nat_ip: "203.122.14.50" },
  { ts: "2026-06-26 09:02:18", username: "purvesh.ll@ftth", ip: "203.122.15.10", dst: "1.1.1.1", dst_port: 53, proto: "UDP", bytes: 512, nat_ip: "203.122.15.10" },
];

// ═══════════════════════════════════════════════════════════
// UTILITY COMPONENTS
// ═══════════════════════════════════════════════════════════
const Badge = ({ s, label }) => {
  const map = {
    online: [T.green, "ONLINE"], offline: [T.red, "OFFLINE"], suspended: [T.orange, "SUSPENDED"],
    active: [T.green, "ACTIVE"], warning: [T.orange, "WARNING"], overdue: [T.red, "OVERDUE"],
    success: [T.green, "SUCCESS"], failed: [T.red, "FAILED"],
    dynamic: [T.cyan, "DYNAMIC"], static: [T.purple, "STATIC"], leased: [T.pink, "LEASED"],
    available: [T.green, "FREE"], assigned: [T.accent, "ASSIGNED"], reserved: [T.orange, "RESERVED"],
    exhausted: [T.textMuted, "EXHAUSTED"],
    high: [T.red, "HIGH"], medium: [T.orange, "MED"], low: [T.textMuted, "LOW"],
  };
  const [c, lbl] = map[s] || [T.textMuted, (label || s || "—").toUpperCase()];
  return (
    <span style={{ fontSize: 10, fontWeight: 700, color: c, background: c + "20", border: `1px solid ${c}40`, borderRadius: 4, padding: "2px 8px", letterSpacing: 0.8, whiteSpace: "nowrap", fontFamily: T.mono }}>
      {label || lbl}
    </span>
  );
};

const Stat = ({ label, value, sub, color, icon }) => (
  <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "18px 20px", flex: 1, minWidth: 140 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      <div style={{ fontSize: 11, color: T.textMuted, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 8, fontFamily: T.mono }}>{label}</div>
      {icon && <span style={{ fontSize: 16 }}>{icon}</span>}
    </div>
    <div style={{ fontSize: 26, fontWeight: 800, color: color || T.text, letterSpacing: -0.5, fontFamily: T.mono }}>{value}</div>
    {sub && <div style={{ fontSize: 11, color: T.textSub, marginTop: 4 }}>{sub}</div>}
  </div>
);

const Table = ({ cols, rows, onRow }) => (
  <div style={{ overflowX: "auto" }}>
    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 600 }}>
      <thead>
        <tr style={{ background: T.surface }}>
          {cols.map(c => (
            <th key={c} style={{ padding: "11px 14px", textAlign: "left", color: T.textMuted, fontWeight: 600, fontSize: 10, letterSpacing: 1, textTransform: "uppercase", borderBottom: `1px solid ${T.border}`, whiteSpace: "nowrap", fontFamily: T.mono }}>{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i} onClick={() => onRow && onRow(r)} style={{ borderBottom: `1px solid ${T.border}`, cursor: onRow ? "pointer" : "default", transition: "background 0.12s" }}
            onMouseEnter={e => e.currentTarget.style.background = T.cardHover}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
            {r}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const TD = ({ children, mono, color }) => (
  <td style={{ padding: "11px 14px", color: color || T.text, fontFamily: mono ? T.mono : T.sans, fontSize: 13, whiteSpace: "nowrap" }}>{children}</td>
);

const Card = ({ children, style }) => (
  <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, ...style }}>{children}</div>
);

const SectionHead = ({ title, action }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
    <div style={{ fontSize: 16, fontWeight: 700, color: T.text }}>{title}</div>
    {action}
  </div>
);

const Btn = ({ children, onClick, variant = "primary", small }) => {
  const styles = {
    primary: { background: T.accent, color: "#fff", border: "none" },
    ghost: { background: "transparent", color: T.textSub, border: `1px solid ${T.border}` },
    danger: { background: T.red + "22", color: T.red, border: `1px solid ${T.red}44` },
    success: { background: T.green + "22", color: T.green, border: `1px solid ${T.green}44` },
    warn: { background: T.orange + "22", color: T.orange, border: `1px solid ${T.orange}44` },
  };
  return (
    <button onClick={onClick} style={{ ...styles[variant], borderRadius: 8, padding: small ? "5px 12px" : "8px 16px", fontWeight: 600, fontSize: small ? 11 : 13, cursor: "pointer", fontFamily: T.sans }}>
      {children}
    </button>
  );
};

const Input = ({ label, value, onChange, placeholder, type = "text" }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 5, fontFamily: T.mono, letterSpacing: 0.8, textTransform: "uppercase" }}>{label}</div>}
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: T.sans, boxSizing: "border-box", outline: "none" }} />
  </div>
);

const Select = ({ label, value, onChange, options }) => (
  <div style={{ marginBottom: 14 }}>
    {label && <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 5, fontFamily: T.mono, letterSpacing: 0.8, textTransform: "uppercase" }}>{label}</div>}
    <select value={value} onChange={e => onChange(e.target.value)}
      style={{ width: "100%", background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: "9px 12px", color: T.text, fontSize: 13, fontFamily: T.sans, boxSizing: "border-box", outline: "none" }}>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const Modal = ({ title, onClose, children }) => (
  <div style={{ position: "fixed", inset: 0, background: "#000a", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: 28, maxWidth: 560, width: "100%", maxHeight: "85vh", overflowY: "auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: T.text }}>{title}</div>
        <button onClick={onClose} style={{ background: "none", border: "none", color: T.textSub, fontSize: 20, cursor: "pointer" }}>✕</button>
      </div>
      {children}
    </div>
  </div>
);

const TabBar = ({ tabs, active, onChange }) => (
  <div style={{ display: "flex", gap: 4, background: T.surface, borderRadius: 10, padding: 4, marginBottom: 20, flexWrap: "wrap" }}>
    {tabs.map(t => (
      <button key={t} onClick={() => onChange(t)}
        style={{ background: active === t ? T.card : "transparent", border: active === t ? `1px solid ${T.border}` : "1px solid transparent", borderRadius: 7, padding: "7px 14px", color: active === t ? T.text : T.textMuted, fontSize: 12, fontWeight: active === t ? 600 : 400, cursor: "pointer" }}>
        {t}
      </button>
    ))}
  </div>
);

// ═══════════════════════════════════════════════════════════
// PAGES
// ═══════════════════════════════════════════════════════════

// ── Dashboard ──────────────────────────────────────────────
function Dashboard({ role, franchise }) {
  const [live, setLive] = useState(() => Array.from({ length: 30 }, (_, i) => 3200 + Math.round(Math.random() * 1200)));
  useEffect(() => {
    const id = setInterval(() => setLive(p => [...p.slice(1), 3200 + Math.round(Math.random() * 1200)]), 2000);
    return () => clearInterval(id);
  }, []);
  const max = Math.max(...live);
  const pts = live.map((v, i) => `${(i / 29) * 480},${70 - (v / max) * 68}`).join(" ");

  const custs = role === "franchise" ? CUSTOMERS.filter(c => c.franchise === franchise) : CUSTOMERS;
  const activeCount = custs.filter(c => c.status === "online").length;

  return (
    <div>
      <div style={{ marginBottom: 4, fontSize: 12, color: T.textMuted, fontFamily: T.mono }}>Gujarat FTTH Network — Live</div>
      <div style={{ fontSize: 22, fontWeight: 800, color: T.text, marginBottom: 20 }}>
        {role === "franchise" ? FRANCHISES.find(f => f.id === franchise)?.name : "ISP Operations Center"}
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <Stat label="Active Sessions" value={role === "franchise" ? activeCount : "4,041"} sub="PPPoE online" color={T.green} icon="📡" />
        <Stat label="Total Customers" value={role === "franchise" ? custs.length : "3,170"} sub={role === "franchise" ? "your franchise" : "across all franchises"} color={T.text} icon="👥" />
        <Stat label="Expiring Today" value="47" sub="Need renewal" color={T.orange} icon="⏰" />
        <Stat label="BRAS Auth/s" value="218" sub="FreeRADIUS" color={T.cyan} icon="🔐" />
        {role !== "franchise" && <Stat label="Franchises" value={FRANCHISES.length} sub="2 low balance" color={T.purple} icon="🏪" />}
        {role !== "franchise" && <Stat label="Revenue MTD" value="₹18.4L" sub="June 2026" color={T.accent} icon="💰" />}
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <Card style={{ flex: 2, minWidth: 280, padding: 20 }}>
          <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 14, fontFamily: T.mono, letterSpacing: 0.8, textTransform: "uppercase" }}>Live Network Throughput (Gbps)</div>
          <svg width="100%" viewBox="0 0 480 75" style={{ overflow: "visible", display: "block" }}>
            <defs>
              <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={T.accent} stopOpacity={0.3} />
                <stop offset="100%" stopColor={T.accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <polygon points={`0,70 ${pts} 480,70`} fill="url(#grad1)" />
            <polyline points={pts} fill="none" stroke={T.accent} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            <circle cx={480} cy={70 - (live[live.length - 1] / max) * 68} r={4} fill={T.accent} />
          </svg>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: T.textMuted, marginTop: 6, fontFamily: T.mono }}>
            <span>-60s</span><span>NOW</span>
          </div>
        </Card>

        <Card style={{ flex: 1, minWidth: 220, padding: 20 }}>
          <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 14, fontFamily: T.mono, textTransform: "uppercase", letterSpacing: 0.8 }}>NAS Status</div>
          {NAS_LIST.map(n => (
            <div key={n.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 13, color: T.text, fontWeight: 600 }}>{n.name}</div>
                <div style={{ fontSize: 11, color: T.textMuted, fontFamily: T.mono }}>{n.ip} · {n.sessions}/{n.max}</div>
              </div>
              <Badge s={n.status} />
            </div>
          ))}
        </Card>

        <Card style={{ flex: 1, minWidth: 220, padding: 20 }}>
          <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 14, fontFamily: T.mono, textTransform: "uppercase", letterSpacing: 0.8 }}>Recent Activity</div>
          {[
            { msg: "CUS-10001 PPPoE connected", ts: "09:41", color: T.green },
            { msg: "CUS-10004 session expired", ts: "09:38", color: T.red },
            { msg: "FR-04 balance below threshold", ts: "09:30", color: T.orange },
            { msg: "RADIUS failover to backup", ts: "09:15", color: T.cyan },
            { msg: "OLT-RJK-01 port 1/1/8 down", ts: "08:55", color: T.orange },
          ].map((a, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 10, alignItems: "flex-start" }}>
              <div style={{ fontSize: 12, color: T.textSub, flex: 1 }}>
                <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: a.color, marginRight: 8, verticalAlign: "middle" }} />
                {a.msg}
              </div>
              <span style={{ fontSize: 10, color: T.textMuted, fontFamily: T.mono, marginLeft: 8 }}>{a.ts}</span>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ── Customer Management ────────────────────────────────────
function Customers({ role, franchise }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [sel, setSel] = useState(null);
  const [modal, setModal] = useState(null);

  const list = (role === "franchise" ? CUSTOMERS.filter(c => c.franchise === franchise) : CUSTOMERS)
    .filter(c => filter === "all" || c.status === filter || c.type === filter)
    .filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.username.toLowerCase().includes(search.toLowerCase()) || c.id.includes(search));

  const plan = id => PLANS.find(p => p.id === id);

  return (
    <div>
      <SectionHead title="Customer Management" action={<Btn onClick={() => setModal("add")}>+ Add Customer</Btn>} />

      <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search name, username, ID..."
          style={{ flex: 1, minWidth: 200, background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 12px", color: T.text, fontSize: 13, fontFamily: T.sans, outline: "none" }} />
        {["all", "online", "offline", "dynamic", "static", "leased"].map(f => (
          <Btn key={f} variant={filter === f ? "primary" : "ghost"} small onClick={() => setFilter(f)}>{f}</Btn>
        ))}
      </div>

      <Card>
        <Table
          cols={["ID", "Name", "Username", "Plan", "Type", "IP Address", "OLT/ONT", "Expiry", "Status", "Actions"]}
          rows={list.map(c => [
            <TD key="id" mono color={T.cyan}>{c.id}</TD>,
            <TD key="n">{c.name}</TD>,
            <TD key="u" mono color={T.textSub}>{c.username}</TD>,
            <TD key="pl" color={T.textSub}>{plan(c.plan)?.name}</TD>,
            <TD key="t"><Badge s={c.type} /></TD>,
            <TD key="ip" mono>{c.ip}</TD>,
            <TD key="olt" mono color={T.textMuted}>{c.olt} · {c.port}</TD>,
            <TD key="exp" color={new Date(c.expiry) < new Date() ? T.red : T.textSub}>{c.expiry}</TD>,
            <TD key="st"><Badge s={c.status} /></TD>,
            <td key="ac" style={{ padding: "8px 14px" }}>
              <div style={{ display: "flex", gap: 6 }}>
                <Btn small variant="ghost" onClick={() => setSel(c)}>View</Btn>
                <Btn small variant="success">Renew</Btn>
              </div>
            </td>
          ])}
          onRow={r => setSel(r.props ? null : r)}
        />
      </Card>

      {sel && (
        <div style={{ position: "fixed", inset: 0, background: "#000b", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
          <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: 28, maxWidth: 680, width: "100%", maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 18, fontWeight: 800, color: T.text }}>{sel.name}</div>
                <div style={{ fontSize: 12, color: T.textMuted, fontFamily: T.mono }}>{sel.id} · {sel.username}</div>
              </div>
              <button onClick={() => setSel(null)} style={{ background: "none", border: "none", color: T.textSub, fontSize: 20, cursor: "pointer" }}>✕</button>
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 20 }}>
              {[["IP Address", sel.ip], ["MAC", sel.mac], ["OLT", sel.olt], ["Port", sel.port], ["ONT", sel.ont], ["Signal", `${sel.signal} dBm`], ["Uptime", sel.uptime], ["RX", sel.rx], ["TX", sel.tx], ["Expiry", sel.expiry]].map(([k, v]) => (
                <div key={k} style={{ background: T.surface, borderRadius: 8, padding: "10px 14px", flex: 1, minWidth: 120 }}>
                  <div style={{ fontSize: 10, color: T.textMuted, marginBottom: 4, fontFamily: T.mono, textTransform: "uppercase" }}>{k}</div>
                  <div style={{ fontSize: 13, fontFamily: T.mono, color: T.text }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ background: T.surface, borderRadius: 10, padding: 16, marginBottom: 16 }}>
              <div style={{ fontSize: 11, color: T.textMuted, marginBottom: 10, fontFamily: T.mono, textTransform: "uppercase" }}>Current Plan: {plan(sel.plan)?.name}</div>
              <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: 13 }}>
                <span style={{ color: T.textSub }}>Speed: <span style={{ color: T.cyan, fontFamily: T.mono }}>{plan(sel.plan)?.speed}</span></span>
                <span style={{ color: T.textSub }}>Price: <span style={{ color: T.green, fontFamily: T.mono }}>₹{plan(sel.plan)?.price}</span></span>
                <span style={{ color: T.textSub }}>Type: <Badge s={sel.type} /></span>
              </div>
              {sel.type !== "static" && (
                <div style={{ marginTop: 10, fontSize: 11, color: T.textMuted, fontFamily: T.mono }}>
                  RADIUS: Framed-Pool = {plan(sel.plan)?.pool} | Mikrotik-Rate-Limit = {plan(sel.plan)?.radiusAttr}
                </div>
              )}
              {sel.type === "static" && (
                <div style={{ marginTop: 10, fontSize: 11, color: T.purple, fontFamily: T.mono }}>
                  RADIUS: Framed-IP-Address = {sel.ip} | Mikrotik-Rate-Limit = {plan(sel.plan)?.radiusAttr}
                </div>
              )}
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Btn variant="success">Renew Plan</Btn>
              <Btn variant="ghost">Change Plan</Btn>
              <Btn variant="warn">Suspend</Btn>
              <Btn variant="danger">Disconnect</Btn>
              <Btn variant="ghost">Reset PPPoE</Btn>
              <Btn variant="ghost">IPDR Logs</Btn>
            </div>
          </div>
        </div>
      )}

      {modal === "add" && (
        <Modal title="Add New Customer" onClose={() => setModal(null)}>
          <Input label="Full Name" value="" onChange={() => {}} placeholder="Arvind Patel" />
          <Input label="PPPoE Username" value="" onChange={() => {}} placeholder="arvind.patel@ftth" />
          <Input label="PPPoE Password" value="" onChange={() => {}} type="password" placeholder="••••••••" />
          <Select label="Franchise" value="" onChange={() => {}} options={FRANCHISES.map(f => ({ value: f.id, label: f.name }))} />
          <Select label="Plan" value="" onChange={() => {}} options={PLANS.map(p => ({ value: p.id, label: `${p.name} — ₹${p.price}` }))} />
          <Select label="IP Type" value="" onChange={() => {}} options={[{ value: "dynamic", label: "Dynamic (Pool)" }, { value: "static", label: "Static IP" }, { value: "leased", label: "Leased Line" }]} />
          <Input label="OLT" value="" onChange={() => {}} placeholder="OLT-RJK-01" />
          <Input label="ONT Serial" value="" onChange={() => {}} placeholder="HWTC12345678" />
          <Input label="Port" value="" onChange={() => {}} placeholder="1/1/3" />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
            <Btn variant="ghost" onClick={() => setModal(null)}>Cancel</Btn>
            <Btn onClick={() => setModal(null)}>Create Customer</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Plans & Pricebook ──────────────────────────────────────
function Plans() {
  const [tab, setTab] = useState("Plans");
  return (
    <div>
      <SectionHead title="Plans & Pricebook" action={<Btn>+ New Plan</Btn>} />
      <TabBar tabs={["Plans", "Pricebook", "Rules"]} active={tab} onChange={setTab} />

      {tab === "Plans" && (
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {PLANS.map(p => (
            <Card key={p.id} style={{ flex: "1 1 280px", padding: 20, borderLeft: `3px solid ${p.type === "static" ? T.purple : p.type === "leased" ? T.pink : T.accent}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>{p.name}</div>
                  <div style={{ fontSize: 11, color: T.textMuted, fontFamily: T.mono, marginTop: 2 }}>{p.id}</div>
                </div>
                <Badge s={p.type} />
              </div>
              <div style={{ fontSize: 28, fontWeight: 800, color: T.green, fontFamily: T.mono }}>₹{p.price}
                <span style={{ fontSize: 13, color: T.textMuted, textDecoration: "line-through", marginLeft: 8 }}>₹{p.mrp}</span>
              </div>
              <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 6, fontSize: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: T.textMuted }}>Speed</span>
                  <span style={{ color: T.cyan, fontFamily: T.mono }}>{p.speed}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: T.textMuted }}>Validity</span>
                  <span style={{ color: T.text, fontFamily: T.mono }}>{p.validity} days</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: T.textMuted }}>RADIUS Attr</span>
                  <span style={{ color: T.purple, fontFamily: T.mono }}>{p.radiusAttr}</span>
                </div>
                {p.pool && (
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: T.textMuted }}>IP Pool</span>
                    <span style={{ color: T.orange, fontFamily: T.mono }}>{p.pool}</span>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <Btn small variant="ghost">Edit</Btn>
                <Btn small variant="ghost">SQL</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === "Pricebook" && (
        <div>
          <div style={{ marginBottom: 16, fontSize: 13, color: T.textSub }}>Pricebooks attach plans to franchises with optional discounts. Each franchise sees only their book's plans.</div>
          {PRICEBOOK.map(pb => {
            const fr = FRANCHISES.find(f => f.id === pb.franchise);
            return (
              <Card key={pb.id} style={{ padding: 20, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>{pb.name}</div>
                    <div style={{ fontSize: 12, color: T.textMuted }}>{fr?.name} · {fr?.city}</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    {pb.discount > 0 && <Badge s="active" label={`${pb.discount}% OFF`} />}
                    <Badge s={pb.status} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  {pb.plans.map(pid => {
                    const pl = PLANS.find(p => p.id === pid);
                    const discounted = Math.round(pl.price * (1 - pb.discount / 100));
                    return (
                      <div key={pid} style={{ background: T.surface, borderRadius: 8, padding: "8px 14px", fontSize: 12 }}>
                        <div style={{ color: T.text, fontWeight: 600 }}>{pl.name}</div>
                        <div style={{ color: T.green, fontFamily: T.mono }}>₹{discounted} {pb.discount > 0 && <span style={{ color: T.textMuted, textDecoration: "line-through" }}>₹{pl.price}</span>}</div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {tab === "Rules" && (
        <div>
          <div style={{ marginBottom: 14, fontSize: 13, color: T.textSub }}>Rules are attached to plans and define behavior — grace periods, suspension logic, IPDR retention, FUP.</div>
          {[
            { name: "Grace Period Rule", desc: "Allow 3-day grace after expiry before suspending PPPoE", plans: ["PL-001", "PL-002"], param: "grace_days = 3" },
            { name: "FUP Rule", desc: "After 500GB, reduce speed to 10Mbps till cycle end", plans: ["PL-002", "PL-003"], param: "fup_limit_gb = 500, fup_speed = 10M/10M" },
            { name: "IPDR Retention", desc: "Store IPDR logs for 12 months per TRAI guidelines", plans: ["ALL"], param: "retention_months = 12" },
            { name: "Suspension Rule", desc: "Auto-suspend after 7 days past expiry, auto-resume on payment", plans: ["ALL"], param: "suspend_days = 7, auto_resume = true" },
          ].map((r, i) => (
            <Card key={i} style={{ padding: 18, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 4 }}>{r.name}</div>
                  <div style={{ fontSize: 12, color: T.textSub, marginBottom: 8 }}>{r.desc}</div>
                  <div style={{ fontSize: 11, fontFamily: T.mono, color: T.cyan, background: T.cyan + "15", borderRadius: 5, padding: "3px 8px", display: "inline-block" }}>{r.param}</div>
                </div>
                <Btn small variant="ghost">Edit</Btn>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Franchise Management ───────────────────────────────────
function Franchises() {
  const [sel, setSel] = useState(null);
  const [modal, setModal] = useState(false);

  return (
    <div>
      <SectionHead title="Franchise Management" action={<Btn onClick={() => setModal(true)}>+ Add Franchise</Btn>} />

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        {FRANCHISES.map(f => (
          <Card key={f.id} style={{ flex: "1 1 240px", padding: 20, cursor: "pointer", borderLeft: `3px solid ${f.status === "active" ? T.green : f.status === "warning" ? T.orange : T.red}` }}
            onClick={() => setSel(f)}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{f.name}</div>
              <Badge s={f.status} />
            </div>
            <div style={{ fontSize: 12, color: T.textMuted, marginBottom: 12 }}>{f.city} · {f.contact}</div>
            <div style={{ display: "flex", gap: 16, fontSize: 13 }}>
              <div><div style={{ fontSize: 10, color: T.textMuted, fontFamily: T.mono }}>BALANCE</div>
                <div style={{ fontFamily: T.mono, color: f.balance < 0 ? T.red : f.balance < 5000 ? T.orange : T.green }}>₹{f.balance.toLocaleString()}</div>
              </div>
              <div><div style={{ fontSize: 10, color: T.textMuted, fontFamily: T.mono }}>CUSTOMERS</div>
                <div style={{ fontFamily: T.mono, color: T.text }}>{f.customers}</div>
              </div>
              <div><div style={{ fontSize: 10, color: T.textMuted, fontFamily: T.mono }}>ACTIVE</div>
                <div style={{ fontFamily: T.mono, color: T.green }}>{f.active}</div>
              </div>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ height: 4, background: T.border, borderRadius: 4, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${Math.min(100, (f.balance / f.credit) * 100)}%`, background: f.balance < 0 ? T.red : f.balance < 5000 ? T.orange : T.green, borderRadius: 4 }} />
              </div>
              <div style={{ fontSize: 10, color: T.textMuted, marginTop: 4, fontFamily: T.mono }}>Balance vs credit limit ₹{f.credit.toLocaleString()}</div>
            </div>
          </Card>
        ))}
      </div>

      {sel && (
        <Modal title={`Franchise: ${sel.name}`} onClose={() => setSel(null)}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
            {[["City", sel.city], ["Contact", sel.contact], ["Phone", sel.phone], ["Balance", `₹${sel.balance}`], ["Credit Limit", `₹${sel.credit}`], ["Customers", sel.customers], ["Active", sel.active]].map(([k, v]) => (
              <div key={k} style={{ background: T.surface, borderRadius: 8, padding: "10px 14px", flex: "1 1 120px" }}>
                <div style={{ fontSize: 10, color: T.textMuted, fontFamily: T.mono, textTransform: "uppercase", marginBottom: 4 }}>{k}</div>
                <div style={{ fontSize: 13, fontFamily: T.mono, color: T.text }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn>Top-up Balance</Btn>
            <Btn variant="ghost">Edit Details</Btn>
            <Btn variant="ghost">View Ledger</Btn>
            <Btn variant="warn">Suspend</Btn>
          </div>
        </Modal>
      )}

      {modal && (
        <Modal title="Add Franchise" onClose={() => setModal(false)}>
          <Input label="Franchise Name" value="" onChange={() => {}} placeholder="City Area Networks Pvt. Ltd." />
          <Input label="City" value="" onChange={() => {}} placeholder="Rajkot" />
          <Input label="Contact Person" value="" onChange={() => {}} placeholder="Bhavesh Patel" />
          <Input label="Phone" value="" onChange={() => {}} placeholder="9825001001" />
          <Input label="Credit Limit (₹)" value="" onChange={() => {}} type="number" placeholder="50000" />
          <Select label="Pricebook" value="" onChange={() => {}} options={PRICEBOOK.map(p => ({ value: p.id, label: p.name }))} />
          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
            <Btn variant="ghost" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn onClick={() => setModal(false)}>Create Franchise</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── Billing & Ledger ───────────────────────────────────────
function Billing() {
  const [tab, setTab] = useState("Transactions");
  return (
    <div>
      <SectionHead title="Billing & Finance" />
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <Stat label="Collected MTD" value="₹18.4L" color={T.green} icon="💳" />
        <Stat label="Pending Dues" value="₹42,800" color={T.orange} icon="⏳" />
        <Stat label="Transactions Today" value="284" color={T.text} icon="📋" />
        <Stat label="Failed Payments" value="12" color={T.red} icon="❌" />
      </div>
      <TabBar tabs={["Transactions", "Ledger", "Vouchers"]} active={tab} onChange={setTab} />

      {tab === "Transactions" && (
        <Card>
          <Table
            cols={["TXN ID", "Customer", "Franchise", "Plan", "Amount", "Mode", "Type", "Time", "Status"]}
            rows={TRANSACTIONS.map(t => [
              <TD key="id" mono color={T.cyan}>{t.id}</TD>,
              <TD key="c" mono color={T.textSub}>{t.customer}</TD>,
              <TD key="fr" mono color={T.textMuted}>{t.franchise}</TD>,
              <TD key="pl" color={T.textSub}>{PLANS.find(p => p.id === t.plan)?.name}</TD>,
              <TD key="am" mono color={T.green}>₹{t.amount}</TD>,
              <TD key="mo" color={T.textMuted}>{t.mode}</TD>,
              <TD key="ty" color={T.textSub}>{t.type}</TD>,
              <TD key="ts" mono color={T.textMuted}>{t.ts}</TD>,
              <TD key="st"><Badge s={t.status} /></TD>
            ])}
          />
        </Card>
      )}

      {tab === "Ledger" && (
        <div>
          <div style={{ marginBottom: 14, fontSize: 13, color: T.textSub }}>Franchise wallet ledger — every top-up, deduction, and renewal.</div>
          <Card>
            <Table
              cols={["Entry ID", "Franchise", "Type", "Amount", "Description", "Date", "Balance"]}
              rows={LEDGER_ENTRIES.map(l => [
                <TD key="id" mono color={T.cyan}>{l.id}</TD>,
                <TD key="fr" mono color={T.textSub}>{l.franchise}</TD>,
                <TD key="t"><Badge s={l.type === "credit" ? "active" : "offline"} label={l.type.toUpperCase()} /></TD>,
                <TD key="am" mono color={l.type === "credit" ? T.green : T.red}>{l.type === "credit" ? "+" : "-"}₹{l.amount}</TD>,
                <TD key="d" color={T.textSub}>{l.desc}</TD>,
                <TD key="ts" mono color={T.textMuted}>{l.ts}</TD>,
                <TD key="b" mono color={T.text}>₹{l.balance.toLocaleString()}</TD>
              ])}
            />
          </Card>
        </div>
      )}

      {tab === "Vouchers" && (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
            <Btn>+ New Voucher</Btn>
          </div>
          <Card>
            <Table
              cols={["ID", "Code", "Plan", "Discount", "Used/Total", "Expiry", "Status"]}
              rows={VOUCHERS.map(v => [
                <TD key="id" mono color={T.cyan}>{v.id}</TD>,
                <TD key="co" mono color={T.purple}>{v.code}</TD>,
                <TD key="pl" color={T.textSub}>{v.plan ? PLANS.find(p => p.id === v.plan)?.name : "Any Plan"}</TD>,
                <TD key="di" mono color={T.green}>{v.type === "flat" ? `₹${v.discount}` : `${v.discount}%`}</TD>,
                <TD key="us" mono color={T.textSub}>{v.used}/{v.total}</TD>,
                <TD key="ex" mono color={T.textMuted}>{v.expiry}</TD>,
                <TD key="st"><Badge s={v.status} /></TD>
              ])}
            />
          </Card>
        </div>
      )}
    </div>
  );
}

// ── NAS & RADIUS ───────────────────────────────────────────
function NasRadius() {
  const [tab, setTab] = useState("NAS Devices");
  return (
    <div>
      <SectionHead title="NAS · RADIUS · AAA" action={<Btn>+ Add NAS</Btn>} />
      <TabBar tabs={["NAS Devices", "RADIUS Config", "Active Sessions", "Auth Logs"]} active={tab} onChange={setTab} />

      {tab === "NAS Devices" && (
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          {NAS_LIST.map(n => (
            <Card key={n.id} style={{ flex: "1 1 300px", padding: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: T.text }}>{n.name}</div>
                  <div style={{ fontSize: 11, color: T.textMuted, fontFamily: T.mono }}>{n.type} · {n.location}</div>
                </div>
                <Badge s={n.status} />
              </div>
              {[["IP", n.ip], ["Port", n.port], ["Secret", "••••••••••"], ["Sessions", `${n.sessions} / ${n.max}`]].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12 }}>
                  <span style={{ color: T.textMuted }}>{k}</span>
                  <span style={{ fontFamily: T.mono, color: T.text }}>{v}</span>
                </div>
              ))}
              <div style={{ height: 4, background: T.border, borderRadius: 4, overflow: "hidden", marginTop: 12 }}>
                <div style={{ height: "100%", width: `${(n.sessions / n.max) * 100}%`, background: n.sessions / n.max > 0.8 ? T.orange : T.accent, borderRadius: 4 }} />
              </div>
              <div style={{ fontSize: 10, color: T.textMuted, marginTop: 4, fontFamily: T.mono }}>{Math.round((n.sessions / n.max) * 100)}% capacity</div>
            </Card>
          ))}
        </div>
      )}

      {tab === "RADIUS Config" && (
        <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
          <Card style={{ flex: 1, minWidth: 300, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 14 }}>FreeRADIUS clients.conf</div>
            <pre style={{ background: T.surface, borderRadius: 8, padding: 14, fontSize: 11, color: T.cyan, fontFamily: T.mono, overflowX: "auto", lineHeight: 1.7 }}>
{`client mikrotik-bng-01 {
    ipaddr  = 10.10.10.1
    secret  = RadiusSecret123
    shortname = MikroTik-BNG-01
}

client mikrotik-bng-02 {
    ipaddr  = 10.10.10.2
    secret  = RadiusSecret123
    shortname = MikroTik-BNG-02
}

client huawei-ne40 {
    ipaddr  = 10.10.10.5
    secret  = HuaweiSecret456
    shortname = Huawei-NE40-WAN
}`}
            </pre>
          </Card>
          <Card style={{ flex: 1, minWidth: 300, padding: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 14 }}>MikroTik RouterOS Config</div>
            <pre style={{ background: T.surface, borderRadius: 8, padding: 14, fontSize: 11, color: T.green, fontFamily: T.mono, overflowX: "auto", lineHeight: 1.7 }}>
{`/radius
add service=ppp address=10.10.10.10 \\
    secret=RadiusSecret123 timeout=300ms
add service=ppp address=10.10.10.11 \\
    secret=RadiusSecret123 timeout=300ms

/ppp aaa
set use-radius=yes accounting=yes \\
    interim-update=5m

/interface pppoe-server server
add interface=vlan100 \\
    service-name=FTTH disabled=no

/ip pool
add name=PPPOE_POOL \\
    ranges=100.64.0.2-100.64.255.254`}
            </pre>
          </Card>
        </div>
      )}

      {tab === "Active Sessions" && (
        <Card>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${T.border}`, fontSize: 12, color: T.textMuted, fontFamily: T.mono }}>
            SELECT username, framedipaddress, nasipaddress, acctstarttime, acctinputoctets, acctoutputoctets FROM radacct WHERE acctstoptime IS NULL;
          </div>
          <Table
            cols={["Username", "Framed IP", "NAS IP", "Started", "RX (GB)", "TX (GB)"]}
            rows={CUSTOMERS.filter(c => c.status === "online").map(c => [
              <TD key="u" mono color={T.cyan}>{c.username}</TD>,
              <TD key="ip" mono>{c.ip}</TD>,
              <TD key="n" mono color={T.textMuted}>10.10.10.1</TD>,
              <TD key="ts" mono color={T.textMuted}>{c.uptime} ago</TD>,
              <TD key="rx" mono color={T.green}>{c.rx}</TD>,
              <TD key="tx" mono color={T.textSub}>{c.tx}</TD>
            ])}
          />
        </Card>
      )}

      {tab === "Auth Logs" && (
        <Card>
          <Table
            cols={["Time", "Username", "NAS", "Auth", "Reason"]}
            rows={[
              ["09:41:02", "arvind.patel@ftth", "10.10.10.1", "accept", "Login OK"],
              ["09:40:58", "hetal.shah@ftth", "10.10.10.1", "accept", "Login OK"],
              ["09:40:44", "unknown@ftth", "10.10.10.1", "reject", "User not found"],
              ["09:40:10", "nirali.desai@ftth", "10.10.10.2", "reject", "Account expired"],
              ["09:39:55", "brijesh.ind@ftth", "10.10.10.2", "accept", "Login OK"],
            ].map((r, i) => [
              <TD key="t" mono color={T.textMuted}>{r[0]}</TD>,
              <TD key="u" mono color={T.text}>{r[1]}</TD>,
              <TD key="n" mono color={T.textMuted}>{r[2]}</TD>,
              <TD key="a"><Badge s={r[3] === "accept" ? "active" : "offline"} label={r[3].toUpperCase()} /></TD>,
              <TD key="r" color={T.textSub}>{r[4]}</TD>
            ])}
          />
        </Card>
      )}
    </div>
  );
}

// ── Static IP Management ───────────────────────────────────
function StaticIPs() {
  return (
    <div>
      <SectionHead title="Static IP Management" action={<Btn>+ Add IP Block</Btn>} />
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <Stat label="Total IPs" value="256" sub="/24 block" color={T.text} />
        <Stat label="Assigned" value="2" sub="to customers" color={T.accent} />
        <Stat label="Available" value="253" sub="ready to assign" color={T.green} />
        <Stat label="Reserved" value="1" sub="system use" color={T.orange} />
      </div>
      <Card>
        <Table
          cols={["IP Address", "Customer", "Plan", "Franchise", "Assigned Date", "Type", "Status", "RADIUS"]}
          rows={STATIC_IPS.map(ip => [
            <TD key="ip" mono color={ip.status === "assigned" ? T.cyan : ip.status === "available" ? T.green : T.orange}>{ip.ip}</TD>,
            <TD key="c" mono color={T.textSub}>{ip.customer || "—"}</TD>,
            <TD key="pl" color={T.textSub}>{ip.plan ? PLANS.find(p => p.id === ip.plan)?.name : "—"}</TD>,
            <TD key="fr" mono color={T.textMuted}>{ip.franchise || "—"}</TD>,
            <TD key="d" mono color={T.textMuted}>{ip.assigned || "—"}</TD>,
            <TD key="t" mono color={T.textMuted}>{ip.type}</TD>,
            <TD key="s"><Badge s={ip.status} /></TD>,
            <TD key="r" mono color={T.purple}>{ip.status === "assigned" ? `Framed-IP = ${ip.ip}` : "—"}</TD>
          ])}
        />
      </Card>

      <Card style={{ marginTop: 14, padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 12 }}>SQL: Assign Static IP to Customer</div>
        <pre style={{ background: T.surface, borderRadius: 8, padding: 14, fontSize: 12, color: T.green, fontFamily: T.mono, overflowX: "auto", lineHeight: 1.8 }}>
{`-- 1. Set static IP in RADIUS reply
INSERT INTO radreply (username, attribute, op, value)
VALUES ('brijesh.ind@ftth', 'Framed-IP-Address', ':=', '203.122.14.50');

-- 2. Set speed
INSERT INTO radreply (username, attribute, op, value)
VALUES ('brijesh.ind@ftth', 'Mikrotik-Rate-Limit', ':=', '100M/100M');

-- 3. Verify assignment
SELECT * FROM radreply WHERE username = 'brijesh.ind@ftth';`}
        </pre>
      </Card>
    </div>
  );
}

// ── IPDR ───────────────────────────────────────────────────
function IPDR() {
  const [tab, setTab] = useState("Live Feed");
  return (
    <div>
      <SectionHead title="IPDR — Internet Protocol Detail Records" />
      <div style={{ background: T.orange + "15", border: `1px solid ${T.orange}40`, borderRadius: 10, padding: "12px 16px", marginBottom: 20, fontSize: 12, color: T.orange }}>
        ⚠ TRAI Compliance: IPDR records must be stored for 12 months. Records include source IP, NAT IP, destination, port, protocol, and timestamps.
      </div>
      <TabBar tabs={["Live Feed", "Search", "Export"]} active={tab} onChange={setTab} />

      {tab === "Live Feed" && (
        <Card>
          <Table
            cols={["Timestamp", "Username", "Src IP", "NAT IP", "Dst IP", "Dst Port", "Proto", "Bytes"]}
            rows={IPDR_RECORDS.map((r, i) => [
              <TD key="ts" mono color={T.textMuted}>{r.ts}</TD>,
              <TD key="u" mono color={T.cyan}>{r.username}</TD>,
              <TD key="si" mono color={T.text}>{r.ip}</TD>,
              <TD key="ni" mono color={T.purple}>{r.nat_ip}</TD>,
              <TD key="di" mono color={T.textSub}>{r.dst}</TD>,
              <TD key="dp" mono color={T.orange}>{r.dst_port}</TD>,
              <TD key="pr" mono color={T.textMuted}>{r.proto}</TD>,
              <TD key="by" mono color={T.green}>{r.bytes.toLocaleString()}</TD>
            ])}
          />
        </Card>
      )}

      {tab === "Search" && (
        <Card style={{ padding: 20 }}>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 200 }}><Input label="Username or IP" value="" onChange={() => {}} placeholder="arvind.patel@ftth or 100.64.12.45" /></div>
            <div style={{ flex: 1, minWidth: 160 }}><Input label="From Date" value="" onChange={() => {}} type="date" /></div>
            <div style={{ flex: 1, minWidth: 160 }}><Input label="To Date" value="" onChange={() => {}} type="date" /></div>
            <div style={{ flex: 1, minWidth: 160 }}><Input label="Destination IP" value="" onChange={() => {}} placeholder="142.250.10.14" /></div>
          </div>
          <Btn>Search IPDR</Btn>
        </Card>
      )}

      {tab === "Export" && (
        <Card style={{ padding: 20 }}>
          <div style={{ fontSize: 13, color: T.textSub, marginBottom: 14 }}>Export IPDR records for law enforcement or TRAI audit. Records exported as CSV with SHA-256 hash for integrity verification.</div>
          <Select label="Franchise" value="" onChange={() => {}} options={[{ value: "all", label: "All Franchises" }, ...FRANCHISES.map(f => ({ value: f.id, label: f.name }))]} />
          <Input label="From Date" value="" onChange={() => {}} type="date" />
          <Input label="To Date" value="" onChange={() => {}} type="date" />
          <Select label="Format" value="" onChange={() => {}} options={[{ value: "csv", label: "CSV" }, { value: "json", label: "JSON" }, { value: "pdf", label: "PDF Report" }]} />
          <Btn>Generate Export</Btn>
        </Card>
      )}
    </div>
  );
}

// ── Customer Portal ────────────────────────────────────────
function CustomerPortal() {
  const cust = CUSTOMERS[0];
  const pl = PLANS.find(p => p.id === cust.plan);
  const daysLeft = Math.ceil((new Date(cust.expiry) - new Date()) / 86400000);

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ width: 64, height: 64, borderRadius: "50%", background: T.accent + "30", border: `2px solid ${T.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, margin: "0 auto 12px" }}>👤</div>
        <div style={{ fontSize: 20, fontWeight: 800, color: T.text }}>{cust.name}</div>
        <div style={{ fontSize: 12, color: T.textMuted, fontFamily: T.mono }}>{cust.username}</div>
        <div style={{ marginTop: 8 }}><Badge s={cust.status} /></div>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        <Stat label="Current Plan" value={pl?.name} color={T.accent} />
        <Stat label="Speed" value={pl?.speed.split("/")[0]} sub="download" color={T.cyan} />
        <Stat label="Days Left" value={daysLeft} sub={cust.expiry} color={daysLeft < 5 ? T.red : T.green} />
        <Stat label="Signal" value={`${cust.signal}`} sub="dBm (ONU)" color={cust.signal > -25 ? T.green : T.orange} />
      </div>

      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 14 }}>This Month's Usage</div>
        <div style={{ display: "flex", gap: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: T.textMuted, fontFamily: T.mono, marginBottom: 6 }}>DOWNLOAD</div>
            <div style={{ fontSize: 24, fontWeight: 800, fontFamily: T.mono, color: T.green }}>{cust.rx}</div>
            <div style={{ height: 6, background: T.border, borderRadius: 4, overflow: "hidden", marginTop: 8 }}>
              <div style={{ height: "100%", width: "58%", background: T.green, borderRadius: 4 }} />
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: T.textMuted, fontFamily: T.mono, marginBottom: 6 }}>UPLOAD</div>
            <div style={{ fontSize: 24, fontWeight: 800, fontFamily: T.mono, color: T.cyan }}>{cust.tx}</div>
            <div style={{ height: 6, background: T.border, borderRadius: 4, overflow: "hidden", marginTop: 8 }}>
              <div style={{ height: "100%", width: "12%", background: T.cyan, borderRadius: 4 }} />
            </div>
          </div>
        </div>
      </Card>

      <Card style={{ padding: 20, marginBottom: 16 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 14 }}>Renew Plan</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
          {PLANS.filter(p => p.type === "dynamic").map(p => (
            <div key={p.id} style={{ background: p.id === cust.plan ? T.accent + "22" : T.surface, border: `1px solid ${p.id === cust.plan ? T.accent : T.border}`, borderRadius: 10, padding: "12px 16px", cursor: "pointer", flex: "1 1 140px" }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.text }}>{p.name}</div>
              <div style={{ fontSize: 18, fontWeight: 800, fontFamily: T.mono, color: T.green, marginTop: 4 }}>₹{p.price}</div>
              <div style={{ fontSize: 11, color: T.textMuted, fontFamily: T.mono }}>{p.speed}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Input label="Voucher Code" value="" onChange={() => {}} placeholder="NEWFTTH299" />
          <div style={{ paddingTop: 24 }}><Btn>Apply</Btn></div>
        </div>
        <Btn>Pay & Renew ₹{pl?.price}</Btn>
      </Card>

      <Card style={{ padding: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: T.text, marginBottom: 14 }}>Raise Support Ticket</div>
        <Select label="Issue Type" value="" onChange={() => {}} options={[{ value: "slow", label: "Slow Speed" }, { value: "no_net", label: "No Internet" }, { value: "billing", label: "Billing Issue" }, { value: "other", label: "Other" }]} />
        <Input label="Description" value="" onChange={() => {}} placeholder="Describe your issue..." />
        <Btn>Submit Ticket</Btn>
      </Card>
    </div>
  );
}

// ── AI Assistant ───────────────────────────────────────────
function AIAssist() {
  const [msgs, setMsgs] = useState([{
    role: "assistant",
    text: "Jai Shri Krishna! 🙏 I'm your Gujarat FTTH ISP assistant. I know your full stack:\n\n• Huawei NE40 WAN → MikroTik BNG → FreeRADIUS + MariaDB\n• Dynamic PPPoE (CGNAT 100.64.0.0/10), Static IP, Leased Line\n• OLT/ONU FTTH, Franchises, Plans, IPDR\n\nAsk me anything — RADIUS troubleshooting, SQL queries, MikroTik config, billing logic, Django model design, Flutter app ideas..."
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const SYSTEM = `You are an expert ISP OSS/BSS assistant for a Gujarat FTTH ISP. Their stack:
- Huawei NE40 for WAN/leased line static IP customers
- MikroTik BNG (PPPoE server, queues, routing, IP assignment)
- FreeRADIUS + MariaDB for AAA (auth, accounting, profiles)
- OLT (FTTH), ONUs at customer homes
- Dynamic PPPoE: CGNAT pool 100.64.0.0/10, Framed-Pool in RADIUS
- Static IP: Framed-IP-Address in radreply, public IPs 203.122.x.x
- Leased Line: Huawei NE40 handles, static public IP, Layer2 hand-off
- Django backend (Python), Flutter mobile app, React admin UI
- FreeRADIUS attributes: Mikrotik-Rate-Limit, Framed-Pool, Framed-IP-Address
- Franchises manage sub-sets of customers, have wallets/ledgers
- Plans have RADIUS attributes, speed, validity, pool/static config
- IPDR compliance: TRAI 12-month retention, NAT logging
- MariaDB schema: radcheck, radreply, radacct, radgroupcheck, radgroupreply, radusergroup
- 1 lakh+ users target, Django + DRF + Celery + Redis for scale
Be concise, technical, and give actual SQL/config/code when relevant. Use INR currency. Gujarat context.`;

  const send = async () => {
    if (!input.trim() || loading) return;
    const q = input.trim(); setInput(""); setLoading(true);
    setMsgs(p => [...p, { role: "user", text: q }]);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6", max_tokens: 1000,
          system: SYSTEM,
          messages: [...msgs.map(m => ({ role: m.role, content: m.text })), { role: "user", content: q }]
        })
      });
      const d = await res.json();
      setMsgs(p => [...p, { role: "assistant", text: d.content?.find(b => b.type === "text")?.text || "Error" }]);
    } catch { setMsgs(p => [...p, { role: "assistant", text: "Connection error." }]); }
    setLoading(false);
  };

  const suggestions = ["Why is a PPPoE user getting rejected?", "Django model for franchise wallet", "SQL to check data usage per user", "Flutter app login flow for customer portal", "How to assign static IP in RADIUS?", "IPDR schema for TRAI compliance"];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 120px)" }}>
      <div style={{ fontSize: 16, fontWeight: 700, color: T.text, marginBottom: 16 }}>AI ISP Assistant</div>
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, paddingRight: 4, marginBottom: 14 }}>
        {msgs.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start" }}>
            <div style={{ background: m.role === "user" ? T.accent + "25" : T.card, border: `1px solid ${m.role === "user" ? T.accent + "50" : T.border}`, borderRadius: 12, padding: "12px 16px", maxWidth: "82%", fontSize: 13, color: T.text, lineHeight: 1.65, whiteSpace: "pre-wrap", fontFamily: T.sans }}>
              {m.text}
            </div>
          </div>
        ))}
        {loading && <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "12px 16px", display: "inline-block", color: T.textMuted, fontSize: 13 }}>Thinking…</div>}
        <div ref={ref} />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 10 }}>
        {suggestions.map(s => (
          <button key={s} onClick={() => setInput(s)} style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 6, padding: "4px 10px", color: T.textMuted, fontSize: 11, cursor: "pointer", fontFamily: T.sans }}>
            {s}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
          placeholder="Ask about RADIUS, Django models, MikroTik config, billing logic..."
          style={{ flex: 1, background: T.card, border: `1px solid ${T.border}`, borderRadius: 10, padding: "11px 14px", color: T.text, fontSize: 13, fontFamily: T.sans, outline: "none" }} />
        <Btn onClick={send}>{loading ? "…" : "Send"}</Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════
const ADMIN_NAV = [
  { key: "Dashboard", icon: "◉" },
  { key: "Customers", icon: "👥" },
  { key: "Franchises", icon: "🏪" },
  { key: "Plans", icon: "📋" },
  { key: "NAS & RADIUS", icon: "🔐" },
  { key: "Static IPs", icon: "🌐" },
  { key: "Billing", icon: "💳" },
  { key: "IPDR", icon: "📡" },
  { key: "AI Assistant", icon: "🤖" },
];
const FRANCHISE_NAV = [
  { key: "Dashboard", icon: "◉" },
  { key: "Customers", icon: "👥" },
  { key: "Billing", icon: "💳" },
  { key: "AI Assistant", icon: "🤖" },
];
const CUSTOMER_NAV = [
  { key: "My Account", icon: "👤" },
];

export default function App() {
  const [role, setRole] = useState("admin");
  const [page, setPage] = useState("Dashboard");
  const [sideOpen, setSideOpen] = useState(true);
  const franchise = role === "franchise" ? "FR-01" : null;

  const nav = role === "admin" ? ADMIN_NAV : role === "franchise" ? FRANCHISE_NAV : CUSTOMER_NAV;

  const render = () => {
    if (role === "customer") return <CustomerPortal />;
    switch (page) {
      case "Dashboard": return <Dashboard role={role} franchise={franchise} />;
      case "Customers": return <Customers role={role} franchise={franchise} />;
      case "Franchises": return <Franchises />;
      case "Plans": return <Plans />;
      case "NAS & RADIUS": return <NasRadius />;
      case "Static IPs": return <StaticIPs />;
      case "Billing": return <Billing />;
      case "IPDR": return <IPDR />;
      case "AI Assistant": return <AIAssist />;
      default: return <Dashboard role={role} franchise={franchise} />;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, fontFamily: T.sans, color: T.text, display: "flex", flexDirection: "column" }}>
      {/* Top bar */}
      <div style={{ height: 52, background: T.surface, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", padding: "0 20px", gap: 16, zIndex: 10, flexShrink: 0 }}>
        <button onClick={() => setSideOpen(p => !p)} style={{ background: "none", border: "none", color: T.textSub, fontSize: 18, cursor: "pointer", padding: 4 }}>☰</button>
        <div style={{ fontWeight: 800, fontSize: 15, color: T.accent, letterSpacing: 0.5, fontFamily: T.mono }}>◈ FTTH OSS/BSS</div>
        <div style={{ fontSize: 11, color: T.textMuted, fontFamily: T.mono, display: "none" }}>Gujarat</div>
        <div style={{ flex: 1 }} />
        {/* Role switcher */}
        <div style={{ display: "flex", gap: 4, background: T.bg, borderRadius: 8, padding: 3 }}>
          {["admin", "franchise", "customer"].map(r => (
            <button key={r} onClick={() => { setRole(r); setPage("Dashboard"); }}
              style={{ background: role === r ? T.card : "transparent", border: role === r ? `1px solid ${T.border}` : "1px solid transparent", borderRadius: 6, padding: "4px 12px", color: role === r ? T.text : T.textMuted, fontSize: 11, fontWeight: role === r ? 600 : 400, cursor: "pointer", textTransform: "capitalize" }}>
              {r}
            </button>
          ))}
        </div>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: T.accent + "30", border: `1px solid ${T.accent}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
          {role === "admin" ? "🔑" : role === "franchise" ? "🏪" : "👤"}
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Sidebar */}
        {sideOpen && (
          <div style={{ width: 220, background: T.surface, borderRight: `1px solid ${T.border}`, padding: "16px 10px", flexShrink: 0, overflowY: "auto" }}>
            <div style={{ fontSize: 10, color: T.textMuted, fontFamily: T.mono, padding: "0 8px", marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>
              {role === "admin" ? "ADMIN" : role === "franchise" ? FRANCHISES.find(f => f.id === franchise)?.city : "MY ACCOUNT"}
            </div>
            {nav.map(n => (
              <button key={n.key} onClick={() => setPage(n.key)}
                style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", background: page === n.key ? T.accent + "20" : "transparent", border: page === n.key ? `1px solid ${T.accent}40` : "1px solid transparent", borderRadius: 8, padding: "9px 12px", color: page === n.key ? T.text : T.textSub, fontSize: 13, fontWeight: page === n.key ? 600 : 400, cursor: "pointer", marginBottom: 2, textAlign: "left" }}>
                <span style={{ width: 18, textAlign: "center" }}>{n.icon}</span>
                {n.key}
              </button>
            ))}

            <div style={{ marginTop: 20, padding: "12px 12px", background: T.bg, borderRadius: 10, border: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 10, color: T.textMuted, fontFamily: T.mono, marginBottom: 8, textTransform: "uppercase" }}>Network</div>
              {[{ l: "BRAS", v: "202.47.112.226", c: T.green }, { l: "RADIUS", v: "10.10.10.10", c: T.green }, { l: "Sessions", v: "4,041", c: T.cyan }].map(({ l, v, c }) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 5, fontSize: 11 }}>
                  <span style={{ color: T.textMuted }}>{l}</span>
                  <span style={{ fontFamily: T.mono, color: c }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Main content */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          {render()}
        </div>
      </div>
    </div>
  );
}
