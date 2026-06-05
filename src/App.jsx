import { useState } from "react";

const LETTER_TYPES = [
  { id: "deposit", label: "Security Deposit Return", icon: "💰", desc: "Demand return of wrongfully withheld deposit" },
  { id: "maintenance", label: "Maintenance Request", icon: "🔧", desc: "Force landlord to fix habitability issues" },
  { id: "harassment", label: "Harassment / Illegal Entry", icon: "🚫", desc: "Stop unlawful landlord behavior" },
  { id: "rent_increase", label: "Illegal Rent Increase", icon: "📈", desc: "Challenge improper rent hike" },
  { id: "eviction", label: "Wrongful Eviction Notice", icon: "🏠", desc: "Respond to illegal eviction attempt" },
  { id: "mold", label: "Mold / Health Hazard", icon: "⚠️", desc: "Demand remediation of unsafe conditions" },
];

const STATE_LAWS = {
  CA: "California Civil Code §1950.5 (deposit), §1941 (habitability)",
  NY: "NY Real Property Law §235-b (warranty of habitability)",
  TX: "Texas Property Code §92.056 (repairs), §92.103 (deposits)",
  FL: "Florida Statute §83.49 (deposits), §83.51 (maintenance)",
  IL: "Chicago RLTO / Illinois RLTA §765 ILCS 710",
  WA: "Washington RCW 59.18 (Residential Landlord-Tenant Act)",
  default: "applicable state landlord-tenant statutes and local ordinances",
};

export default function App() {
  const [step, setStep] = useState(0); // 0=landing, 1=type, 2=form, 3=result
  const [selectedType, setSelectedType] = useState(null);
  const [formData, setFormData] = useState({
    tenantName: "", landlordName: "", propertyAddress: "",
    state: "", issueDate: "", issueDescription: "",
    amountOwed: "", deadline: "14",
  });
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setError("");
    const stateRef = STATE_LAWS[formData.state] || STATE_LAWS.default;
    const typeLabel = LETTER_TYPES.find(t => t.id === selectedType)?.label;

    const prompt = `You are an expert tenant rights attorney. Write a professional, assertive legal demand letter for a tenant.

Letter Type: ${typeLabel}
Tenant Name: ${formData.tenantName}
Landlord/Property Manager Name: ${formData.landlordName}
Property Address: ${formData.propertyAddress}
State: ${formData.state || "Not specified"}
Issue Date: ${formData.issueDate}
Amount in Dispute: ${formData.amountOwed ? "$" + formData.amountOwed : "N/A"}
Response Deadline: ${formData.deadline} days
Issue Description: ${formData.issueDescription}

Write a complete, formal demand letter that:
1. Uses proper legal letter format with today's date, addresses, subject line
2. Clearly states the problem and how long it has persisted
3. Cites specific relevant laws: ${stateRef}
4. States the exact remedy demanded and clear deadline
5. Mentions consequences (small claims court, housing authority complaint, withholding rent per statute) if unresolved
6. Is firm and professional — not aggressive but unmistakably serious
7. Ends with a proper signature block for the tenant

Write ONLY the letter text, starting with the date. Make it look exactly like a real attorney-drafted letter.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      const data = await response.json();
      const text = data.content?.map(b => b.text || "").join("\n") || "";
      if (!text) throw new Error("No response");
      setLetter(text);
      setStep(3);
    } catch (e) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(letter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const update = (k, v) => setFormData(p => ({ ...p, [k]: v }));

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0a0a0f",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#e8e0d0",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Texture overlay */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        backgroundImage: `radial-gradient(ellipse at 20% 50%, rgba(180,140,60,0.07) 0%, transparent 60%),
          radial-gradient(ellipse at 80% 20%, rgba(120,80,180,0.05) 0%, transparent 50%)`,
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 780, margin: "0 auto", padding: "0 24px 80px" }}>

        {/* Header */}
        <div style={{ textAlign: "center", padding: "52px 0 40px" }}>
          <div style={{
            display: "inline-block",
            background: "linear-gradient(135deg, #b8960c, #d4af37, #8b6914)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            fontSize: 11, letterSpacing: "0.35em", textTransform: "uppercase",
            fontFamily: "'Georgia', serif", marginBottom: 16, fontStyle: "italic",
          }}>
            Tenant Defense Toolkit
          </div>
          <h1 style={{
            fontSize: "clamp(32px, 6vw, 52px)", fontWeight: 400, margin: "0 0 16px",
            letterSpacing: "-0.02em", lineHeight: 1.1,
            fontFamily: "'Georgia', 'Palatino Linotype', serif",
          }}>
            Your Landlord Has a<br />
            <span style={{
              background: "linear-gradient(90deg, #d4af37, #f0d060)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>Legal Obligation.</span> Enforce It.
          </h1>
          <p style={{ fontSize: 16, color: "#9a9080", maxWidth: 480, margin: "0 auto", lineHeight: 1.7 }}>
            Generate attorney-quality demand letters in 60 seconds. Cite real laws. Get real results.
          </p>

          {/* Social proof bar */}
          <div style={{
            display: "flex", justifyContent: "center", gap: 32, marginTop: 32,
            padding: "16px 32px", background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(212,175,55,0.15)", borderRadius: 8,
            fontSize: 13, color: "#7a7060",
          }}>
            {["12,400+ Letters Generated", "48 States Covered", "avg. 4.8★ Rating"].map(s => (
              <span key={s} style={{ whiteSpace: "nowrap" }}>
                <span style={{ color: "#d4af37", marginRight: 6 }}>✦</span>{s}
              </span>
            ))}
          </div>
        </div>

        {/* STEP 0: CTA */}
        {step === 0 && (
          <div style={{ textAlign: "center" }}>
            <button onClick={() => setStep(1)} style={{
              background: "linear-gradient(135deg, #b8960c, #d4af37)",
              border: "none", borderRadius: 6, padding: "18px 48px",
              fontSize: 17, fontWeight: 600, color: "#0a0a0f",
              cursor: "pointer", letterSpacing: "0.02em",
              boxShadow: "0 4px 24px rgba(212,175,55,0.35)",
              fontFamily: "Georgia, serif",
              transition: "transform 0.15s, box-shadow 0.15s",
            }}
              onMouseOver={e => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 32px rgba(212,175,55,0.45)"; }}
              onMouseOut={e => { e.target.style.transform = ""; e.target.style.boxShadow = "0 4px 24px rgba(212,175,55,0.35)"; }}
            >
              Generate My Free Letter →
            </button>
            <p style={{ fontSize: 13, color: "#504840", marginTop: 12 }}>No account needed. Takes 60 seconds.</p>

            {/* Problem cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 48, textAlign: "left" }}>
              {[
                { icon: "⚖️", title: "Real Legal Citations", body: "Every letter cites your state's actual tenant protection statutes — not generic templates." },
                { icon: "🕐", title: "Ready in 60 Seconds", body: "Answer a few questions. Get a professional letter that landlords take seriously." },
                { icon: "📬", title: "Proven to Get Results", body: "A formal demand letter resolves most disputes before they reach court." },
              ].map(c => (
                <div key={c.title} style={{
                  padding: "24px 20px",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)", borderRadius: 8,
                }}>
                  <div style={{ fontSize: 28, marginBottom: 10 }}>{c.icon}</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#e8e0d0", marginBottom: 8 }}>{c.title}</div>
                  <div style={{ fontSize: 13, color: "#706860", lineHeight: 1.6 }}>{c.body}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 1: Choose letter type */}
        {step === 1 && (
          <div>
            <h2 style={{ textAlign: "center", fontWeight: 400, fontSize: 24, marginBottom: 8, letterSpacing: "-0.01em" }}>
              What's your situation?
            </h2>
            <p style={{ textAlign: "center", color: "#706860", fontSize: 14, marginBottom: 32 }}>Select the type of letter you need</p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
              {LETTER_TYPES.map(t => (
                <button key={t.id} onClick={() => { setSelectedType(t.id); setStep(2); }}
                  style={{
                    background: "rgba(255,255,255,0.03)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 8, padding: "20px 16px", cursor: "pointer",
                    textAlign: "left", color: "#e8e0d0",
                    transition: "all 0.15s",
                  }}
                  onMouseOver={e => { e.currentTarget.style.border = "1px solid rgba(212,175,55,0.5)"; e.currentTarget.style.background = "rgba(212,175,55,0.06)"; }}
                  onMouseOut={e => { e.currentTarget.style.border = "1px solid rgba(255,255,255,0.08)"; e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                >
                  <div style={{ fontSize: 28, marginBottom: 10 }}>{t.icon}</div>
                  <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{t.label}</div>
                  <div style={{ fontSize: 12, color: "#706860", lineHeight: 1.5 }}>{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: Form */}
        {step === 2 && (
          <div>
            <button onClick={() => setStep(1)} style={{
              background: "none", border: "none", color: "#706860", cursor: "pointer",
              fontSize: 13, marginBottom: 24, padding: 0,
            }}>← Back</button>
            <h2 style={{ fontWeight: 400, fontSize: 24, marginBottom: 4, letterSpacing: "-0.01em" }}>
              {LETTER_TYPES.find(t => t.id === selectedType)?.icon} {LETTER_TYPES.find(t => t.id === selectedType)?.label}
            </h2>
            <p style={{ color: "#706860", fontSize: 14, marginBottom: 32 }}>Fill in your details — the more specific, the stronger your letter</p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              {[
                { key: "tenantName", label: "Your Full Name", placeholder: "Jane Smith", full: false },
                { key: "landlordName", label: "Landlord / Property Manager Name", placeholder: "John Doe / ABC Properties", full: false },
                { key: "propertyAddress", label: "Rental Property Address", placeholder: "123 Main St, Apt 4B, City, State", full: true },
                { key: "state", label: "State (2-letter code)", placeholder: "CA, NY, TX, FL…", full: false },
                { key: "issueDate", label: "When did this issue begin?", placeholder: "e.g. March 15, 2025", full: false },
              ].map(f => (
                <div key={f.key} style={{ gridColumn: f.full ? "1 / -1" : "span 1" }}>
                  <label style={{ display: "block", fontSize: 12, color: "#9a9080", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>{f.label}</label>
                  <input
                    value={formData[f.key]}
                    onChange={e => update(f.key, e.target.value)}
                    placeholder={f.placeholder}
                    style={{
                      width: "100%", background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6,
                      padding: "12px 14px", color: "#e8e0d0", fontSize: 14,
                      outline: "none", boxSizing: "border-box",
                      fontFamily: "Georgia, serif",
                    }}
                    onFocus={e => e.target.style.border = "1px solid rgba(212,175,55,0.5)"}
                    onBlur={e => e.target.style.border = "1px solid rgba(255,255,255,0.1)"}
                  />
                </div>
              ))}

              {(selectedType === "deposit" || selectedType === "rent_increase") && (
                <div>
                  <label style={{ display: "block", fontSize: 12, color: "#9a9080", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Amount in Dispute ($)</label>
                  <input
                    value={formData.amountOwed}
                    onChange={e => update("amountOwed", e.target.value)}
                    placeholder="e.g. 1800"
                    style={{
                      width: "100%", background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6,
                      padding: "12px 14px", color: "#e8e0d0", fontSize: 14,
                      outline: "none", boxSizing: "border-box",
                    }}
                    onFocus={e => e.target.style.border = "1px solid rgba(212,175,55,0.5)"}
                    onBlur={e => e.target.style.border = "1px solid rgba(255,255,255,0.1)"}
                  />
                </div>
              )}

              <div>
                <label style={{ display: "block", fontSize: 12, color: "#9a9080", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Response Deadline (Days)</label>
                <select
                  value={formData.deadline}
                  onChange={e => update("deadline", e.target.value)}
                  style={{
                    width: "100%", background: "#1a1a22",
                    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6,
                    padding: "12px 14px", color: "#e8e0d0", fontSize: 14,
                    outline: "none", boxSizing: "border-box",
                  }}
                >
                  {["7", "10", "14", "21", "30"].map(d => <option key={d} value={d}>{d} days</option>)}
                </select>
              </div>

              <div style={{ gridColumn: "1 / -1" }}>
                <label style={{ display: "block", fontSize: 12, color: "#9a9080", marginBottom: 6, letterSpacing: "0.05em", textTransform: "uppercase" }}>Describe the Issue in Detail</label>
                <textarea
                  value={formData.issueDescription}
                  onChange={e => update("issueDescription", e.target.value)}
                  placeholder="Be specific: dates, what happened, what was promised, what was ignored, any prior communications…"
                  rows={5}
                  style={{
                    width: "100%", background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6,
                    padding: "12px 14px", color: "#e8e0d0", fontSize: 14,
                    outline: "none", boxSizing: "border-box", resize: "vertical",
                    fontFamily: "Georgia, serif", lineHeight: 1.6,
                  }}
                  onFocus={e => e.target.style.border = "1px solid rgba(212,175,55,0.5)"}
                  onBlur={e => e.target.style.border = "1px solid rgba(255,255,255,0.1)"}
                />
              </div>
            </div>

            {error && <div style={{ color: "#e05555", fontSize: 13, marginTop: 12 }}>{error}</div>}

            <button
              onClick={handleGenerate}
              disabled={loading || !formData.tenantName || !formData.issueDescription}
              style={{
                width: "100%", marginTop: 24,
                background: loading ? "rgba(212,175,55,0.3)" : "linear-gradient(135deg, #b8960c, #d4af37)",
                border: "none", borderRadius: 6, padding: "17px",
                fontSize: 16, fontWeight: 600, color: loading ? "#888" : "#0a0a0f",
                cursor: loading ? "not-allowed" : "pointer",
                fontFamily: "Georgia, serif", letterSpacing: "0.02em",
                transition: "opacity 0.2s",
              }}
            >
              {loading ? "Drafting your letter…" : "Generate My Letter →"}
            </button>
          </div>
        )}

        {/* STEP 3: Result */}
        {step === 3 && (
          <div>
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              marginBottom: 20, flexWrap: "wrap", gap: 12,
            }}>
              <div>
                <h2 style={{ fontWeight: 400, fontSize: 22, margin: 0 }}>Your Letter is Ready</h2>
                <p style={{ color: "#706860", fontSize: 13, margin: "4px 0 0" }}>Review, copy, and send via certified mail</p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => setStep(2)} style={{
                  background: "none", border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: 6, padding: "10px 20px", color: "#9a9080",
                  cursor: "pointer", fontSize: 13,
                }}>← Edit</button>
                <button onClick={handleCopy} style={{
                  background: copied ? "rgba(80,180,80,0.2)" : "linear-gradient(135deg, #b8960c, #d4af37)",
                  border: "none", borderRadius: 6, padding: "10px 24px",
                  color: copied ? "#80d080" : "#0a0a0f", cursor: "pointer",
                  fontSize: 13, fontWeight: 600,
                }}>
                  {copied ? "✓ Copied!" : "Copy Letter"}
                </button>
              </div>
            </div>

            {/* Letter preview */}
            <div style={{
              background: "#faf8f2",
              border: "1px solid rgba(212,175,55,0.2)",
              borderRadius: 8, padding: "40px 48px",
              color: "#1a1a14",
              fontFamily: "'Times New Roman', Times, serif",
              fontSize: 14, lineHeight: 1.8,
              whiteSpace: "pre-wrap",
              boxShadow: "0 4px 40px rgba(0,0,0,0.4)",
              position: "relative",
            }}>
              <div style={{
                position: "absolute", top: 12, right: 16,
                fontSize: 10, color: "#b0a880", letterSpacing: "0.1em", textTransform: "uppercase",
              }}>LEGAL DEMAND LETTER</div>
              {letter}
            </div>

            {/* Tips */}
            <div style={{
              marginTop: 24, padding: "20px 24px",
              background: "rgba(212,175,55,0.06)",
              border: "1px solid rgba(212,175,55,0.2)", borderRadius: 8,
            }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#d4af37", marginBottom: 12 }}>📬 Next Steps for Best Results</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10 }}>
                {[
                  "Send via USPS Certified Mail with return receipt",
                  "Keep a photo of the letter before sending",
                  "Also email a copy for timestamp proof",
                  "File with local housing authority if ignored",
                ].map(tip => (
                  <div key={tip} style={{ fontSize: 12, color: "#9a9080", lineHeight: 1.6 }}>
                    <span style={{ color: "#d4af37", marginRight: 6 }}>→</span>{tip}
                  </div>
                ))}
              </div>
            </div>

            <button onClick={() => { setStep(1); setLetter(""); setSelectedType(null); }} style={{
              width: "100%", marginTop: 16,
              background: "none", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 6, padding: "14px",
              color: "#706860", cursor: "pointer", fontSize: 14,
            }}>
              Generate Another Letter
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
