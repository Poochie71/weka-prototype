import { useState, useEffect } from "react";

const theme = {
  green: "#1B4332", greenMid: "#2D6A4F", greenLight: "#52B788",
  greenPale: "#D8F3DC", gold: "#D4A017", goldLight: "#F4C843",
  cream: "#FAF7F0", sand: "#E9E0CC", charcoal: "#1C1C1C",
  muted: "#6B7280", white: "#FFFFFF", danger: "#C0392B",
  blue: "#1A5276", bluePale: "#D6EAF8",
};

const initialVaults = [
  { id: 1, name: "School Fees", target: 150000, saved: 87400, emoji: "🎓", color: theme.greenMid, type: "personal" },
  { id: 2, name: "Emergency Fund", target: 50000, saved: 31200, emoji: "🛡️", color: theme.gold, type: "personal" },
  { id: 3, name: "Land", target: 500000, saved: 62000, emoji: "🌍", color: theme.greenLight, type: "personal" },
];

const chamaGroups = [
  {
    id: 1, name: "Westlands Chama", emoji: "🤝", target: 200000, saved: 134000,
    members: [
      { name: "Amara", avatar: "👩🏾", contributed: 28000 },
      { name: "Kioni", avatar: "👨🏿", contributed: 24000 },
      { name: "Zawadi", avatar: "👩🏽", contributed: 22000 },
      { name: "Baraka", avatar: "👨🏾", contributed: 18000 },
      { name: "Neema", avatar: "👩🏿", contributed: 42000 },
    ],
    nextContribution: "May 20", myContribution: 28000, frequency: "Monthly"
  },
  {
    id: 2, name: "Kikao cha Biashara", emoji: "💼", target: 500000, saved: 87500,
    members: [
      { name: "Amara", avatar: "👩🏾", contributed: 15000 },
      { name: "Jua", avatar: "👨🏾", contributed: 15000 },
      { name: "Mwangi", avatar: "👨🏿", contributed: 12500 },
      { name: "Fatuma", avatar: "👩🏽", contributed: 25000 },
      { name: "Ochieng", avatar: "👨🏾", contributed: 10000 },
      { name: "Wanjiru", avatar: "👩🏿", contributed: 10000 },
    ],
    nextContribution: "June 1", myContribution: 15000, frequency: "Monthly"
  }
];

const transactions = [
  { id: 1, desc: "Round-up • Naivas", amount: 14, date: "Today, 11:42 AM", vault: "Emergency Fund" },
  { id: 2, desc: "Manual save", amount: 500, date: "Today, 9:15 AM", vault: "School Fees" },
  { id: 3, desc: "Round-up • Uber", amount: 28, date: "Yesterday", vault: "School Fees" },
  { id: 4, desc: "Round-up • Java House", amount: 7, date: "Yesterday", vault: "Emergency Fund" },
  { id: 5, desc: "Chama contribution", amount: 5000, date: "Mon, May 12", vault: "Westlands Chama" },
  { id: 6, desc: "Manual save", amount: 2000, date: "Mon, May 12", vault: "Land" },
];

const formatKES = (n) => `KES ${n.toLocaleString()}`;

function ProgressRing({ pct, size = 64, stroke = 5, color }) {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={theme.sand} strokeWidth={stroke} />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 1s ease" }} />
    </svg>
  );
}

function AnimatedNumber({ value, prefix = "", suffix = "" }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = value / (1200 / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= value) { setDisplay(value); clearInterval(timer); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [value]);
  return <span>{prefix}{display.toLocaleString()}{suffix}</span>;
}

function CreditArc({ score }) {
  const pct = score / 850;
  const r = 70; const stroke = 10;
  const circ = Math.PI * r;
  const offset = circ - pct * circ;
  const color = score < 400 ? theme.danger : score < 600 ? theme.gold : theme.greenLight;
  const label = score < 400 ? "Building" : score < 600 ? "Fair" : score < 750 ? "Good" : "Excellent";
  return (
    <div style={{ position: "relative", width: 160, height: 90, margin: "0 auto" }}>
      <svg width={160} height={90} viewBox="0 0 160 90">
        <path d="M 10 80 A 70 70 0 0 1 150 80" fill="none" stroke={theme.sand} strokeWidth={stroke} strokeLinecap="round" />
        <path d="M 10 80 A 70 70 0 0 1 150 80" fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.2s ease" }} />
      </svg>
      <div style={{ position: "absolute", bottom: 0, left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
        <p style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: "'Playfair Display', serif", color }}>{score}</p>
        <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>{label}</p>
      </div>
    </div>
  );
}

export default function Weka() {
  const [screen, setScreen] = useState("onboarding");
  const [onboardingStep, setOnboardingStep] = useState(0);
  const [activeVault, setActiveVault] = useState(null);
  const [activeChama, setActiveChama] = useState(null);
  const [saveAmount, setSaveAmount] = useState("");
  const [saved, setSaved] = useState(false);
  const [vaultData, setVaultData] = useState(initialVaults);
  const [vaultsTab, setVaultsTab] = useState("personal");
  const [projYears, setProjYears] = useState(1);
  const streak = 14;
  const creditScore = 618;

  const totalSaved = vaultData.reduce((a, v) => a + v.saved, 0);
  const dailyYield = Math.floor(totalSaved * 0.000315);
  const ytdYield = Math.floor(totalSaved * 0.000315 * 135);
  const monthlyYield = Math.floor(totalSaved * (0.115 / 12));
  const maxLoan = Math.floor(totalSaved * 0.6);
  const projectedValue = Math.floor(totalSaved * Math.pow(1.115, projYears));
  const projectedGain = projectedValue - totalSaved;

  const handleSave = () => {
    const amt = parseInt(saveAmount);
    if (!amt || amt <= 0) return;
    setVaultData(prev => prev.map(v => v.id === activeVault.id ? { ...v, saved: v.saved + amt } : v));
    setSaved(true);
    setTimeout(() => { setSaved(false); setSaveAmount(""); setScreen("home"); }, 1800);
  };

  const BackBtn = ({ to }) => (
    <button onClick={() => setScreen(to)} style={{ position: "absolute", top: 52, left: 20, background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", color: theme.white, fontSize: 18 }}>←</button>
  );

  const NavBar = () => (
    <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 420, background: theme.white, borderTop: `1px solid ${theme.sand}`, display: "flex", justifyContent: "space-around", alignItems: "center", padding: "12px 0 20px", zIndex: 100 }}>
      {[{ id: "home", label: "Home", icon: "⌂" }, { id: "vaults", label: "Vaults", icon: "◈" }, { id: "activity", label: "Activity", icon: "≡" }, { id: "profile", label: "Profile", icon: "◯" }].map(tab => (
        <button key={tab.id} onClick={() => setScreen(tab.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, opacity: screen === tab.id ? 1 : 0.4, transition: "opacity 0.2s" }}>
          <span style={{ fontSize: 20, color: screen === tab.id ? theme.green : theme.muted }}>{tab.icon}</span>
          <span style={{ fontSize: 10, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, color: screen === tab.id ? theme.green : theme.muted, letterSpacing: "0.05em", textTransform: "uppercase" }}>{tab.label}</span>
        </button>
      ))}
    </div>
  );

  // ── HOME ──────────────────────────────────────────────
  const HomeScreen = () => (
    <div style={{ paddingBottom: 90 }}>
      <div style={{ background: `linear-gradient(145deg, ${theme.green} 0%, ${theme.greenMid} 100%)`, padding: "52px 24px 32px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.04)" }} />
        <div style={{ position: "absolute", top: 20, right: 20, width: 80, height: 80, borderRadius: "50%", background: "rgba(255,255,255,0.06)" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 28 }}>
          <div>
            <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, fontFamily: "'DM Sans', sans-serif", margin: 0, letterSpacing: "0.08em", textTransform: "uppercase" }}>Good morning</p>
            <h2 style={{ color: theme.white, fontSize: 22, fontFamily: "'Playfair Display', serif", margin: "4px 0 0", fontWeight: 600 }}>Amara</h2>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ background: theme.gold, borderRadius: 20, padding: "6px 12px", display: "flex", alignItems: "center", gap: 4 }}>
              <span style={{ fontSize: 14 }}>🔥</span>
              <span style={{ fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", color: theme.charcoal }}>{streak} days</span>
            </div>
            <div style={{ width: 42, height: 42, borderRadius: "50%", background: theme.goldLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, cursor: "pointer" }}>🔔</div>
          </div>
        </div>
        <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 20, padding: "20px 24px", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.15)" }}>
          <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, fontFamily: "'DM Sans', sans-serif", margin: "0 0 6px", letterSpacing: "0.1em", textTransform: "uppercase" }}>Total Savings</p>
          <h1 style={{ color: theme.white, fontSize: 36, fontFamily: "'Playfair Display', serif", margin: "0 0 16px", fontWeight: 700, letterSpacing: "-0.02em" }}>
            <AnimatedNumber value={totalSaved} prefix="KES " />
          </h1>
          <div style={{ display: "flex", gap: 20 }}>
            <div>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 11, margin: "0 0 2px", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Today's Yield</p>
              <p style={{ color: theme.goldLight, fontSize: 16, margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>+KES {dailyYield}</p>
            </div>
            <div>
              <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 11, margin: "0 0 2px", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Annual Rate</p>
              <p style={{ color: theme.goldLight, fontSize: 16, margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700 }}>11.5% p.a.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Yield transparency teaser */}
      <div style={{ padding: "14px 20px 0" }}>
        <div onClick={() => setScreen("yield")} style={{ background: `linear-gradient(135deg, ${theme.charcoal}, #2c2c2c)`, borderRadius: 16, padding: "14px 18px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: theme.white, fontFamily: "'DM Sans', sans-serif" }}>Your money is working</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "rgba(255,255,255,0.55)", fontFamily: "'DM Sans', sans-serif" }}>Kenya T-Bills · 11.5% p.a. · KES {ytdYield.toLocaleString()} earned YTD</p>
          </div>
          <span style={{ color: theme.goldLight, fontSize: 18 }}>›</span>
        </div>
      </div>

      {/* Round-up banner */}
      <div style={{ padding: "12px 20px 0" }}>
        <div style={{ background: theme.greenPale, borderRadius: 14, padding: "14px 18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ margin: 0, fontSize: 13, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: theme.green }}>Round-ups active</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: theme.greenMid, fontFamily: "'DM Sans', sans-serif" }}>KES 49 saved today from 3 transactions</p>
          </div>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: theme.greenLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>✓</div>
        </div>
      </div>

      {/* Personal vaults */}
      <div style={{ padding: "22px 20px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 18, color: theme.charcoal }}>Your Vaults</h3>
          <button onClick={() => setScreen("vaults")} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 13, color: theme.greenMid, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>See all</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {vaultData.map(vault => {
            const pct = Math.round((vault.saved / vault.target) * 100);
            return (
              <div key={vault.id} onClick={() => { setActiveVault(vault); setScreen("save"); }} style={{ background: theme.white, borderRadius: 18, padding: "14px 16px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", cursor: "pointer", border: `1px solid ${theme.sand}` }}>
                <div style={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}>
                  <ProgressRing pct={pct} size={56} color={vault.color} />
                  <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%,-50%)", fontSize: 18 }}>{vault.emoji}</div>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: theme.charcoal }}>{vault.name}</p>
                    <span style={{ fontSize: 12, fontWeight: 700, color: vault.color, fontFamily: "'DM Sans', sans-serif" }}>{pct}%</span>
                  </div>
                  <p style={{ margin: "2px 0 6px", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>{formatKES(vault.saved)} / {formatKES(vault.target)}</p>
                  <div style={{ background: theme.sand, borderRadius: 999, height: 4, overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: vault.color, borderRadius: 999 }} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chama teaser */}
      <div style={{ padding: "14px 20px 0" }}>
        <div onClick={() => { setScreen("vaults"); setVaultsTab("chama"); }} style={{ background: theme.white, borderRadius: 18, padding: "16px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", cursor: "pointer", border: `1px solid ${theme.sand}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: theme.charcoal }}>🤝 Chama Groups</p>
            <span style={{ fontSize: 12, color: theme.greenMid, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>2 active ›</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {chamaGroups.map(c => (
              <div key={c.id} style={{ flex: 1, background: theme.greenPale, borderRadius: 12, padding: "10px 12px" }}>
                <p style={{ margin: "0 0 2px", fontSize: 12, fontWeight: 700, color: theme.green, fontFamily: "'DM Sans', sans-serif" }}>{c.name}</p>
                <p style={{ margin: 0, fontSize: 11, color: theme.greenMid, fontFamily: "'DM Sans', sans-serif" }}>{c.members.length} members</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Credit teaser */}
      <div style={{ padding: "12px 20px 0" }}>
        <div onClick={() => setScreen("credit")} style={{ background: theme.white, borderRadius: 18, padding: "16px 18px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", cursor: "pointer", border: `1px solid ${theme.sand}`, display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: theme.bluePale, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>📊</div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14, color: theme.charcoal }}>Credit Readiness</p>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>Score: <span style={{ color: theme.greenLight, fontWeight: 700 }}>{creditScore}</span> · Good standing · {formatKES(maxLoan)} pre-approved</p>
          </div>
          <span style={{ color: theme.muted, fontSize: 18 }}>›</span>
        </div>
      </div>

      <div style={{ padding: "16px 20px 0" }}>
        <button onClick={() => { setActiveVault(vaultData[0]); setScreen("save"); }} style={{ width: "100%", padding: "16px", borderRadius: 16, background: `linear-gradient(135deg, ${theme.green}, ${theme.greenMid})`, border: "none", cursor: "pointer", color: theme.white, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 16, boxShadow: `0 4px 20px ${theme.green}44` }}>
          + Save Now
        </button>
      </div>
    </div>
  );

  // ── VAULTS ────────────────────────────────────────────
  const VaultsScreen = () => (
    <div style={{ paddingBottom: 90 }}>
      <div style={{ padding: "52px 24px 16px", background: theme.cream }}>
        <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 26, color: theme.charcoal }}>Vaults</h2>
        <div style={{ display: "flex", gap: 0, marginTop: 16, background: theme.sand, borderRadius: 12, padding: 4 }}>
          {["personal", "chama"].map(tab => (
            <button key={tab} onClick={() => setVaultsTab(tab)} style={{ flex: 1, padding: "10px", borderRadius: 9, border: "none", cursor: "pointer", background: vaultsTab === tab ? theme.white : "transparent", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 13, color: vaultsTab === tab ? theme.green : theme.muted, boxShadow: vaultsTab === tab ? "0 1px 6px rgba(0,0,0,0.08)" : "none", transition: "all 0.2s" }}>
              {tab === "chama" ? "🤝 Chama" : "◈ Personal"}
            </button>
          ))}
        </div>
      </div>

      {vaultsTab === "personal" ? (
        <div style={{ padding: "8px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
          {vaultData.map(vault => {
            const pct = Math.round((vault.saved / vault.target) * 100);
            return (
              <div key={vault.id} onClick={() => { setActiveVault(vault); setScreen("save"); }} style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", cursor: "pointer", border: `1px solid ${theme.sand}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: vault.color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{vault.emoji}</div>
                    <div>
                      <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 16, color: theme.charcoal }}>{vault.name}</p>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>Target: {formatKES(vault.target)}</p>
                    </div>
                  </div>
                  <span style={{ background: vault.color + "18", color: vault.color, fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", padding: "4px 10px", borderRadius: 999 }}>{pct}%</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <div>
                    <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Saved</p>
                    <p style={{ margin: "2px 0 0", fontSize: 18, fontWeight: 700, color: vault.color, fontFamily: "'DM Sans', sans-serif" }}>{formatKES(vault.saved)}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Remaining</p>
                    <p style={{ margin: "2px 0 0", fontSize: 18, fontWeight: 700, color: theme.charcoal, fontFamily: "'DM Sans', sans-serif" }}>{formatKES(vault.target - vault.saved)}</p>
                  </div>
                </div>
                <div style={{ background: theme.sand, borderRadius: 999, height: 6, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: vault.color, borderRadius: 999 }} />
                </div>
              </div>
            );
          })}
          <div style={{ borderRadius: 20, padding: "20px", border: `2px dashed ${theme.sand}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer", color: theme.muted }}>
            <span style={{ fontSize: 24 }}>+</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 15 }}>New Vault</span>
          </div>
        </div>
      ) : (
        <div style={{ padding: "8px 20px", display: "flex", flexDirection: "column", gap: 14 }}>
          {chamaGroups.map(chama => {
            const pct = Math.round((chama.saved / chama.target) * 100);
            return (
              <div key={chama.id} onClick={() => { setActiveChama(chama); setScreen("chama"); }} style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", cursor: "pointer", border: `1px solid ${theme.sand}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: theme.greenPale, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{chama.emoji}</div>
                    <div>
                      <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 16, color: theme.charcoal }}>{chama.name}</p>
                      <p style={{ margin: "2px 0 0", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>{chama.members.length} members · {chama.frequency}</p>
                    </div>
                  </div>
                  <span style={{ background: theme.greenPale, color: theme.green, fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", padding: "4px 10px", borderRadius: 999 }}>{pct}%</span>
                </div>
                <div style={{ display: "flex", marginBottom: 12 }}>
                  {chama.members.slice(0, 5).map((m, i) => (
                    <div key={i} style={{ width: 32, height: 32, borderRadius: "50%", background: theme.greenPale, border: `2px solid ${theme.white}`, marginLeft: i > 0 ? -8 : 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, zIndex: 5 - i }}>{m.avatar}</div>
                  ))}
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                  <div>
                    <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Pool</p>
                    <p style={{ margin: "2px 0 0", fontSize: 16, fontWeight: 700, color: theme.green, fontFamily: "'DM Sans', sans-serif" }}>{formatKES(chama.saved)}</p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Next contribution</p>
                    <p style={{ margin: "2px 0 0", fontSize: 16, fontWeight: 700, color: theme.charcoal, fontFamily: "'DM Sans', sans-serif" }}>{chama.nextContribution}</p>
                  </div>
                </div>
                <div style={{ background: theme.sand, borderRadius: 999, height: 6, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: theme.greenLight, borderRadius: 999 }} />
                </div>
              </div>
            );
          })}
          <div style={{ borderRadius: 20, padding: "20px", border: `2px dashed ${theme.sand}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: "pointer", color: theme.muted }}>
            <span style={{ fontSize: 24 }}>+</span>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 15 }}>Start a Chama</span>
          </div>
        </div>
      )}
    </div>
  );

  // ── CHAMA DETAIL ──────────────────────────────────────
  const ChamaScreen = () => {
    const chama = activeChama || chamaGroups[0];
    const pct = Math.round((chama.saved / chama.target) * 100);
    const myPct = Math.round((chama.myContribution / chama.saved) * 100);
    return (
      <div style={{ paddingBottom: 90 }}>
        <div style={{ background: `linear-gradient(145deg, ${theme.green}, ${theme.greenMid})`, padding: "52px 24px 28px", position: "relative" }}>
          <BackBtn to="vaults" />
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 44, marginBottom: 8 }}>{chama.emoji}</div>
            <h2 style={{ color: theme.white, fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px" }}>{chama.name}</h2>
            <p style={{ color: "rgba(255,255,255,0.65)", fontSize: 13, margin: 0, fontFamily: "'DM Sans', sans-serif" }}>{chama.members.length} members · {chama.frequency} contributions</p>
          </div>
        </div>
        <div style={{ padding: "20px" }}>
          <div style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
              <div>
                <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Group Pool</p>
                <p style={{ margin: "4px 0 0", fontSize: 26, fontWeight: 700, color: theme.green, fontFamily: "'Playfair Display', serif" }}>{formatKES(chama.saved)}</p>
              </div>
              <div style={{ textAlign: "right" }}>
                <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Target</p>
                <p style={{ margin: "4px 0 0", fontSize: 26, fontWeight: 700, color: theme.charcoal, fontFamily: "'Playfair Display', serif" }}>{formatKES(chama.target)}</p>
              </div>
            </div>
            <div style={{ background: theme.sand, borderRadius: 999, height: 8, overflow: "hidden", marginBottom: 8 }}>
              <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${theme.green}, ${theme.greenLight})`, borderRadius: 999 }} />
            </div>
            <p style={{ margin: 0, fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textAlign: "right" }}>{pct}% of goal</p>
          </div>

          <div style={{ background: theme.greenPale, borderRadius: 16, padding: "16px 18px", marginBottom: 14 }}>
            <p style={{ margin: "0 0 4px", fontSize: 12, color: theme.greenMid, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>My Contribution</p>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: theme.green, fontFamily: "'Playfair Display', serif" }}>{formatKES(chama.myContribution)}</p>
              <span style={{ fontSize: 13, color: theme.greenMid, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>{myPct}% of pool</span>
            </div>
          </div>

          <div style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <p style={{ margin: "0 0 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.charcoal }}>Member Leaderboard</p>
            {[...chama.members].sort((a, b) => b.contributed - a.contributed).map((m, i) => {
              const mPct = Math.round((m.contributed / chama.saved) * 100);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <span style={{ fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif", width: 16, textAlign: "center" }}>#{i + 1}</span>
                  <div style={{ width: 36, height: 36, borderRadius: "50%", background: theme.greenPale, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{m.avatar}</div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", color: m.name === "Amara" ? theme.green : theme.charcoal }}>{m.name}{m.name === "Amara" ? " (you)" : ""}</span>
                      <span style={{ fontSize: 13, fontFamily: "'DM Sans', sans-serif", color: theme.muted }}>{formatKES(m.contributed)}</span>
                    </div>
                    <div style={{ background: theme.sand, borderRadius: 999, height: 4, overflow: "hidden" }}>
                      <div style={{ width: `${mPct}%`, height: "100%", background: m.name === "Amara" ? theme.green : theme.greenLight, borderRadius: 999 }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          <button style={{ width: "100%", padding: "16px", borderRadius: 16, background: `linear-gradient(135deg, ${theme.green}, ${theme.greenMid})`, border: "none", cursor: "pointer", color: theme.white, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 16, boxShadow: `0 4px 20px ${theme.green}44` }}>
            Contribute Now
          </button>
        </div>
      </div>
    );
  };

  // ── YIELD TRANSPARENCY ────────────────────────────────
  const YieldScreen = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const barHeights = [30, 38, 44, 52, 72, 55, 58, 62, 65, 68, 70, 72];
    return (
      <div style={{ paddingBottom: 90 }}>
        <div style={{ background: `linear-gradient(145deg, ${theme.charcoal}, #2c2c2c)`, padding: "52px 24px 28px", position: "relative" }}>
          <BackBtn to="home" />
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 12, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 8px" }}>Your Money Is In</p>
            <h2 style={{ color: theme.white, fontFamily: "'Playfair Display', serif", fontSize: 24, margin: "0 0 4px" }}>Kenya T-Bills</h2>
            <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 13, margin: 0, fontFamily: "'DM Sans', sans-serif" }}>Backed by the Republic of Kenya</p>
          </div>
        </div>
        <div style={{ padding: "20px" }}>
          <div style={{ background: theme.charcoal, borderRadius: 20, padding: "20px", marginBottom: 14, display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            {[
              { label: "Annual Rate", value: "11.5%", sub: "p.a." },
              { label: "Today's Yield", value: `KES ${dailyYield}`, sub: "earned today" },
              { label: "YTD Earned", value: `KES ${ytdYield.toLocaleString()}`, sub: "this year" },
            ].map(item => (
              <div key={item.label} style={{ textAlign: "center" }}>
                <p style={{ margin: 0, fontSize: 10, color: "rgba(255,255,255,0.45)", fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.06em" }}>{item.label}</p>
                <p style={{ margin: "4px 0 2px", fontSize: 15, fontWeight: 700, color: theme.goldLight, fontFamily: "'DM Sans', sans-serif" }}>{item.value}</p>
                <p style={{ margin: 0, fontSize: 10, color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif" }}>{item.sub}</p>
              </div>
            ))}
          </div>

          {/* Monthly chart */}
          <div style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <p style={{ margin: "0 0 16px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.charcoal }}>Monthly Yield</p>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 80 }}>
              {months.map((m, i) => {
                const isActive = i === 4;
                const isFuture = i > 4;
                return (
                  <div key={m} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <div style={{ width: "100%", borderRadius: 4, background: isActive ? theme.gold : isFuture ? theme.sand : theme.greenLight, height: `${isFuture ? 20 : barHeights[i]}%`, transition: "height 0.8s ease", opacity: isFuture ? 0.4 : 1 }} />
                    <span style={{ fontSize: 8, color: isActive ? theme.gold : theme.muted, fontFamily: "'DM Sans', sans-serif", fontWeight: isActive ? 700 : 400 }}>{m}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 12, padding: "12px", background: theme.greenPale, borderRadius: 12 }}>
              <p style={{ margin: 0, fontSize: 13, color: theme.green, fontFamily: "'DM Sans', sans-serif" }}>May yield: <strong>KES {monthlyYield.toLocaleString()}</strong> · Accruing daily, credited monthly</p>
            </div>
          </div>

          {/* Growth projector */}
          <div style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <p style={{ margin: "0 0 16px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.charcoal }}>Growth Projector</p>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {[1, 2, 3, 5].map(y => (
                <button key={y} onClick={() => setProjYears(y)} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: `1.5px solid ${projYears === y ? theme.green : theme.sand}`, background: projYears === y ? theme.greenPale : theme.white, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 700, color: projYears === y ? theme.green : theme.muted }}>
                  {y}yr
                </button>
              ))}
            </div>
            <div style={{ textAlign: "center", padding: "16px", background: `linear-gradient(135deg, ${theme.green}11, ${theme.greenLight}22)`, borderRadius: 16 }}>
              <p style={{ margin: "0 0 4px", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>In {projYears} year{projYears > 1 ? "s" : ""} your savings become</p>
              <p style={{ margin: "0 0 4px", fontSize: 32, fontWeight: 700, color: theme.green, fontFamily: "'Playfair Display', serif" }}>{formatKES(projectedValue)}</p>
              <p style={{ margin: 0, fontSize: 13, color: theme.greenMid, fontFamily: "'DM Sans', sans-serif" }}>+{formatKES(projectedGain)} in yield</p>
            </div>
          </div>

          {/* Instrument info */}
          <div style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            <p style={{ margin: "0 0 14px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.charcoal }}>What are T-Bills?</p>
            {[
              { q: "Issued by", a: "Republic of Kenya · Central Bank" },
              { q: "Duration", a: "91-day rolling T-Bills" },
              { q: "Risk level", a: "Sovereign — lowest available" },
              { q: "Liquidity", a: "Withdraw in 3–5 business days" },
              { q: "Minimum", a: "KES 100 (Weka pools deposits)" },
            ].map(item => (
              <div key={item.q} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: `1px solid ${theme.sand}` }}>
                <span style={{ fontSize: 13, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>{item.q}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: theme.charcoal, fontFamily: "'DM Sans', sans-serif" }}>{item.a}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ── CREDIT READINESS ──────────────────────────────────
  const CreditScreen = () => {
    const factors = [
      { label: "Savings consistency", score: 82, detail: "14-day streak · 5 months active", positive: true },
      { label: "Vault progress", score: 74, detail: "3 active goals, avg 62% funded", positive: true },
      { label: "Chama participation", score: 88, detail: "2 groups, 100% on-time", positive: true },
      { label: "Savings tenure", score: 55, detail: "Build more history over time", positive: false },
      { label: "Round-up activity", score: 61, detail: "Active but volume can grow", positive: false },
    ];
    return (
      <div style={{ paddingBottom: 90 }}>
        <div style={{ background: `linear-gradient(145deg, ${theme.blue}, #1a3a5c)`, padding: "52px 24px 32px", position: "relative" }}>
          <BackBtn to="home" />
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 12, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.1em", margin: "0 0 20px", textAlign: "center" }}>Credit Readiness Score</p>
          <CreditArc score={creditScore} />
          <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 13, margin: "16px 0 0", textAlign: "center", fontFamily: "'DM Sans', sans-serif" }}>Based on your Weka saving behaviour</p>
        </div>
        <div style={{ padding: "20px" }}>
          <div style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <p style={{ margin: "0 0 6px", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Pre-approved limit</p>
            <p style={{ margin: "0 0 4px", fontSize: 28, fontWeight: 700, color: theme.blue, fontFamily: "'Playfair Display', serif" }}>{formatKES(maxLoan)}</p>
            <p style={{ margin: "0 0 16px", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>Based on 60% of total savings · 14% p.a. interest</p>
            <button style={{ width: "100%", padding: "14px", borderRadius: 12, background: `linear-gradient(135deg, ${theme.blue}, #1a3a5c)`, border: "none", cursor: "pointer", color: theme.white, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 14 }}>
              Apply for Credit
            </button>
          </div>

          <div style={{ background: theme.white, borderRadius: 20, padding: "20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14 }}>
            <p style={{ margin: "0 0 16px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.charcoal }}>What drives your score</p>
            {factors.map(f => (
              <div key={f.label} style={{ marginBottom: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ fontSize: 14 }}>{f.positive ? "✅" : "⏳"}</span>
                    <span style={{ fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif", color: theme.charcoal }}>{f.label}</span>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, fontFamily: "'DM Sans', sans-serif", color: f.positive ? theme.greenMid : theme.gold }}>{f.score}/100</span>
                </div>
                <div style={{ background: theme.sand, borderRadius: 999, height: 6, overflow: "hidden", marginBottom: 4 }}>
                  <div style={{ width: `${f.score}%`, height: "100%", background: f.positive ? theme.greenLight : theme.goldLight, borderRadius: 999 }} />
                </div>
                <p style={{ margin: 0, fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>{f.detail}</p>
              </div>
            ))}
          </div>

          <div style={{ background: theme.bluePale, borderRadius: 20, padding: "20px", border: `1px solid ${theme.blue}22` }}>
            <p style={{ margin: "0 0 12px", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.blue }}>Improve your score</p>
            {[
              "Save consistently for 3 more months to build tenure",
              "Increase round-up limit from KES 50 to KES 100",
              "Add a 4th vault to show goal diversity",
            ].map((tip, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 14, flexShrink: 0, color: theme.blue }}>→</span>
                <p style={{ margin: 0, fontSize: 13, color: theme.blue, fontFamily: "'DM Sans', sans-serif" }}>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ── ACTIVITY ──────────────────────────────────────────
  const ActivityScreen = () => (
    <div style={{ paddingBottom: 90 }}>
      <div style={{ padding: "52px 24px 20px", background: theme.cream }}>
        <h2 style={{ margin: 0, fontFamily: "'Playfair Display', serif", fontSize: 26, color: theme.charcoal }}>Activity</h2>
        <p style={{ margin: "6px 0 0", fontSize: 14, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>Every shilling accounted for</p>
      </div>
      <div style={{ padding: "8px 20px", display: "flex", flexDirection: "column", gap: 8 }}>
        {transactions.map(tx => (
          <div key={tx.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 16px", borderRadius: 14, background: theme.white, boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, flexShrink: 0, background: theme.greenPale, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
              {tx.desc.includes("Round-up") ? "↑" : tx.desc.includes("Chama") ? "🤝" : "💰"}
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 14, color: theme.charcoal }}>{tx.desc}</p>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>{tx.vault} · {tx.date}</p>
            </div>
            <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.green }}>+{tx.amount.toLocaleString()}</span>
          </div>
        ))}
      </div>
    </div>
  );

  // ── PROFILE ───────────────────────────────────────────
  const ProfileScreen = () => (
    <div style={{ paddingBottom: 90 }}>
      <div style={{ background: `linear-gradient(145deg, ${theme.green}, ${theme.greenMid})`, padding: "52px 24px 36px", textAlign: "center" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: theme.goldLight, margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>👤</div>
        <h2 style={{ color: theme.white, fontFamily: "'Playfair Display', serif", fontSize: 22, margin: "0 0 4px" }}>Amara Ochieng</h2>
        <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, margin: "0 0 12px", fontFamily: "'DM Sans', sans-serif" }}>Member since January 2025</p>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "rgba(255,255,255,0.15)", borderRadius: 20, padding: "6px 14px" }}>
          <span>🔥</span><span style={{ color: theme.goldLight, fontWeight: 700, fontSize: 13, fontFamily: "'DM Sans', sans-serif" }}>{streak}-day streak</span>
        </div>
      </div>
      <div style={{ padding: "20px" }}>
        {/* Credit score card */}
        <div onClick={() => setScreen("credit")} style={{ background: theme.white, borderRadius: 20, padding: "18px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", marginBottom: 14, cursor: "pointer", border: `1px solid ${theme.sand}` }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <p style={{ margin: 0, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 15, color: theme.charcoal }}>Credit Readiness</p>
            <span style={{ fontSize: 12, color: theme.blue, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>View details ›</span>
          </div>
          <div style={{ display: "flex", gap: 12, marginBottom: 8 }}>
            <div style={{ flex: 1, textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700, color: theme.greenLight, fontFamily: "'Playfair Display', serif" }}>{creditScore}</p>
              <p style={{ margin: 0, fontSize: 10, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase" }}>Score</p>
            </div>
            <div style={{ flex: 1, textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 24, fontWeight: 700, color: theme.blue, fontFamily: "'Playfair Display', serif" }}>{formatKES(maxLoan).replace("KES ", "")}</p>
              <p style={{ margin: 0, fontSize: 10, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase" }}>Pre-approved</p>
            </div>
          </div>
          <div style={{ background: theme.sand, borderRadius: 999, height: 6, overflow: "hidden" }}>
            <div style={{ width: `${(creditScore / 850) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${theme.greenLight}, ${theme.blue})`, borderRadius: 999 }} />
          </div>
        </div>

        {[
          { label: "Total Saved", value: formatKES(totalSaved), icon: "💼" },
          { label: "Yield Earned (YTD)", value: formatKES(ytdYield), icon: "📈" },
          { label: "Round-ups (this month)", value: "KES 312", icon: "🔄" },
          { label: "Chama Groups", value: `${chamaGroups.length} active`, icon: "🤝" },
        ].map(item => (
          <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px", borderRadius: 14, background: theme.white, marginBottom: 10, boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
            <span style={{ fontSize: 22 }}>{item.icon}</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.06em" }}>{item.label}</p>
              <p style={{ margin: "2px 0 0", fontWeight: 700, fontSize: 16, color: theme.charcoal, fontFamily: "'DM Sans', sans-serif" }}>{item.value}</p>
            </div>
          </div>
        ))}
        <div style={{ marginTop: 8 }}>
          {["Round-up Settings", "Linked M-Pesa", "Notifications", "Security", "Help"].map(item => (
            <div key={item} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px", borderRadius: 14, background: theme.white, marginBottom: 8, cursor: "pointer" }}>
              <span style={{ fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: 15, color: theme.charcoal }}>{item}</span>
              <span style={{ color: theme.muted }}>›</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ── SAVE ──────────────────────────────────────────────
  const SaveScreen = () => {
    const vault = activeVault || vaultData[0];
    const pct = Math.round((vault.saved / vault.target) * 100);
    return (
      <div style={{ paddingBottom: 90 }}>
        <div style={{ background: `linear-gradient(145deg, ${vault.color}, ${vault.color}cc)`, padding: "52px 24px 32px", position: "relative" }}>
          <button onClick={() => setScreen("home")} style={{ position: "absolute", top: 52, left: 20, background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", width: 36, height: 36, cursor: "pointer", color: theme.white, fontSize: 18 }}>←</button>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>{vault.emoji}</div>
            <h2 style={{ color: theme.white, fontFamily: "'Playfair Display', serif", fontSize: 24, margin: "0 0 6px" }}>{vault.name}</h2>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, margin: 0, fontFamily: "'DM Sans', sans-serif" }}>{pct}% of goal reached</p>
          </div>
        </div>
        <div style={{ padding: "24px 20px" }}>
          {saved ? (
            <div style={{ textAlign: "center", padding: "48px 24px", animation: "fadeIn 0.3s ease" }}>
              <div style={{ fontSize: 64, marginBottom: 16 }}>✅</div>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, color: theme.green, margin: "0 0 8px" }}>Saved!</h3>
              <p style={{ color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>KES {parseInt(saveAmount).toLocaleString()} added to {vault.name}</p>
            </div>
          ) : (
            <>
              <div style={{ background: theme.white, borderRadius: 20, padding: "24px", boxShadow: "0 2px 16px rgba(0,0,0,0.07)", marginBottom: 16 }}>
                <p style={{ margin: "0 0 6px", fontSize: 12, color: theme.muted, fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase", letterSpacing: "0.08em" }}>Current Balance</p>
                <p style={{ margin: "0 0 20px", fontSize: 28, fontWeight: 700, color: vault.color, fontFamily: "'Playfair Display', serif" }}>{formatKES(vault.saved)}</p>
                <div style={{ background: theme.sand, borderRadius: 999, height: 8, overflow: "hidden", marginBottom: 8 }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: vault.color, borderRadius: 999 }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>KES 0</span>
                  <span style={{ fontSize: 11, color: theme.muted, fontFamily: "'DM Sans', sans-serif" }}>{formatKES(vault.target)}</span>
                </div>
              </div>
              <div style={{ background: theme.white, borderRadius: 20, padding: "24px", boxShadow: "0 2px 16px rgba(0,0,0,0.07)", marginBottom: 16 }}>
                <p style={{ margin: "0 0 12px", fontSize: 13, color: theme.charcoal, fontFamily: "'DM Sans', sans-serif", fontWeight: 600 }}>Amount to save (KES)</p>
                <input type="number" value={saveAmount} onChange={e => setSaveAmount(e.target.value)} placeholder="0"
                  style={{ width: "100%", padding: "16px 0", fontSize: 36, fontFamily: "'Playfair Display', serif", fontWeight: 700, border: "none", borderBottom: `2px solid ${vault.color}`, outline: "none", color: theme.charcoal, background: "transparent", boxSizing: "border-box" }} />
                <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                  {[500, 1000, 2000, 5000].map(amt => (
                    <button key={amt} onClick={() => setSaveAmount(String(amt))} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: `1.5px solid ${saveAmount == amt ? vault.color : theme.sand}`, background: saveAmount == amt ? vault.color + "18" : theme.white, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600, color: saveAmount == amt ? vault.color : theme.muted }}>
                      {amt >= 1000 ? `${amt / 1000}k` : amt}
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={handleSave} style={{ width: "100%", padding: "18px", borderRadius: 16, background: saveAmount ? `linear-gradient(135deg, ${vault.color}, ${vault.color}cc)` : theme.sand, border: "none", cursor: saveAmount ? "pointer" : "not-allowed", color: saveAmount ? theme.white : theme.muted, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 16, transition: "all 0.2s", boxShadow: saveAmount ? `0 4px 20px ${vault.color}44` : "none" }}>
                Save to {vault.name}
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  // ── ONBOARDING ────────────────────────────────────────
  const onboardingPanels = [
    {
      icon: "🇰🇪",
      badge: "PROTOTYPE — HOW THIS WILL WORK",
      title: "Your savings.\nBacked by Kenya.",
      body: "Weka will place your savings into Kenya Government T-Bills — not held by Weka, held by the Republic of Kenya. We will never commingle your funds with operating capital.",
      sub: "The same instruments the Central Bank of Kenya uses to manage sovereign debt.",
      bg: theme.green,
    },
    {
      icon: "📈",
      badge: "PROTOTYPE — HOW THIS WILL WORK",
      title: "How your\nmoney grows.",
      body: "Your deposits will be pooled through a licensed Kenyan money market fund and invested in 91-day T-Bills. Yield accrues daily. Withdrawals processed in 3 to 5 business days.",
      sub: "No hidden lock-in periods. Your money remains accessible.",
      bg: theme.charcoal,
    },
    {
      icon: "🛡️",
      badge: "PROTOTYPE — HOW THIS WILL WORK",
      title: "Who protects\nyour money.",
      body: "Weka will operate under the oversight of the Capital Markets Authority of Kenya. A regulated partner — not Weka — will hold your deposits.",
      sub: "We are currently securing our regulatory partnership. We will not launch without it.",
      bg: theme.blue,
    },
  ];

  const OnboardingScreen = () => {
    const panel = onboardingPanels[onboardingStep];
    const isLast = onboardingStep === onboardingPanels.length - 1;
    return (
      <div style={{ minHeight: "100vh", background: panel.bg, display: "flex", flexDirection: "column", animation: "fadeIn 0.4s ease" }}>
        {/* Badge */}
        <div style={{ padding: "52px 24px 0", display: "flex", justifyContent: "center" }}>
          <div style={{ background: "rgba(255,255,255,0.12)", borderRadius: 20, padding: "6px 14px" }}>
            <p style={{ margin: 0, fontSize: 9, color: "rgba(255,255,255,0.7)", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>{panel.badge}</p>
          </div>
        </div>

        {/* Icon */}
        <div style={{ display: "flex", justifyContent: "center", padding: "32px 24px 0" }}>
          <div style={{ width: 100, height: 100, borderRadius: "50%", background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 48, border: "2px solid rgba(255,255,255,0.15)" }}>
            {panel.icon}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, padding: "32px 28px 0" }}>
          <h1 style={{ color: theme.white, fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, margin: "0 0 20px", lineHeight: 1.2, whiteSpace: "pre-line" }}>{panel.title}</h1>
          <p style={{ color: "rgba(255,255,255,0.85)", fontFamily: "'DM Sans', sans-serif", fontSize: 16, lineHeight: 1.6, margin: "0 0 20px" }}>{panel.body}</p>
          <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: 12, padding: "14px 16px", borderLeft: `3px solid rgba(255,255,255,0.3)` }}>
            <p style={{ color: "rgba(255,255,255,0.6)", fontFamily: "'DM Sans', sans-serif", fontSize: 13, lineHeight: 1.5, margin: 0, fontStyle: "italic" }}>{panel.sub}</p>
          </div>
        </div>

        {/* Progress dots */}
        <div style={{ display: "flex", justifyContent: "center", gap: 8, padding: "32px 0 16px" }}>
          {onboardingPanels.map((_, i) => (
            <div key={i} style={{ width: i === onboardingStep ? 24 : 8, height: 8, borderRadius: 999, background: i === onboardingStep ? theme.goldLight : "rgba(255,255,255,0.25)", transition: "all 0.3s ease" }} />
          ))}
        </div>

        {/* Buttons */}
        <div style={{ padding: "0 24px 48px", display: "flex", flexDirection: "column", gap: 10 }}>
          <button
            onClick={() => isLast ? setScreen("home") : setOnboardingStep(s => s + 1)}
            style={{ width: "100%", padding: "18px", borderRadius: 16, background: theme.goldLight, border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 700, fontSize: 16, color: theme.charcoal, boxShadow: `0 4px 20px rgba(0,0,0,0.2)` }}>
            {isLast ? "View the Prototype" : "Next"}
          </button>
          {!isLast && (
            <button
              onClick={() => setScreen("home")}
              style={{ width: "100%", padding: "14px", borderRadius: 16, background: "transparent", border: "none", cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: 14, color: "rgba(255,255,255,0.5)" }}>
              Skip to prototype
            </button>
          )}
        </div>
      </div>
    );
  };

  const screens = { home: HomeScreen, vaults: VaultsScreen, activity: ActivityScreen, profile: ProfileScreen, save: SaveScreen, yield: YieldScreen, credit: CreditScreen, chama: ChamaScreen, onboarding: OnboardingScreen };
  const CurrentScreen = screens[screen] || HomeScreen;
  const hideNav = ["save", "yield", "credit", "chama", "onboarding"].includes(screen);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
        body { margin: 0; background: #f0ede8; }
        input[type=number]::-webkit-outer-spin-button, input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
      `}</style>
      <div style={{ maxWidth: 420, margin: "0 auto", minHeight: "100vh", background: theme.cream, position: "relative", fontFamily: "'DM Sans', sans-serif", boxShadow: "0 0 60px rgba(0,0,0,0.15)" }}>
        <CurrentScreen />
        {!hideNav && <NavBar />}
      </div>
    </>
  );
}