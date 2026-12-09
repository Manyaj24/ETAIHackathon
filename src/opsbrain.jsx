import React, { useState, useMemo } from "react";
import {
    Database, Network, Wrench, ShieldCheck, BookOpen, Search,
    MessageSquareText, Send, AlertTriangle, FileText, X,
    CircuitBoard, Gauge, FlaskConical
} from "lucide-react";

const FONT_BLOCK = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
  .ob-blink { animation: ob-blink 1.3s ease-in-out infinite; }
  @keyframes ob-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
  .ob-sweep { animation: ob-sweep 1.5s ease-in-out infinite; }
  @keyframes ob-sweep { 0% { transform: translateX(-100%); } 100% { transform: translateX(420%); } }
  .ob-scroll::-webkit-scrollbar { width: 6px; }
  .ob-scroll::-webkit-scrollbar-thumb { background: #2c4a6e; border-radius: 3px; }
`;
const T = {
    bg: "#0a2038",
    panel: "#0d2844",
    panelLine: "#1e3d5c",
    grid: "#123354",
    text: "#e8eef5",
    textDim: "#7f95b3",
    cyan: "#5ec8d8",
    cyanDim: "#3a8f9e",
    orange: "#f2621f",
    orangeDim: "#c94f18",
    green: "#5fbf7f",
    red: "#e2564f",
};
// Sample data used in the prototype
const EQUIPMENT = [
    { id: "P-101", label: "Feed pump P-101", kind: "pump" },
    { id: "P-102", label: "Feed pump P-102", kind: "pump" },
    { id: "V-201", label: "Separator vessel V-201", kind: "vessel" },
    { id: "T-301", label: "Storage tank T-301", kind: "tank" },
    { id: "C-401", label: "Compressor C-401", kind: "compressor" },
];
const PERSONNEL = [
    { id: "R.Menon", label: "R. Menon — Maintenance lead" },
    { id: "A.Fernandes", label: "A. Fernandes — Shift engineer" },
    { id: "S.Kulkarni", label: "S. Kulkarni — Safety officer" },
];
const REGULATIONS = [
    { id: "OISD-105", label: "OISD-STD-105 — Rotating equipment safety" },
    { id: "FA-21", label: "Factory Act Sec. 21 — Pressure vessels" },
    { id: "PESO-7", label: "PESO Rule 7 — Flammable liquid storage" },
];
const COMPLIANCE_SCENARIOS = [
    {
        id: "pump-safety",
        label: "P-101 — Rotating Equipment Safety",
        equipment: "P-101",
        regulation: "OISD-105"
    },
    {
        id: "vessel-safety",
        label: "V-201 — Pressure Vessel Compliance",
        equipment: "V-201",
        regulation: "FA-21"
    },
    {
        id: "tank-safety",
        label: "T-301 — Flammable Storage Compliance",
        equipment: "T-301",
        regulation: "PESO-7"
    }
];
const DOCUMENTS = [
    {
        id: "PID-101", type: "P&ID", title: "P&ID — Feed pump skid P-101 / P-102",
        date: "2019-04-11", equipment: ["P-101", "P-102"], personnel: [], regulations: ["OISD-105"],
        text: `Drawing set for the duty/standby feed pump skid. P-101 (duty) and P-102 (standby) are horizontal centrifugal pumps, each rated for 185 m3/h at 62m head, driven by 75kW motors on a common baseplate. Suction is drawn from tank T-301 through a common header with isolation valves upstream of each pump. Discharge lines rejoin downstream of non-return valves before feeding separator vessel V-201. Local pressure gauges are fitted on suction and discharge of each pump; vibration monitoring pads are fitted on both bearing housings per OISD-STD-105 guidance for rotating equipment. Auto-changeover to standby is not implemented — changeover is manual per SOP-114.`,
    },
    {
        id: "SOP-114", type: "SOP", title: "SOP-114 — Feed pump startup, shutdown and changeover",
        date: "2021-02-02", equipment: ["P-101", "P-102"], personnel: [], regulations: ["OISD-105"],
        text: `Standard operating procedure for starting, stopping and changing over feed pumps P-101/P-102. Before startup, confirm suction valve fully open and discharge valve cracked open, verify tank T-301 level above 20 percent, and check bearing housing temperature is within ambient plus 15 degrees C. Vibration readings must be logged at startup and again after 30 minutes of steady running; readings above 7.1 mm/s RMS require the pump to be tripped and referred to maintenance per OISD-STD-105 alarm thresholds. Changeover to standby pump must not be performed with both pumps running simultaneously for more than five minutes. Any startup following a trip on high vibration requires sign-off from the maintenance lead before the pump is returned to service.`,
    },
    {
        id: "WO-2291", type: "Work order", title: "WO-2291 — P-101 bearing replacement",
        date: "2024-06-14", equipment: ["P-101"], personnel: ["R.Menon"],
        regulations: [],
        text: `Work order raised after routine vibration survey flagged P-101 outboard bearing at 6.4 mm/s RMS, approaching the 7.1 mm/s trip threshold. Bearing housing showed elevated temperature (71C vs ambient 34C). Inboard and outboard bearings replaced with OEM-specified units. Alignment checked and corrected — original alignment was found to be 0.08mm off tolerance at the coupling. Vibration re-measured post-repair at 2.1 mm/s RMS. Technician noted the replaced bearings were the standard-duty variant, not the heavy-duty variant recommended in the OEM manual for continuous duty service. Signed off by R. Menon.`,
    },
    {
        id: "WO-2340", type: "Work order", title: "WO-2340 — P-101 recurring vibration complaint",
        date: "2025-11-03", equipment: ["P-101"], personnel: ["R.Menon", "A.Fernandes"],
        regulations: [],
        text: `Second vibration complaint on P-101 in seventeen months, same outboard bearing location. Reading at 6.9 mm/s RMS, just under trip threshold. Shift engineer A. Fernandes reported the pump has been run continuously for extended periods since the standby P-102 has been out of service for an unrelated seal issue since August, removing the ability to rotate duty between pumps. Maintenance lead R. Menon noted bearings installed in WO-2291 were rated for standard duty and this may be a contributing factor given the extended continuous runtime. Recommended replacing with heavy-duty bearings at next opportunity and prioritizing P-102 seal repair to restore duty rotation.`,
    },
    {
        id: "MAN-CENT", type: "OEM manual", title: "OEM manual excerpt — centrifugal pump bearing maintenance",
        date: "2018-01-01", equipment: ["P-101", "P-102"], personnel: [], regulations: [],
        text: `Bearing selection guidance for this pump frame size: standard-duty bearings are rated for intermittent service not exceeding 4,000 continuous running hours between inspections. For continuous duty applications, or installations lacking a rotated standby unit, heavy-duty bearings with enhanced thermal tolerance are specified. Manufacturer warranty on standard-duty bearings is void if installed in a continuous-duty application. Recommended vibration alarm threshold for this frame size is 7.0 mm/s RMS, trip at 10.0 mm/s RMS unless the operating company's own standard is more conservative.`,
    },
    {
        id: "INC-103", type: "Incident", title: "INC-103 — Near miss: P-101 tripped on high vibration",
        date: "2026-05-19", equipment: ["P-101"], personnel: ["R.Menon"],
        regulations: [],
        text: `P-101 tripped automatically on high vibration alarm during night shift, with P-102 unavailable due to ongoing seal repair. Feed to V-201 was interrupted for 40 minutes while a bypass line was manually opened, during which V-201 level dropped near its low-level alarm setpoint. No injury or spill occurred. Vibration at time of trip measured 10.3 mm/s RMS at the outboard bearing, the same location addressed in WO-2291 and WO-2340. Investigation is ongoing; initial review suggests this is the third vibration-related event at this bearing location within two years.`,
    },
    {
        id: "INSP-556", type: "Inspection", title: "INSP-556 — V-201 pressure vessel periodic inspection",
        date: "2025-09-08", equipment: ["V-201"], personnel: ["S.Kulkarni"], regulations: ["FA-21"],
        text: `Periodic internal and external inspection of separator vessel V-201 conducted per Factory Act Sec. 21 pressure vessel requirements. External shell and nozzles found satisfactory. Minor surface corrosion noted on the north-facing support saddle, assessed as cosmetic, recommend repainting within twelve months. Relief valve tested and set pressure confirmed within tolerance. Flange gasket at the level-transmitter connection showed slight weeping, tightened to manufacturer torque spec and re-checked, no further leakage observed at time of inspection. Next periodic inspection due within statutory interval per FA-21.`,
    },
    {
        id: "INC-089", type: "Incident", title: "INC-089 — Minor leak at V-201 instrument flange",
        date: "2026-03-02", equipment: ["V-201"], personnel: ["A.Fernandes", "S.Kulkarni"], regulations: ["FA-21"],
        text: `Operator on rounds observed a small liquid drip from the level-transmitter flange on V-201, the same connection noted as weeping during INSP-556 six months earlier. Area was barricaded and the leak stopped after re-torquing the flange bolts to spec, no gasket replacement performed. Safety officer S. Kulkarni logged this as a near-miss given the connection's proximity to a walkway. Recommends gasket replacement rather than re-torque only, since this is the second time this specific connection has weeped since the last inspection cycle.`,
    },
    {
        id: "REG-PESO7", type: "Regulation", title: "PESO Rule 7 — Flammable liquid storage tanks",
        date: "2016-01-01", equipment: ["T-301"], personnel: [], regulations: ["PESO-7"],
        text: `Extract of PESO Rule 7 requirements applicable to atmospheric storage tanks holding flammable liquids: tanks must be fitted with independent high-level and high-high-level alarms wired to separate trip circuits, overfill protection must not rely solely on operator response to a single alarm, and bunding must be sized to contain 110 percent of tank capacity. Facilities are required to test high-level alarm functionality at intervals not exceeding six months and retain test records for inspection.`,
    },
    {
        id: "INC-121", type: "Incident", title: "INC-121 — Near miss: T-301 high-level alarm during filling",
        date: "2026-06-27", equipment: ["T-301"], personnel: ["A.Fernandes"], regulations: ["PESO-7"],
        text: `During a routine filling operation, T-301 reached its high-level alarm setpoint before the transfer pump was stopped. Shift engineer A. Fernandes responded to the alarm and stopped the transfer with the level roughly 92 percent, below the high-high trip point. Review found the high-high alarm trip circuit had not been function-tested in the last eight months, exceeding the six-month interval required under PESO Rule 7. No spill occurred. Recommends immediate function test of the high-high circuit and a review of alarm testing schedule adherence across all flammable-storage tanks.`,
    },
];
// Helper functions for processing document data and responses
function stripFence(t) {
    return t.replace(/^```json\s*/i, "").replace(/^```\s*/, "").replace(/```\s*$/, "").trim();
}
function extractDocumentIds(text) {
    const matches = text.match(/\[([A-Z0-9-]+)\]/g) || [];

    return [
        ...new Set(
            matches.map((match) =>
                match.replace("[", "").replace("]", "")
            )
        )
    ];
}
function docsFor(equipId) {
    return DOCUMENTS.filter((d) => d.equipment.includes(equipId));
}
function corpusBlock(docs) {
    return docs.map((d) => `[${d.id}] (${d.type}, ${d.date}) ${d.title}\n${d.text}`).join("\n\n");
}
const TYPE_ICON = {
    "P&ID": CircuitBoard, "SOP": BookOpen, "Work order": Wrench,
    "OEM manual": FileText, "Incident": AlertTriangle, "Inspection": Gauge,
    "Regulation": ShieldCheck,
};

function Scan({ label }) {
    return (
        <div style={{ position: "relative", overflow: "hidden", height: 22, border: `1px solid ${T.panelLine}`, borderRadius: 3, background: "#071829", marginTop: 8 }}>
            <div className="ob-sweep" style={{ position: "absolute", top: 0, bottom: 0, width: "25%", background: `linear-gradient(90deg, transparent, ${T.cyan}33, transparent)` }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", paddingLeft: 8, fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: T.cyan, letterSpacing: 0.4 }}>
                {label}
            </div>
        </div>
    );
}

function Badge({ children, color = T.cyan, onClick }) {
    return (
        <span onClick={onClick} style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, padding: "2px 7px", borderRadius: 3, border: `1px solid ${color}55`, color, background: `${color}14`, cursor: onClick ? "pointer" : "default" }}>
            {children}
        </span>
    );
}
// Generates sample responses for the prototype demo
async function generateDemoResponse(userText, systemText) {
    // Small delay to simulate AI processing
    await new Promise((resolve) => setTimeout(resolve, 900));
    const text = userText.toLowerCase();

    // Root Cause Analysis
    if (systemText.includes("root-cause-analysis")) {
        return JSON.stringify({
            probable_cause:
                "Recurring P-101 vibration is most likely caused by standard-duty bearings being used under extended continuous-duty operation after P-102 became unavailable.",
            contributing_factors: [
                "P-102 has been unavailable, preventing normal duty rotation.",
                "Standard-duty bearings were installed despite OEM guidance for continuous operation.",
                "The same outboard bearing location has shown repeated vibration problems."
            ],
            recommended_actions: [
                "Replace the existing bearings with OEM-recommended heavy-duty bearings.",
                "Repair P-102 and restore normal duty/standby rotation.",
                "Increase vibration monitoring frequency until corrective actions are completed."
            ],
            confidence: "high"
        });
    }
    // Compliance Intelligence
    if (systemText.includes("regulatory compliance")) {
        if (text.includes("t-301")) {
            return JSON.stringify({
                status: "gap",
                gaps: [
                    {
                        description:
                            "The T-301 high-high alarm circuit has not been function-tested within the required six-month interval.",
                        severity: "high"
                    }
                ],
                evidence_docs: ["REG-PESO7", "INC-121"]
            });
        }

        return JSON.stringify({
            status: "partial",
            gaps: [
                {
                    description:
                        "Available records indicate compliance activity, but additional evidence is required to confirm complete adherence.",
                    severity: "medium"
                }
            ],
            evidence_docs: []
        });
    }
    // Lessons Learned
    if (systemText.includes("failure-pattern")) {
        return JSON.stringify([
            {
                pattern: "Temporary fixes are allowing known issues to recur",
                evidence_docs: ["INSP-556", "INC-089"],
                recommendation:
                    "Track temporary corrective actions and require permanent closure before recurring defects escalate."
            },
            {
                pattern: "Equipment redundancy gaps increase operational risk",
                evidence_docs: ["WO-2340", "INC-103"],
                recommendation:
                    "Prioritize restoration of standby equipment when primary assets show recurring reliability problems."
            },
            {
                pattern: "Preventive compliance activities require stronger tracking",
                evidence_docs: ["REG-PESO7", "INC-121"],
                recommendation:
                    "Introduce automated reminders and evidence tracking for mandatory inspection and testing intervals."
            }
        ]);
    }
    // Expert Copilot
    if (text.includes("p-101") && text.includes("vibration")) {
        return "P-101 has recurring vibration because standard-duty bearings were installed even though the pump has been operating continuously while P-102 is unavailable. The same outboard bearing has repeatedly shown elevated vibration, eventually resulting in a high-vibration trip. Replacing the bearings with heavy-duty units and restoring P-102 for duty rotation are the main corrective actions. [WO-2291] [WO-2340] [MAN-CENT] [INC-103]";
    }
    if (text.includes("t-301") || text.includes("alarm testing")) {
        return "T-301's alarm testing is not fully up to date. The high-high alarm circuit had not been function-tested for eight months, exceeding the six-month testing interval required for the storage tank. [REG-PESO7] [INC-121]";
    }
    return "The available plant knowledge corpus does not contain enough evidence to answer this question confidently. Try asking about P-101 vibration, T-301 compliance, or one of the documented incidents.";
}

export default function OpsBrain() {
    const [tab, setTab] = useState("copilot");
    const [docFilter, setDocFilter] = useState("");
    const [openDoc, setOpenDoc] = useState(null);
    const [error, setError] = useState("");

    const [chat, setChat] = useState([]);
    const [chatInput, setChatInput] = useState("");
    const [asking, setAsking] = useState(false);

    const [graphSelection, setGraphSelection] = useState(null);

    const [rcaEquip, setRcaEquip] = useState("P-101");
    const [rca, setRca] = useState(null);
    const [rcaLoading, setRcaLoading] = useState(false);

    const [complianceScenario, setComplianceScenario] = useState("tank-safety");
    const [compReg, setCompReg] = useState("PESO-7");
    const [compEquip, setCompEquip] = useState("T-301");
    const [compliance, setCompliance] = useState(null);
    const [compLoading, setCompLoading] = useState(false);

    const [patterns, setPatterns] = useState(null);
    const [patternsLoading, setPatternsLoading] = useState(false);

    const filteredDocs = useMemo(() => {
        if (!docFilter) return DOCUMENTS;
        const q = docFilter.toLowerCase();
        return DOCUMENTS.filter((d) =>
            d.title.toLowerCase().includes(q) || d.type.toLowerCase().includes(q) ||
            d.equipment.some((e) => e.toLowerCase().includes(q))
        );
    }, [docFilter]);

    async function askCopilot() {
        if (!chatInput.trim()) return;
        const q = chatInput.trim();
        setChatInput("");
        setChat((c) => [...c, { role: "user", text: q }]);
        setAsking(true);
        setError("");
        try {
            const sys = "You are an industrial operations knowledge copilot. Answer strictly from the provided document corpus. Always cite the document ids you drew on in square brackets, e.g. [WO-2340]. If the corpus doesn't contain the answer, say so plainly. Keep answers under 90 words.";
            const user = `Corpus:\n${corpusBlock(DOCUMENTS)}\n\nQuestion: ${q}`;
            const answer = await generateDemoResponse(user, sys);
            setChat((c) => [...c, { role: "assistant", text: answer }]);
        } catch (e) {
            setError("Unable to generate a response. Please try again.");
        } finally {
            setAsking(false);
        }
    }

    async function generateRca() {
        setRcaLoading(true);
        setRca(null);
        setError("");
        try {
            const related = docsFor(rcaEquip);
            const sys = "You are a maintenance root-cause-analysis agent for industrial equipment. Respond with JSON only, no prose, no markdown fences: an object with probable_cause (string), contributing_factors (array of short strings), recommended_actions (array of short strings), confidence (one of low, medium, high).";
            const user = `Equipment: ${rcaEquip}\n\nAll related records:\n${corpusBlock(related)}\n\nProduce a root cause analysis connecting the history across these records.`;
            const raw = await generateDemoResponse(user, sys);
            setRca(JSON.parse(stripFence(raw)));
        } catch (e) {
            setError("Unable to generate RCA. Please try again.");
        } finally {
            setRcaLoading(false);
        }
    }

    async function runCompliance() {
        setCompLoading(true);
        setCompliance(null);
        setError("");
        try {
            const regDoc = DOCUMENTS.find((d) => d.type === "Regulation" && d.regulations.includes(compReg)) ||
            DOCUMENTS.find((d) => d.regulations.includes(compReg));
            const regText = regDoc ? regDoc.text : REGULATIONS.find((r) => r.id === compReg)?.label || compReg;
            const related = docsFor(compEquip);
            const sys = "You are a quality and regulatory compliance agent. Respond with JSON only, no prose, no markdown fences: an object with status (one of compliant, partial, gap), gaps (array of objects with description and severity, severity one of low, medium, high), evidence_docs (array of document ids referenced).";
            const user = `Regulation reference:\n${regText}\n\nOperational records for ${compEquip}:\n${corpusBlock(related)}\n\nAssess whether current practice and records satisfy the regulation, and list any gaps found.`;
            const raw = await generateDemoResponse(user, sys);
            setCompliance(JSON.parse(stripFence(raw)));
        } catch (e) {
            setError("Unable to complete compliance check. Please try again.");
        } finally {
            setCompLoading(false);
        }
    }

    async function analyzePatterns() {
        setPatternsLoading(true);
        setPatterns(null);
        setError("");
        try {
            const incidents = DOCUMENTS.filter((d) => d.type === "Incident" || d.type === "Inspection");
            const sys = "You are a lessons-learned and failure-pattern agent. Respond with JSON only, no prose, no markdown fences: an array of objects each with pattern (short title), evidence_docs (array of document ids), recommendation (short string).";
            const user = `Incident and inspection records:\n${corpusBlock(incidents)}\n\nIdentify systemic patterns that repeat across separate records or equipment, not visible from any single record alone.`;
            const raw = await generateDemoResponse(user, sys);
            setPatterns(JSON.parse(stripFence(raw)));
        } catch (e) {
            setError("Unable to analyze incident patterns. Please try again.");
        } finally {
            setPatternsLoading(false);
        }
    }

    return (
        <div style={{ fontFamily: "'IBM Plex Sans', sans-serif", background: T.bg, color: T.text, minHeight: "100vh", backgroundImage: `linear-gradient(${T.grid} 1px, transparent 1px), linear-gradient(90deg, ${T.grid} 1px, transparent 1px)`, backgroundSize: "28px 28px" }}>
            <style>{FONT_BLOCK}</style>

            <div style={{ padding: "20px 24px", borderBottom: `1px solid ${T.panelLine}`, background: "#081b30" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div className="ob-blink" style={{ width: 8, height: 8, borderRadius: "50%", background: T.orange }} />
                    <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: 1.5, color: T.orange }}>OPS BRAIN — UNIFIED PLANT KNOWLEDGE</span>
                </div>
                <h1
                style={{fontFamily: "'Space Grotesk', sans-serif",fontWeight: 700,fontSize: 32,margin: "8px 0 4px",color: T.text,}}>
                OpsBrain AI — Unified Asset & Operations Intelligence
                </h1>
            
                <p style={{
                    color: T.textDim,
                    fontSize: 14,
                    margin: 0,
                    maxWidth: 760
                }}>
                    One connected industrial knowledge layer powering AI-assisted search,
                    knowledge discovery, root-cause analysis, compliance intelligence and
                    failure-pattern detection.
                </p>
                <div style={{
                    display: "flex",
                    gap: 10,
                    marginTop: 18,
                    flexWrap: "wrap"
                }}>
                    {[
                        ["10", "DOCUMENTS"],
                        ["5", "ASSETS"],
                        ["3", "REGULATIONS"],
                        ["4", "INTELLIGENCE MODULES"]
                    ].map(([value, label]) => (
                        <div
                            key={label}
                            style={{
                                background: T.panel,
                                border: `1px solid ${T.panelLine}`,
                                borderRadius: 5,
                                padding: "9px 16px",
                                minWidth: 90
                            }}
                        >
                            <div style={{
                                fontFamily: "'Space Grotesk', sans-serif",
                                fontSize: 20,
                                fontWeight: 700,
                                color: T.cyan
                            }}>
                                {value}
                            </div>

                            <div style={{
                                fontFamily: "'IBM Plex Mono', monospace",
                                fontSize: 9,
                                color: T.textDim,
                                letterSpacing: 1
                            }}>
                                {label}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {error && (
                <div style={{ margin: "12px 24px 0", padding: "10px 14px", background: "#3a1512", border: `1px solid ${T.red}`, borderRadius: 4, fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, color: "#ffb3ae" }}>
                    {error}
                </div>
            )}

            <div style={{ display: "flex", gap: 0, flexWrap: "wrap" }}>
                {/* Sidebar: document corpus */}
                <div style={{ flex: "1 1 300px", minWidth: 280, maxWidth: 340, padding: "18px 20px", borderRight: `1px solid ${T.panelLine}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                        <Database size={14} color={T.cyan} />
                        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, letterSpacing: 1, color: T.cyan }}>DEMO PLANT KNOWLEDGE CORPUS ({DOCUMENTS.length})</span>
                    </div>
                    <div style={{ position: "relative", marginBottom: 12 }}>
                        <Search size={13} style={{ position: "absolute", left: 8, top: 9, color: T.textDim }} />
                        <input
                            value={docFilter}
                            onChange={(e) => setDocFilter(e.target.value)}
                            placeholder="filter by tag, type, equipment"
                            style={{ width: "100%", boxSizing: "border-box", fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, padding: "8px 8px 8px 28px", borderRadius: 3, border: `1px solid ${T.panelLine}`, background: T.panel, color: T.text }}
                        />
                    </div>
                    <div className="ob-scroll" style={{ maxHeight: 640, overflowY: "auto", paddingRight: 4 }}>
                        {filteredDocs.map((d) => {
                            const Icon = TYPE_ICON[d.type] || FileText;
                            return (
                                <div key={d.id} onClick={() => setOpenDoc(d)} style={{ padding: "10px 8px", borderRadius: 4, cursor: "pointer", border: `1px solid ${T.panelLine}`, background: T.panel, marginBottom: 8 }}>
                                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                                        <Icon size={13} color={T.orange} />
                                        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: T.orange }}>{d.type.toUpperCase()}</span>
                                        <span style={{ marginLeft: "auto", fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: T.textDim }}>{d.date}</span>
                                    </div>
                                    <div style={{ fontSize: 13.5, lineHeight: 1.35, fontWeight: 500 }}>{d.title}</div>
                                    <div style={{ marginTop: 6, display: "flex", gap: 4, flexWrap: "wrap" }}>
                                        {d.equipment.map((e) => <Badge key={e}>{e}</Badge>)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Main: agent tabs */}
                <div style={{ flex: "2 1 560px", minWidth: 340, padding: "18px 20px" }}>
                    <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
                        {[
                            { key: "copilot", label: "Expert Copilot", icon: MessageSquareText },
                            { key: "graph", label: "Knowledge Graph", icon: Network },
                            { key: "rca", label: "Maintenance & RCA", icon: Wrench },
                            { key: "compliance", label: "Compliance Intelligence", icon: ShieldCheck },
                            { key: "patterns", label: "Lessons Learned", icon: FlaskConical },
                        ].map((t) => (
                            <button key={t.key} onClick={() => setTab(t.key)} style={{
                                fontFamily: "'IBM Plex Mono', monospace", fontSize: 11.5, padding: "7px 11px", borderRadius: 3, cursor: "pointer",
                                display: "flex", alignItems: "center", gap: 6,
                                border: `1px solid ${tab === t.key ? T.cyan : T.panelLine}`,
                                background: tab === t.key ? "#0f3a44" : T.panel, color: tab === t.key ? T.cyan : T.textDim,
                            }}>
                                <t.icon size={13} /> {t.label}
                            </button>
                        ))}
                    </div>

                    {tab === "copilot" && (
                        <div>
                            <div className="ob-scroll" style={{ maxHeight: 440, overflowY: "auto", marginBottom: 12, padding: "4px 2px" }}>
                                {chat.length === 0 && (
                                    <div style={{ padding: "10px 0 20px" }}>

                                        <div style={{
                                            fontFamily: "'Space Grotesk', sans-serif",
                                            fontSize: 22,
                                            fontWeight: 600,
                                            marginBottom: 6
                                        }}>
                                            Ask your plant knowledge
                                        </div>

                                        <div style={{
                                            color: T.textDim,
                                            fontSize: 14,
                                            marginBottom: 20
                                        }}>
                                            Search across maintenance records, operating procedures,
                                            incident reports, manuals and regulations.
                                        </div>

                                        <div style={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                                            gap: 10
                                        }}>

                                            {[
                                                {
                                                    title: "Investigate P-101",
                                                    question: "Why does P-101 keep having vibration issues?"
                                                },
                                                {
                                                    title: "Check compliance",
                                                    question: "Is T-301's alarm testing up to date?"
                                                },
                                                {
                                                    title: "Investigate an incident",
                                                    question: "What caused the P-101 high-vibration near miss?"
                                                },
                                                {
                                                    title: "Discover patterns",
                                                    question: "What recurring operational problems exist across the plant?"
                                                }
                                            ].map((item) => (
                                                <button
                                                    key={item.title}
                                                    onClick={() => setChatInput(item.question)}
                                                    style={{
                                                        textAlign: "left",
                                                        padding: 14,
                                                        background: T.panel,
                                                        border: `1px solid ${T.panelLine}`,
                                                        borderRadius: 5,
                                                        color: T.text,
                                                        cursor: "pointer"
                                                    }}
                                                >
                                                    <div style={{
                                                        fontFamily: "'Space Grotesk', sans-serif",
                                                        fontWeight: 600,
                                                        marginBottom: 5
                                                    }}>
                                                        {item.title}
                                                    </div>

                                                    <div style={{
                                                        fontSize: 12.5,
                                                        lineHeight: 1.4,
                                                        color: T.textDim
                                                    }}>
                                                        {item.question}
                                                    </div>
                                                </button>
                                            ))}

                                        </div>
                                    </div>
                                )}
                                {chat.map((m, i) => (
                                    <div key={i} style={{ marginBottom: 12 }}>
                                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: m.role === "user" ? T.orange : T.cyan, marginBottom: 3 }}>
                                            {m.role === "user" ? "ENGINEER" : "COPILOT"}
                                        </div>
                                        <div>
                                            <div style={{ fontSize: 14.5, lineHeight: 1.55 }}>
                                                {m.text}
                                            </div>

                                            {m.role === "assistant" && extractDocumentIds(m.text).length > 0 && (
                                                <div style={{ marginTop: 10 }}>
                                                    <div style={{
                                                        fontFamily: "'IBM Plex Mono', monospace", fontSize: 10, color: T.textDim, marginBottom: 6
                                                    }}>
                                                        SOURCES USED
                                                    </div>
                                                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                                                        {extractDocumentIds(m.text).map((id) => {
                                                            const doc = DOCUMENTS.find((d) => d.id === id);
                                                            if (!doc) return null;
                                                            return (
                                                                <Badge key={id} onClick={() => setOpenDoc(doc)}>
                                                                    {id}
                                                                </Badge>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                {asking && <Scan label="searching the corpus" />}
                            </div>
                            <div style={{ display: "flex", gap: 6 }}>
                                <input value={chatInput} onChange={(e) => setChatInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && askCopilot()}
                                    placeholder="ask an operational question…"
                                    style={{ flex: 1, fontFamily: "'IBM Plex Mono', monospace", fontSize: 13, padding: "9px 10px", borderRadius: 3, border: `1px solid ${T.panelLine}`, background: T.panel, color: T.text }} />
                                <button onClick={askCopilot} disabled={asking} style={iconBtn()}><Send size={14} /></button>
                            </div>
                        </div>
                    )}

                    {tab === "graph" && (
                        <div>
                            <div style={{
                                fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 600, marginBottom: 4
                            }}>
                                Plant Knowledge Graph
                            </div>

                            <div style={{
                                color: T.textDim, fontSize: 13.5, marginBottom: 14
                            }}>
                                Explore relationships between assets, operational records,
                                personnel and regulatory requirements.
                            </div>

                            <KnowledgeGraph
                                selection={graphSelection}
                                setSelection={setGraphSelection}
                                onOpenDoc={setOpenDoc}
                            />
                        </div>
                    )}
                    {tab === "rca" && (
                        <div>
                            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 14, flexWrap: "wrap" }}>
                                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: T.textDim }}>EQUIPMENT</span>
                                <select value={rcaEquip} onChange={(e) => { setRcaEquip(e.target.value); setRca(null); }} style={selectStyle()}>
                                    {EQUIPMENT.map((e) => <option key={e.id} value={e.id}>{e.label}</option>)}
                                </select>
                                <button onClick={generateRca} disabled={rcaLoading} style={primaryBtn()}>
                                    <Wrench size={13} /> {rcaLoading ? "analyzing…" : "generate RCA"}
                                </button>
                            </div>
                            {rcaLoading && <Scan label="fusing work orders, manuals and incidents" />}
                            {rca && (
                                <div style={{ border: `1px solid ${T.panelLine}`, borderRadius: 6, padding: 16, background: T.panel }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                                        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: T.cyan }}>ROOT CAUSE ANALYSIS — {rcaEquip}</span>
                                        <Badge color={rca.confidence === "high" ? T.green : rca.confidence === "low" ? T.red : T.orange}>{rca.confidence} confidence</Badge>
                                    </div>
                                    <div style={{ fontSize: 15, lineHeight: 1.6, marginBottom: 12 }}>{rca.probable_cause}</div>
                                    <div style={{ marginBottom: 12 }}>
                                        <div style={sectionLabel()}>CONTRIBUTING FACTORS</div>
                                        {rca.contributing_factors?.map((f, i) => <div key={i} style={listRow()}>• {f}</div>)}
                                    </div>
                                    <div>
                                        <div style={sectionLabel()}>RECOMMENDED ACTIONS</div>
                                        {rca.recommended_actions?.map((f, i) => <div key={i} style={listRow(T.green)}>✓ {f}</div>)}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {tab === "compliance" && (
                        <div>
                            <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 14, flexWrap: "wrap" }}>
                                <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: T.textDim }}>COMPLIANCE SCENARIO
                                </span>
                                <select
                                    value={complianceScenario}
                                    onChange={(e) => {
                                        const id = e.target.value; setComplianceScenario(id); const scenario = COMPLIANCE_SCENARIOS.find(
                                            (s) => s.id === id
                                        );

                                        if (scenario) {
                                            setCompEquip(scenario.equipment);
                                            setCompReg(scenario.regulation);
                                        }
                                        setCompliance(null);
                                    }}
                                    style={selectStyle()}
                                >
                                    {COMPLIANCE_SCENARIOS.map((scenario) => (
                                        <option key={scenario.id} value={scenario.id}>
                                            {scenario.label}
                                        </option>
                                    ))}
                                </select>
                                <button onClick={runCompliance} disabled={compLoading} style={primaryBtn()}>
                                    <ShieldCheck size={13} /> {compLoading ? "checking…" : "run check"}
                                </button>
                            </div>
                            {compLoading && <Scan label="mapping regulation against records" />}
                            {compliance && (
                                <div style={{ border: `1px solid ${T.panelLine}`, borderRadius: 6, padding: 16, background: T.panel }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                                        <span style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: T.cyan }}>COMPLIANCE STATUS</span>
                                        <Badge color={compliance.status === "compliant" ? T.green : compliance.status === "gap" ? T.red : T.orange}>{compliance.status}</Badge>
                                    </div>
                                    {compliance.gaps?.length > 0 && compliance.gaps.map((g, i) => (
                                        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "flex-start" }}>
                                            <Badge color={g.severity === "high" ? T.red : g.severity === "low" ? T.textDim : T.orange}>{g.severity}</Badge>
                                            <div style={{ fontSize: 14, lineHeight: 1.5 }}>{g.description}</div>
                                        </div>
                                    ))}
                                    {compliance.gaps?.length === 0 && <div style={{ fontSize: 14, color: T.textDim }}>No gaps identified in the referenced records.</div>}
                                    {compliance.evidence_docs?.length > 0 && (
                                        <div style={{ marginTop: 10, display: "flex", gap: 5, flexWrap: "wrap" }}>
                                            {compliance.evidence_docs.map((id) => <Badge key={id}>{id}</Badge>)}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {tab === "patterns" && (
                        <div>
                            <button onClick={analyzePatterns} disabled={patternsLoading} style={{ ...primaryBtn(), marginBottom: 14 }}>
                                <FlaskConical size={13} /> {patternsLoading ? "scanning history…" : "analyze incident patterns"}
                            </button>
                            {patternsLoading && <Scan label="cross-referencing incidents and inspections" />}
                            {patterns && patterns.map((p, i) => (
                                <div key={i} style={{ border: `1px solid ${T.panelLine}`, borderRadius: 6, padding: 14, background: T.panel, marginBottom: 10 }}>
                                    <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 16, marginBottom: 6 }}>{p.pattern}</div>
                                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", marginBottom: 8 }}>
                                        {p.evidence_docs?.map((id) => <Badge key={id} onClick={() => setOpenDoc(DOCUMENTS.find(d => d.id === id))}>{id}</Badge>)}
                                    </div>
                                    <div style={{ fontSize: 14, lineHeight: 1.5, color: T.textDim }}>{p.recommendation}</div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {openDoc && (
                <div onClick={() => setOpenDoc(null)} style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 10 }}>
                    <div onClick={(e) => e.stopPropagation()} style={{ background: T.panel, border: `1px solid ${T.panelLine}`, borderRadius: 8, maxWidth: 560, width: "100%", maxHeight: "80vh", overflowY: "auto", padding: 22 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                            <div>
                                <Badge color={T.orange}>{openDoc.type}</Badge>
                                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 19, marginTop: 8 }}>{openDoc.title}</div>
                                <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: T.textDim, marginTop: 4 }}>{openDoc.id} · {openDoc.date}</div>
                            </div>
                            <button onClick={() => setOpenDoc(null)} style={iconBtn()}><X size={14} /></button>
                        </div>
                        <div style={{ fontSize: 14.5, lineHeight: 1.65, marginTop: 12 }}>{openDoc.text}</div>
                    </div>
                </div>
            )}
        </div>
    );
}

function KnowledgeGraph({ selection, setSelection, onOpenDoc }) {
    const W = 640, H = 460, cx = W / 2, cy = H / 2 - 10;
    const nodes = [];
    EQUIPMENT.forEach((e, i) => {
        const a = (i / EQUIPMENT.length) * Math.PI * 2;
        nodes.push({ id: e.id, label: e.label, kind: "equipment", x: cx + Math.cos(a) * 80, y: cy + Math.sin(a) * 80 });
    });
    DOCUMENTS.forEach((d, i) => {
        const a = (i / DOCUMENTS.length) * Math.PI * 2 + 0.3;
        nodes.push({ id: d.id, label: d.title, kind: "document", x: cx + Math.cos(a) * 195, y: cy + Math.sin(a) * 195 });
    });
    const others = [...PERSONNEL.map(p => ({ ...p, kind: "person" })), ...REGULATIONS.map(r => ({ ...r, kind: "regulation" }))];
    others.forEach((o, i) => {
        const a = (i / others.length) * Math.PI * 2 + 0.7;
        nodes.push({ id: o.id, label: o.label, kind: o.kind, x: cx + Math.cos(a) * 280, y: cy + Math.sin(a) * 280 });
    });
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const edges = [];
    DOCUMENTS.forEach((d) => {
        d.equipment.forEach((e) => edges.push([d.id, e]));
        d.personnel.forEach((p) => edges.push([d.id, p]));
        d.regulations.forEach((r) => edges.push([d.id, r]));
    });

    const colorFor = (kind) => kind === "equipment" ? T.orange : kind === "document" ? T.cyan : kind === "person" ? T.green : "#c98fe0";
    const connected = new Set();
    if (selection) {
        connected.add(selection);
        edges.forEach(([a, b]) => { if (a === selection) connected.add(b); if (b === selection) connected.add(a); });
    }
    const relatedDocs = selection ? DOCUMENTS.filter(d => d.id === selection || d.equipment.includes(selection) || d.personnel.includes(selection) || d.regulations.includes(selection)) : [];

    return (
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            <svg width={W} height={H} style={{ border: `1px solid ${T.panelLine}`, borderRadius: 6, background: "#071829", flex: "1 1 500px", maxWidth: "100%" }}>
                {edges.map(([a, b], i) => {
                    const na = byId[a], nb = byId[b];
                    if (!na || !nb) return null;
                    const dim = selection && !(connected.has(a) && connected.has(b));
                    return <line key={i} x1={na.x} y1={na.y} x2={nb.x} y2={nb.y} stroke={dim ? "#1e3d5c" : T.cyanDim} strokeWidth={dim ? 1 : 1.5} opacity={dim ? 0.4 : 0.9} />;
                })}
                {nodes.map((n) => {
                    const dim = selection && !connected.has(n.id);
                    const r = n.kind === "equipment" ? 9 : n.kind === "document" ? 6 : 7;
                    return (
                        <g key={n.id} onClick={() => setSelection(n.id === selection ? null : n.id)} style={{ cursor: "pointer" }} opacity={dim ? 0.35 : 1}>
                            <circle cx={n.x} cy={n.y} r={r} fill={colorFor(n.kind)} stroke={n.id === selection ? "#fff" : "none"} strokeWidth={2} />
                            <text x={n.x} y={n.y - r - 5} textAnchor="middle" fontFamily="'IBM Plex Mono', monospace" fontSize="9.5" fill={dim ? T.textDim : T.text}>
                                {n.kind === "document" ? n.id : n.label.length > 18 ? n.label.slice(0, 16) + "…" : n.label}
                            </text>
                        </g>
                    );
                })}
            </svg>
            <div style={{ flex: "1 1 200px", minWidth: 200 }}>
                <div style={{ display: "flex", gap: 10, marginBottom: 10, flexWrap: "wrap" }}>
                    <LegendDot color={T.orange} label="equipment" />
                    <LegendDot color={T.cyan} label="document" />
                    <LegendDot color={T.green} label="personnel" />
                    <LegendDot color="#c98fe0" label="regulation" />
                </div>
                {selection ? (
                    <div>
                        <div style={{ fontFamily: "'IBM Plex Mono', monospace", fontSize: 11, color: T.cyan, marginBottom: 8 }}>SELECTED: {selection}</div>
                        {relatedDocs.map((d) => (
                            <div key={d.id} onClick={() => onOpenDoc(d)} style={{ padding: "8px 10px", border: `1px solid ${T.panelLine}`, borderRadius: 4, marginBottom: 6, cursor: "pointer", fontSize: 13 }}>
                                {d.title}
                            </div>
                        ))}
                        {relatedDocs.length === 0 && <div style={{ color: T.textDim, fontSize: 13 }}>No linked documents.</div>}
                    </div>
                ) : (
                    <div style={{ color: T.textDim, fontSize: 13, lineHeight: 1.5 }}>Click any node to trace its connections — equipment to work orders, incidents to regulations, documents to the people who signed them.</div>
                )}
            </div>
        </div>
    );
}

function LegendDot({ color, label }) {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: T.textDim }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} /> {label}
        </div>
    );
}

function iconBtn() {
    return { width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 3, border: `1px solid ${T.panelLine}`, background: "transparent", color: T.text, cursor: "pointer" };
}
function primaryBtn() {
    return { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, padding: "8px 12px", borderRadius: 3, border: `1px solid ${T.cyan}`, background: "#0f3a44", color: T.cyan, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 };
}
function selectStyle() {
    return { fontFamily: "'IBM Plex Mono', monospace", fontSize: 12, padding: "7px 9px", borderRadius: 3, border: `1px solid ${T.panelLine}`, background: T.panel, color: T.text };
}
function sectionLabel() {
    return { fontFamily: "'IBM Plex Mono', monospace", fontSize: 10.5, color: T.textDim, letterSpacing: 0.5, marginBottom: 6 };
}
function listRow(color) {
    return { fontSize: 14, lineHeight: 1.6, color: color || T.text };
}
