import { useState, useEffect, useRef } from "react";

const ACT_PROCESSES = [
  {
    id: "acceptance",
    title: "アクセプタンス",
    subtitle: "感情をそのまま受け入れる",
    icon: "🌊",
    color: "#4A90A4",
    bgGrad: "linear-gradient(135deg, #4A90A4 0%, #2C5F6E 100%)",
    description: "つらい感情や思考を、無理に変えようとせず、そのまま「ある」ことを認める練習です。",
    evidence: "Hayes et al. (2006) のメタ分析により、アクセプタンスに基づく介入は不安・抑うつ症状の軽減に中〜大の効果量を示しています。"
  },
  {
    id: "defusion",
    title: "脱フュージョン",
    subtitle: "思考から距離を置く",
    icon: "🍃",
    color: "#6B8E5A",
    bgGrad: "linear-gradient(135deg, #6B8E5A 0%, #3D5A2E 100%)",
    description: "自分の思考を「事実」ではなく「ただの思考」として観察する練習です。",
    evidence: "Masuda et al. (2004) の研究で、脱フュージョン技法はネガティブ思考の信憑性と苦痛を有意に低減させることが示されています。"
  },
  {
    id: "present",
    title: "今、この瞬間",
    subtitle: "マインドフルネス",
    icon: "🔔",
    color: "#C4956A",
    bgGrad: "linear-gradient(135deg, #C4956A 0%, #8B6341 100%)",
    description: "過去や未来ではなく、「今ここ」に注意を向ける練習です。",
    evidence: "Khoury et al. (2013) のメタ分析（209研究）で、マインドフルネス介入はストレス・不安・抑うつに対し中程度の効果量(d=0.53)を示しています。"
  },
  {
    id: "self",
    title: "文脈としての自己",
    subtitle: "観察する自分",
    icon: "🪞",
    color: "#8B7BA8",
    bgGrad: "linear-gradient(135deg, #8B7BA8 0%, #5A4D70 100%)",
    description: "思考や感情を経験している「自分」と、それを観察している「自分」を区別する練習です。",
    evidence: "Foody et al. (2013) のレビューで、「観察する自己」の視点取得は心理的柔軟性の向上と関連することが示されています。"
  },
  {
    id: "values",
    title: "価値",
    subtitle: "大切にしたいこと",
    icon: "🧭",
    color: "#B8565C",
    bgGrad: "linear-gradient(135deg, #B8565C 0%, #7A3338 100%)",
    description: "自分が本当に大切にしたい方向性（価値）を明確にする練習です。",
    evidence: "Lundgren et al. (2012) の研究で、価値の明確化はコミットメント行動を増加させ、生活の質(QOL)を有意に改善することが報告されています。"
  },
  {
    id: "action",
    title: "コミットされた行動",
    subtitle: "価値に沿った一歩",
    icon: "👣",
    color: "#D4A047",
    bgGrad: "linear-gradient(135deg, #D4A047 0%, #9A7230 100%)",
    description: "自分の価値に基づいた具体的な行動を計画し、実行する練習です。",
    evidence: "Ruiz (2010) のメタ分析で、ACTのコミットメント行動は就労・職業リハビリテーション領域で有効性が確認されています。"
  }
];

const VALUE_DOMAINS = [
  { id: "work", label: "仕事・キャリア", icon: "💼" },
  { id: "relationships", label: "人間関係", icon: "🤝" },
  { id: "health", label: "健康・自己ケア", icon: "💚" },
  { id: "growth", label: "学び・成長", icon: "📚" },
  { id: "leisure", label: "趣味・楽しみ", icon: "🎨" },
  { id: "community", label: "社会・地域", icon: "🏘️" },
];

const DEFUSION_TECHNIQUES = [
  {
    name: "「〜という考えがある」",
    instruction: "ネガティブな思考の前に「〜という考えがある」を付けてみましょう。",
    example: "「自分はダメだ」→「自分はダメだ、という考えがある」",
    practice: "考えを入力してください"
  },
  {
    name: "変な声で言ってみる",
    instruction: "その思考をアニメキャラクターの声で想像してみましょう。思考の力が弱まるのを感じてみてください。",
    example: "つらい思考をコミカルな声で再生すると、思考との距離が生まれます",
    practice: "繰り返してみたい考えを入力してください"
  },
  {
    name: "思考に名前をつける",
    instruction: "繰り返し現れる思考パターンに名前をつけましょう。例:「また『ダメ人間ストーリー』が始まった」",
    example: "よくある思考パターン：「比較ストーリー」「失敗予言ストーリー」",
    practice: "よく浮かぶ思考パターンに名前をつけてみましょう"
  }
];

// --- Sub-components for each exercise ---

function AcceptanceExercise() {
  const [emotion, setEmotion] = useState("");
  const [intensity, setIntensity] = useState(5);
  const [bodyPart, setBodyPart] = useState("");
  const [step, setStep] = useState(0);
  const [breathCount, setBreathCount] = useState(0);
  const [breathing, setBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState("inhale");
  const timerRef = useRef(null);

  const emotions = ["不安", "悲しみ", "怒り", "恐れ", "恥", "焦り", "孤独感", "無力感"];
  const bodyParts = ["頭", "胸", "お腹", "肩", "喉", "背中", "手", "全身"];

  useEffect(() => {
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  const startBreathing = () => {
    setBreathing(true);
    setBreathCount(0);
    setBreathPhase("inhale");
    let count = 0;
    let phase = "inhale";
    timerRef.current = setInterval(() => {
      if (phase === "inhale") { phase = "hold"; setBreathPhase("hold"); }
      else if (phase === "hold") { phase = "exhale"; setBreathPhase("exhale"); }
      else { phase = "inhale"; setBreathPhase("inhale"); count++; setBreathCount(count); }
      if (count >= 3 && phase === "inhale") {
        clearInterval(timerRef.current);
        setBreathing(false);
        setStep(3);
      }
    }, 2500);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {step === 0 && (
        <div className="exercise-step fade-in">
          <p style={{ fontSize: 15, lineHeight: 1.8, color: "#555", marginBottom: 16 }}>
            今感じている感情を選んでください。正解はありません。
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {emotions.map(e => (
              <button key={e} onClick={() => { setEmotion(e); setStep(0.5); }}
                className={`chip-btn ${emotion === e ? "active" : ""}`}>
                {e}
              </button>
            ))}
          </div>
          <input type="text" placeholder="その他（自由記入）" value={emotion}
            onChange={e => setEmotion(e.target.value)}
            style={{ marginTop: 12, width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
          {emotion && <button className="next-btn" onClick={() => setStep(0.5)}>次へ →</button>}
        </div>
      )}
      {step === 0.5 && (
        <div className="exercise-step fade-in">
          <p style={{ fontSize: 15, color: "#555", marginBottom: 12 }}>
            「{emotion}」の強さはどのくらいですか？
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 13, color: "#999" }}>弱い</span>
            <input type="range" min={1} max={10} value={intensity}
              onChange={e => setIntensity(Number(e.target.value))}
              style={{ flex: 1, accentColor: "#4A90A4" }} />
            <span style={{ fontSize: 13, color: "#999" }}>強い</span>
            <span style={{ fontSize: 22, fontWeight: 700, color: "#4A90A4", minWidth: 30, textAlign: "center" }}>{intensity}</span>
          </div>
          <button className="next-btn" onClick={() => setStep(1)}>次へ →</button>
        </div>
      )}
      {step === 1 && (
        <div className="exercise-step fade-in">
          <p style={{ fontSize: 15, color: "#555", marginBottom: 12 }}>
            その感情は体のどこに感じますか？
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {bodyParts.map(b => (
              <button key={b} onClick={() => { setBodyPart(b); }}
                className={`chip-btn ${bodyPart === b ? "active" : ""}`}>
                {b}
              </button>
            ))}
          </div>
          {bodyPart && <button className="next-btn" onClick={() => setStep(2)}>次へ →</button>}
        </div>
      )}
      {step === 2 && (
        <div className="exercise-step fade-in" style={{ textAlign: "center" }}>
          <p style={{ fontSize: 15, color: "#555", marginBottom: 16 }}>
            「{emotion}」が「{bodyPart}」にあることに気づきました。<br />
            その感情に居場所を作ってあげましょう。3回深呼吸します。
          </p>
          {!breathing ? (
            <button className="next-btn" style={{ background: "#4A90A4" }} onClick={startBreathing}>
              深呼吸を始める 🌬️
            </button>
          ) : (
            <div style={{ padding: 30 }}>
              <div className={`breath-circle ${breathPhase}`}>
                <span style={{ fontSize: 18, color: "#fff", fontWeight: 600 }}>
                  {breathPhase === "inhale" ? "吸って..." : breathPhase === "hold" ? "止めて..." : "吐いて..."}
                </span>
              </div>
              <p style={{ marginTop: 16, color: "#888", fontSize: 13 }}>{breathCount + 1} / 3 回目</p>
            </div>
          )}
        </div>
      )}
      {step === 3 && (
        <div className="exercise-step fade-in" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🌊</div>
          <p style={{ fontSize: 16, color: "#4A90A4", fontWeight: 600, lineHeight: 1.8 }}>
            おつかれさまでした。
          </p>
          <p style={{ fontSize: 14, color: "#666", lineHeight: 1.8, marginTop: 8 }}>
            「{emotion}」を感じていること、それ自体は問題ではありません。<br />
            感情は波のように来て、やがて去っていきます。<br />
            あなたはその波を「観察する人」です。
          </p>
          <div style={{ background: "#f0f7f9", borderRadius: 12, padding: 16, marginTop: 16, textAlign: "left" }}>
            <p style={{ fontSize: 13, color: "#4A90A4", fontWeight: 600, marginBottom: 4 }}>📝 今日の気づき</p>
            <p style={{ fontSize: 13, color: "#666" }}>
              感情: {emotion}（強さ {intensity}/10）<br />
              体の場所: {bodyPart}<br />
              深呼吸で感情に居場所を作りました
            </p>
          </div>
          <button className="next-btn" onClick={() => { setStep(0); setEmotion(""); setBodyPart(""); setIntensity(5); }}>
            もう一度やる
          </button>
        </div>
      )}
    </div>
  );
}

function DefusionExercise() {
  const [techIdx, setTechIdx] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState("");
  const tech = DEFUSION_TECHNIQUES[techIdx];

  const applyTechnique = () => {
    if (!input.trim()) return;
    if (techIdx === 0) setResult(`「${input}」\n\n　　↓\n\n「${input}、という考えが自分にはある」`);
    else if (techIdx === 1) setResult(`「${input}」\n\nこの言葉を、好きなアニメキャラの声で3回想像してみてください。\n\n思考は「事実」ではなく、ただの「音」や「言葉の並び」です。`);
    else setResult(`あなたの思考パターン：\n「${input}」\n\n→ 次にこの思考が浮かんだら、\n「あ、また『${input}』が来たな」と気づいてみましょう。`);
  };

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {DEFUSION_TECHNIQUES.map((t, i) => (
          <button key={i} onClick={() => { setTechIdx(i); setResult(""); setInput(""); }}
            className={`chip-btn ${techIdx === i ? "active" : ""}`}
            style={techIdx === i ? { background: "#6B8E5A", color: "#fff", borderColor: "#6B8E5A" } : {}}>
            {t.name}
          </button>
        ))}
      </div>
      <div style={{ background: "#f4f8f2", borderRadius: 12, padding: 16 }}>
        <p style={{ fontSize: 14, color: "#555", lineHeight: 1.7 }}>{tech.instruction}</p>
        <p style={{ fontSize: 13, color: "#6B8E5A", marginTop: 8, fontStyle: "italic" }}>例: {tech.example}</p>
      </div>
      <textarea placeholder={tech.practice} value={input} onChange={e => setInput(e.target.value)}
        rows={3} style={{ width: "100%", padding: "12px 14px", border: "1px solid #ddd", borderRadius: 10, fontSize: 14, resize: "none", lineHeight: 1.6, boxSizing: "border-box", fontFamily: "inherit" }} />
      <button className="next-btn" style={{ background: "#6B8E5A" }} onClick={applyTechnique} disabled={!input.trim()}>
        脱フュージョンを試す 🍃
      </button>
      {result && (
        <div className="fade-in" style={{ background: "#f9fdf6", border: "2px solid #6B8E5A", borderRadius: 12, padding: 20, whiteSpace: "pre-line", fontSize: 15, lineHeight: 1.8, color: "#3D5A2E" }}>
          {result}
        </div>
      )}
    </div>
  );
}

function PresentMomentExercise() {
  const [phase, setPhase] = useState("intro");
  const [senses, setSenses] = useState({ see: [], hear: [], feel: [], smell: "", taste: "" });
  const [seeInput, setSeeInput] = useState("");
  const [hearInput, setHearInput] = useState("");
  const [feelInput, setFeelInput] = useState("");

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {phase === "intro" && (
        <div style={{ textAlign: "center" }}>
          <p style={{ fontSize: 15, color: "#555", lineHeight: 1.8, marginBottom: 16 }}>
            「5-4-3-2-1グラウンディング」を行います。<br />
            今の環境に五感を使って注意を向けましょう。
          </p>
          <button className="next-btn" style={{ background: "#C4956A" }} onClick={() => setPhase("see")}>
            始める 🔔
          </button>
        </div>
      )}
      {phase === "see" && (
        <div className="fade-in">
          <h4 style={{ color: "#C4956A", fontSize: 16, marginBottom: 8 }}>👁️ 目に見えるもの5つ</h4>
          <p style={{ fontSize: 13, color: "#888", marginBottom: 12 }}>今、周りを見渡して見えるものを5つ入力してください</p>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input type="text" value={seeInput} onChange={e => setSeeInput(e.target.value)}
              placeholder="見えるもの..." onKeyDown={e => { if (e.key === "Enter" && seeInput.trim() && senses.see.length < 5) { setSenses(s => ({ ...s, see: [...s.see, seeInput.trim()] })); setSeeInput(""); } }}
              style={{ flex: 1, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 }} />
            <button onClick={() => { if (seeInput.trim() && senses.see.length < 5) { setSenses(s => ({ ...s, see: [...s.see, seeInput.trim()] })); setSeeInput(""); } }}
              style={{ padding: "10px 16px", background: "#C4956A", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>追加</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {senses.see.map((s, i) => <span key={i} style={{ background: "#fdf3eb", color: "#C4956A", padding: "4px 12px", borderRadius: 20, fontSize: 13 }}>{s}</span>)}
          </div>
          <p style={{ fontSize: 13, color: "#aaa", marginTop: 4 }}>{senses.see.length}/5</p>
          {senses.see.length >= 5 && <button className="next-btn" style={{ background: "#C4956A" }} onClick={() => setPhase("hear")}>次へ →</button>}
        </div>
      )}
      {phase === "hear" && (
        <div className="fade-in">
          <h4 style={{ color: "#C4956A", fontSize: 16, marginBottom: 8 }}>👂 聞こえる音4つ</h4>
          <p style={{ fontSize: 13, color: "#888", marginBottom: 12 }}>耳をすませて、聞こえる音を4つ</p>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input type="text" value={hearInput} onChange={e => setHearInput(e.target.value)}
              placeholder="聞こえる音..." onKeyDown={e => { if (e.key === "Enter" && hearInput.trim() && senses.hear.length < 4) { setSenses(s => ({ ...s, hear: [...s.hear, hearInput.trim()] })); setHearInput(""); } }}
              style={{ flex: 1, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 }} />
            <button onClick={() => { if (hearInput.trim() && senses.hear.length < 4) { setSenses(s => ({ ...s, hear: [...s.hear, hearInput.trim()] })); setHearInput(""); } }}
              style={{ padding: "10px 16px", background: "#C4956A", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>追加</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {senses.hear.map((s, i) => <span key={i} style={{ background: "#fdf3eb", color: "#C4956A", padding: "4px 12px", borderRadius: 20, fontSize: 13 }}>{s}</span>)}
          </div>
          <p style={{ fontSize: 13, color: "#aaa", marginTop: 4 }}>{senses.hear.length}/4</p>
          {senses.hear.length >= 4 && <button className="next-btn" style={{ background: "#C4956A" }} onClick={() => setPhase("feel")}>次へ →</button>}
        </div>
      )}
      {phase === "feel" && (
        <div className="fade-in">
          <h4 style={{ color: "#C4956A", fontSize: 16, marginBottom: 8 }}>✋ 触れて感じるもの3つ</h4>
          <p style={{ fontSize: 13, color: "#888", marginBottom: 12 }}>今、体が触れているものの感触を3つ</p>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input type="text" value={feelInput} onChange={e => setFeelInput(e.target.value)}
              placeholder="感触..." onKeyDown={e => { if (e.key === "Enter" && feelInput.trim() && senses.feel.length < 3) { setSenses(s => ({ ...s, feel: [...s.feel, feelInput.trim()] })); setFeelInput(""); } }}
              style={{ flex: 1, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 }} />
            <button onClick={() => { if (feelInput.trim() && senses.feel.length < 3) { setSenses(s => ({ ...s, feel: [...s.feel, feelInput.trim()] })); setFeelInput(""); } }}
              style={{ padding: "10px 16px", background: "#C4956A", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>追加</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {senses.feel.map((s, i) => <span key={i} style={{ background: "#fdf3eb", color: "#C4956A", padding: "4px 12px", borderRadius: 20, fontSize: 13 }}>{s}</span>)}
          </div>
          <p style={{ fontSize: 13, color: "#aaa", marginTop: 4 }}>{senses.feel.length}/3</p>
          {senses.feel.length >= 3 && <button className="next-btn" style={{ background: "#C4956A" }} onClick={() => setPhase("smell")}>次へ →</button>}
        </div>
      )}
      {phase === "smell" && (
        <div className="fade-in">
          <h4 style={{ color: "#C4956A", fontSize: 16, marginBottom: 8 }}>👃 におい2つ</h4>
          <input type="text" value={senses.smell} onChange={e => setSenses(s => ({ ...s, smell: e.target.value }))}
            placeholder="感じるにおい..." style={{ width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
          {senses.smell && <button className="next-btn" style={{ background: "#C4956A" }} onClick={() => setPhase("taste")}>次へ →</button>}
        </div>
      )}
      {phase === "taste" && (
        <div className="fade-in">
          <h4 style={{ color: "#C4956A", fontSize: 16, marginBottom: 8 }}>👅 味覚1つ</h4>
          <input type="text" value={senses.taste} onChange={e => setSenses(s => ({ ...s, taste: e.target.value }))}
            placeholder="口の中の感覚..." style={{ width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, boxSizing: "border-box" }} />
          {senses.taste && <button className="next-btn" style={{ background: "#C4956A" }} onClick={() => setPhase("done")}>完了 →</button>}
        </div>
      )}
      {phase === "done" && (
        <div className="fade-in" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
          <p style={{ fontSize: 16, color: "#C4956A", fontWeight: 600 }}>「今、この瞬間」に戻ってきました</p>
          <p style={{ fontSize: 14, color: "#666", lineHeight: 1.8, marginTop: 8 }}>
            五感を通じて「今ここ」に注意を向けることで、<br />不安な未来や後悔の過去から離れることができます。
          </p>
          <div style={{ background: "#fdf3eb", borderRadius: 12, padding: 16, marginTop: 16, textAlign: "left" }}>
            <p style={{ fontSize: 13, color: "#C4956A", fontWeight: 600 }}>📝 あなたの「今ここ」</p>
            <p style={{ fontSize: 13, color: "#666", lineHeight: 1.7, marginTop: 4 }}>
              👁️ {senses.see.join("、")}<br />
              👂 {senses.hear.join("、")}<br />
              ✋ {senses.feel.join("、")}<br />
              👃 {senses.smell}<br />
              👅 {senses.taste}
            </p>
          </div>
          <button className="next-btn" style={{ background: "#C4956A" }} onClick={() => { setPhase("intro"); setSenses({ see: [], hear: [], feel: [], smell: "", taste: "" }); }}>
            もう一度やる
          </button>
        </div>
      )}
    </div>
  );
}

function SelfAsContextExercise() {
  const [step, setStep] = useState(0);
  const [roles, setRoles] = useState([]);
  const [roleInput, setRoleInput] = useState("");
  const [thoughts, setThoughts] = useState([]);
  const [thoughtInput, setThoughtInput] = useState("");

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {step === 0 && (
        <div>
          <p style={{ fontSize: 15, color: "#555", lineHeight: 1.8, marginBottom: 12 }}>
            まず、あなたが普段「自分」だと思っている役割を書き出してみましょう。
          </p>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input type="text" value={roleInput} onChange={e => setRoleInput(e.target.value)}
              placeholder="例: 利用者、子ども、友人..." onKeyDown={e => { if (e.key === "Enter" && roleInput.trim()) { setRoles(r => [...r, roleInput.trim()]); setRoleInput(""); } }}
              style={{ flex: 1, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 }} />
            <button onClick={() => { if (roleInput.trim()) { setRoles(r => [...r, roleInput.trim()]); setRoleInput(""); } }}
              style={{ padding: "10px 16px", background: "#8B7BA8", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>追加</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {roles.map((r, i) => <span key={i} style={{ background: "#f3f0f8", color: "#8B7BA8", padding: "4px 12px", borderRadius: 20, fontSize: 13 }}>{r}</span>)}
          </div>
          {roles.length >= 1 && <button className="next-btn" style={{ background: "#8B7BA8" }} onClick={() => setStep(1)}>次へ →</button>}
        </div>
      )}
      {step === 1 && (
        <div className="fade-in">
          <p style={{ fontSize: 15, color: "#555", lineHeight: 1.8, marginBottom: 12 }}>
            次に、自分についてよく浮かぶ思考やラベルを書いてみましょう。
          </p>
          <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
            <input type="text" value={thoughtInput} onChange={e => setThoughtInput(e.target.value)}
              placeholder="例: 頑張りが足りない、弱い..." onKeyDown={e => { if (e.key === "Enter" && thoughtInput.trim()) { setThoughts(t => [...t, thoughtInput.trim()]); setThoughtInput(""); } }}
              style={{ flex: 1, padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14 }} />
            <button onClick={() => { if (thoughtInput.trim()) { setThoughts(t => [...t, thoughtInput.trim()]); setThoughtInput(""); } }}
              style={{ padding: "10px 16px", background: "#8B7BA8", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 14 }}>追加</button>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {thoughts.map((t, i) => <span key={i} style={{ background: "#f3f0f8", color: "#8B7BA8", padding: "4px 12px", borderRadius: 20, fontSize: 13 }}>{t}</span>)}
          </div>
          {thoughts.length >= 1 && <button className="next-btn" style={{ background: "#8B7BA8" }} onClick={() => setStep(2)}>次へ →</button>}
        </div>
      )}
      {step === 2 && (
        <div className="fade-in" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🪞</div>
          <div style={{ background: "#f3f0f8", borderRadius: 16, padding: 24, maxWidth: 400, margin: "0 auto" }}>
            <p style={{ fontSize: 14, color: "#8B7BA8", fontWeight: 600, marginBottom: 16 }}>あなたの「観察する自己」からの視点</p>
            <div style={{ textAlign: "left", lineHeight: 2 }}>
              <p style={{ fontSize: 14, color: "#666" }}>
                あなたには {roles.map((r, i) => <span key={i} style={{ fontWeight: 600, color: "#5A4D70" }}>「{r}」</span>).reduce((a, b) => <>{a}、{b}</>)} という役割があります。
              </p>
              <p style={{ fontSize: 14, color: "#666", marginTop: 8 }}>
                そして {thoughts.map((t, i) => <span key={i} style={{ fontWeight: 600, color: "#5A4D70" }}>「{t}」</span>).reduce((a, b) => <>{a}、{b}</>)} という考えがあります。
              </p>
              <p style={{ fontSize: 14, color: "#8B7BA8", marginTop: 16, fontWeight: 600, lineHeight: 1.8 }}>
                でも、これらの役割や考えは、<br />空に浮かぶ雲のようなもの。<br />
                あなた自身は、それを見ている<br />「空」そのものです。
              </p>
            </div>
          </div>
          <p style={{ fontSize: 13, color: "#888", marginTop: 16, lineHeight: 1.7 }}>
            役割や考えは変わっても、それを「観察している自分」は変わりません。<br />
            この視点が「文脈としての自己」です。
          </p>
          <button className="next-btn" style={{ background: "#8B7BA8" }} onClick={() => { setStep(0); setRoles([]); setThoughts([]); }}>
            もう一度やる
          </button>
        </div>
      )}
    </div>
  );
}

function ValuesExercise() {
  const [ratings, setRatings] = useState({});
  const [step, setStep] = useState(0);
  const [topValues, setTopValues] = useState([]);
  const [valueActions, setValueActions] = useState({});

  const handleRate = (id, importance, living) => {
    setRatings(r => ({ ...r, [id]: { importance, living: living ?? r[id]?.living ?? 5 } }));
  };

  const proceed = () => {
    const sorted = Object.entries(ratings)
      .filter(([, v]) => v.importance >= 7)
      .sort((a, b) => (b[1].importance - b[1].living) - (a[1].importance - a[1].living));
    setTopValues(sorted.slice(0, 3).map(([id]) => VALUE_DOMAINS.find(d => d.id === id)));
    setStep(1);
  };

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {step === 0 && (
        <>
          <p style={{ fontSize: 15, color: "#555", lineHeight: 1.8 }}>
            各領域について「大切さ」と「今の満足度」を評価してください。
          </p>
          {VALUE_DOMAINS.map(d => (
            <div key={d.id} style={{ background: "#fdf5f5", borderRadius: 12, padding: 14 }}>
              <p style={{ fontWeight: 600, fontSize: 14, color: "#B8565C", marginBottom: 8 }}>{d.icon} {d.label}</p>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ fontSize: 12, color: "#888", minWidth: 60 }}>大切さ</span>
                <input type="range" min={1} max={10} value={ratings[d.id]?.importance ?? 5}
                  onChange={e => handleRate(d.id, Number(e.target.value), ratings[d.id]?.living)}
                  style={{ flex: 1, accentColor: "#B8565C" }} />
                <span style={{ fontSize: 14, fontWeight: 600, color: "#B8565C", minWidth: 24 }}>{ratings[d.id]?.importance ?? 5}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 12, color: "#888", minWidth: 60 }}>満足度</span>
                <input type="range" min={1} max={10} value={ratings[d.id]?.living ?? 5}
                  onChange={e => handleRate(d.id, ratings[d.id]?.importance ?? 5, Number(e.target.value))}
                  style={{ flex: 1, accentColor: "#D4A047" }} />
                <span style={{ fontSize: 14, fontWeight: 600, color: "#D4A047", minWidth: 24 }}>{ratings[d.id]?.living ?? 5}</span>
              </div>
            </div>
          ))}
          <button className="next-btn" style={{ background: "#B8565C" }} onClick={proceed}
            disabled={Object.keys(ratings).length < 3}>
            分析する 🧭
          </button>
        </>
      )}
      {step === 1 && (
        <div className="fade-in" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🧭</div>
          <p style={{ fontSize: 16, color: "#B8565C", fontWeight: 600, marginBottom: 16 }}>
            あなたが今、注力すべき価値領域
          </p>
          {topValues.length === 0 ? (
            <p style={{ color: "#888" }}>大切さ7以上の領域がありませんでした。もう一度評価してみましょう。</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {topValues.map((v, i) => (
                <div key={v.id} style={{ background: "#fdf5f5", borderRadius: 12, padding: 16, textAlign: "left" }}>
                  <p style={{ fontWeight: 600, color: "#B8565C", fontSize: 15 }}>
                    {i + 1}. {v.icon} {v.label}
                  </p>
                  <p style={{ fontSize: 13, color: "#888", marginTop: 4 }}>
                    大切さ: {ratings[v.id].importance} / 満足度: {ratings[v.id].living}
                    　→ ギャップ: {ratings[v.id].importance - ratings[v.id].living}
                  </p>
                  <textarea placeholder={`この価値に沿った小さな一歩は？`}
                    value={valueActions[v.id] || ""} onChange={e => setValueActions(a => ({ ...a, [v.id]: e.target.value }))}
                    rows={2} style={{ width: "100%", marginTop: 8, padding: "8px 12px", border: "1px solid #e0c8ca", borderRadius: 8, fontSize: 13, resize: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
                </div>
              ))}
            </div>
          )}
          <button className="next-btn" style={{ background: "#B8565C" }} onClick={() => { setStep(0); setRatings({}); setValueActions({}); }}>
            もう一度やる
          </button>
        </div>
      )}
    </div>
  );
}

function CommittedActionExercise() {
  const [value, setValue] = useState("");
  const [goal, setGoal] = useState("");
  const [barriers, setBarriers] = useState("");
  const [willingness, setWillingness] = useState("");
  const [step, setStep] = useState(0);

  return (
    <div className="fade-in" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      {step === 0 && (
        <>
          <p style={{ fontSize: 15, color: "#555", lineHeight: 1.8 }}>
            価値に基づいた行動計画を立てましょう。SMARTゴールの考え方を使います。
          </p>
          <div>
            <label style={{ fontSize: 13, color: "#D4A047", fontWeight: 600 }}>🧭 大切にしている価値</label>
            <input type="text" value={value} onChange={e => setValue(e.target.value)} placeholder="例: 人とのつながり"
              style={{ width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginTop: 4, boxSizing: "border-box" }} />
          </div>
          <div>
            <label style={{ fontSize: 13, color: "#D4A047", fontWeight: 600 }}>👣 今週できる小さな一歩（具体的に）</label>
            <textarea value={goal} onChange={e => setGoal(e.target.value)} placeholder="例: 水曜日に、同じ通所先の○○さんに挨拶する"
              rows={2} style={{ width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginTop: 4, resize: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
          </div>
          <div>
            <label style={{ fontSize: 13, color: "#D4A047", fontWeight: 600 }}>🧱 予想される障壁</label>
            <textarea value={barriers} onChange={e => setBarriers(e.target.value)} placeholder="例: 緊張して声が出ないかもしれない"
              rows={2} style={{ width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginTop: 4, resize: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
          </div>
          <div>
            <label style={{ fontSize: 13, color: "#D4A047", fontWeight: 600 }}>🌊 その障壁が現れたとき、どう対応する？（ACTの視点で）</label>
            <textarea value={willingness} onChange={e => setWillingness(e.target.value)}
              placeholder="例: 緊張という感情があることに気づき、それでも挨拶するという行動を選ぶ"
              rows={2} style={{ width: "100%", padding: "10px 14px", border: "1px solid #ddd", borderRadius: 8, fontSize: 14, marginTop: 4, resize: "none", boxSizing: "border-box", fontFamily: "inherit" }} />
          </div>
          {value && goal && (
            <button className="next-btn" style={{ background: "#D4A047" }} onClick={() => setStep(1)}>
              行動計画を確認する 👣
            </button>
          )}
        </>
      )}
      {step === 1 && (
        <div className="fade-in" style={{ textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>👣</div>
          <p style={{ fontSize: 16, color: "#D4A047", fontWeight: 600, marginBottom: 16 }}>あなたのコミットメント</p>
          <div style={{ background: "#fdf8ed", border: "2px solid #D4A047", borderRadius: 16, padding: 24, textAlign: "left", lineHeight: 2 }}>
            <p style={{ fontSize: 14, color: "#666" }}>
              <strong style={{ color: "#D4A047" }}>価値:</strong> {value}
            </p>
            <p style={{ fontSize: 14, color: "#666" }}>
              <strong style={{ color: "#D4A047" }}>行動:</strong> {goal}
            </p>
            {barriers && <p style={{ fontSize: 14, color: "#666" }}>
              <strong style={{ color: "#D4A047" }}>予想される障壁:</strong> {barriers}
            </p>}
            {willingness && <p style={{ fontSize: 14, color: "#666" }}>
              <strong style={{ color: "#D4A047" }}>対応計画:</strong> {willingness}
            </p>}
          </div>
          <p style={{ fontSize: 13, color: "#888", marginTop: 16, lineHeight: 1.7 }}>
            完璧にできなくても大丈夫。大切なのは、<br />価値の方向に向かって一歩を踏み出すことです。
          </p>
          <button className="next-btn" style={{ background: "#D4A047" }} onClick={() => { setStep(0); setValue(""); setGoal(""); setBarriers(""); setWillingness(""); }}>
            新しい計画を立てる
          </button>
        </div>
      )}
    </div>
  );
}

// --- Main App ---
export default function ACTApp() {
  const [screen, setScreen] = useState("home");
  const [selectedProcess, setSelectedProcess] = useState(null);
  const [showEvidence, setShowEvidence] = useState(false);

  const renderExercise = () => {
    switch (selectedProcess?.id) {
      case "acceptance": return <AcceptanceExercise />;
      case "defusion": return <DefusionExercise />;
      case "present": return <PresentMomentExercise />;
      case "self": return <SelfAsContextExercise />;
      case "values": return <ValuesExercise />;
      case "action": return <CommittedActionExercise />;
      default: return null;
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@400;500;700&family=Noto+Sans+JP:wght@300;400;500;600;700&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        .act-app {
          font-family: 'Noto Sans JP', 'Zen Maru Gothic', sans-serif;
          min-height: 100vh;
          background: #FAFAF7;
          color: #333;
        }
        .act-header {
          background: linear-gradient(135deg, #2C3E50 0%, #34495E 50%, #2C3E50 100%);
          padding: 32px 24px 28px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .act-header::before {
          content: '';
          position: absolute;
          top: -50%;
          left: -50%;
          width: 200%;
          height: 200%;
          background: radial-gradient(circle at 30% 40%, rgba(255,255,255,0.04) 0%, transparent 50%),
                      radial-gradient(circle at 70% 60%, rgba(255,255,255,0.03) 0%, transparent 40%);
          pointer-events: none;
        }
        .act-header h1 {
          font-family: 'Zen Maru Gothic', sans-serif;
          font-size: 24px;
          font-weight: 700;
          color: #fff;
          letter-spacing: 2px;
          position: relative;
        }
        .act-header p {
          color: rgba(255,255,255,0.6);
          font-size: 12px;
          margin-top: 6px;
          letter-spacing: 1px;
          position: relative;
        }
        .hex-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          padding: 20px;
          max-width: 500px;
          margin: 0 auto;
        }
        .hex-card {
          background: #fff;
          border-radius: 16px;
          padding: 20px 16px;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 2px solid transparent;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          position: relative;
          overflow: hidden;
        }
        .hex-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 4px;
          border-radius: 16px 16px 0 0;
        }
        .hex-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(0,0,0,0.08);
        }
        .hex-card:active {
          transform: scale(0.98);
        }
        .hex-icon { font-size: 28px; margin-bottom: 8px; }
        .hex-title { font-family: 'Zen Maru Gothic', sans-serif; font-weight: 700; font-size: 15px; margin-bottom: 2px; }
        .hex-sub { font-size: 11px; color: #999; }

        .detail-screen {
          max-width: 500px;
          margin: 0 auto;
          padding: 0 20px 40px;
        }
        .back-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: none;
          border: none;
          font-size: 14px;
          color: #888;
          cursor: pointer;
          padding: 16px 0;
          font-family: inherit;
        }
        .back-btn:hover { color: #555; }
        .detail-hero {
          border-radius: 20px;
          padding: 28px 24px;
          color: #fff;
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
        }
        .detail-hero::after {
          content: '';
          position: absolute;
          top: 0; right: 0; bottom: 0; left: 0;
          background: radial-gradient(circle at 80% 20%, rgba(255,255,255,0.12) 0%, transparent 60%);
          pointer-events: none;
        }
        .detail-hero h2 {
          font-family: 'Zen Maru Gothic', sans-serif;
          font-size: 22px;
          font-weight: 700;
          margin-bottom: 4px;
          position: relative;
          z-index: 1;
        }
        .detail-hero .subtitle {
          font-size: 13px;
          opacity: 0.8;
          position: relative;
          z-index: 1;
        }
        .detail-hero .hero-icon {
          font-size: 48px;
          position: absolute;
          right: 20px;
          top: 50%;
          transform: translateY(-50%);
          opacity: 0.3;
          z-index: 0;
        }
        .detail-desc {
          font-size: 14px;
          line-height: 1.8;
          color: #666;
          margin-bottom: 16px;
        }
        .evidence-toggle {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: none;
          border: 1px solid #ddd;
          border-radius: 8px;
          padding: 6px 14px;
          font-size: 12px;
          color: #888;
          cursor: pointer;
          margin-bottom: 20px;
          font-family: inherit;
          transition: all 0.2s;
        }
        .evidence-toggle:hover { border-color: #aaa; color: #555; }
        .evidence-box {
          background: #f8f8f5;
          border-left: 3px solid #ccc;
          padding: 12px 16px;
          margin-bottom: 20px;
          font-size: 12px;
          line-height: 1.7;
          color: #777;
          border-radius: 0 8px 8px 0;
        }
        .exercise-card {
          background: #fff;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
        }
        .exercise-card h3 {
          font-family: 'Zen Maru Gothic', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #444;
          margin-bottom: 16px;
        }
        .chip-btn {
          padding: 8px 16px;
          border: 1px solid #ddd;
          border-radius: 24px;
          background: #fff;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
          color: #555;
        }
        .chip-btn:hover { border-color: #aaa; background: #f8f8f5; }
        .chip-btn.active { background: #4A90A4; color: #fff; border-color: #4A90A4; }
        .next-btn {
          display: block;
          width: 100%;
          margin-top: 16px;
          padding: 14px;
          border: none;
          border-radius: 12px;
          background: #4A90A4;
          color: #fff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-family: inherit;
        }
        .next-btn:hover { opacity: 0.9; transform: translateY(-1px); }
        .next-btn:disabled { opacity: 0.4; cursor: default; transform: none; }
        .fade-in {
          animation: fadeIn 0.4s ease;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .breath-circle {
          width: 140px;
          height: 140px;
          border-radius: 50%;
          background: rgba(74, 144, 164, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          transition: all 2.5s ease;
        }
        .breath-circle.inhale {
          transform: scale(1.3);
          background: rgba(74, 144, 164, 0.7);
        }
        .breath-circle.hold {
          transform: scale(1.3);
          background: rgba(74, 144, 164, 0.5);
        }
        .breath-circle.exhale {
          transform: scale(0.8);
          background: rgba(74, 144, 164, 0.3);
        }
        .home-intro {
          max-width: 500px;
          margin: 0 auto;
          padding: 16px 20px 4px;
        }
        .home-intro p {
          font-size: 13px;
          color: #888;
          line-height: 1.7;
          text-align: center;
        }
        .footer-note {
          max-width: 500px;
          margin: 0 auto;
          padding: 8px 20px 32px;
          text-align: center;
        }
        .footer-note p {
          font-size: 11px;
          color: #bbb;
          line-height: 1.6;
        }
      `}</style>
      <div className="act-app">
        <div className="act-header">
          <h1>ACT ワークブック</h1>
          <p>Acceptance and Commitment Therapy</p>
        </div>

        {screen === "home" && (
          <>
            <div className="home-intro">
              <p>6つのコアプロセスから、取り組みたいものを選んでください。</p>
            </div>
            <div className="hex-grid">
              {ACT_PROCESSES.map((proc, i) => (
                <div key={proc.id} className="hex-card" onClick={() => { setSelectedProcess(proc); setScreen("detail"); setShowEvidence(false); }}
                  style={{ animationDelay: `${i * 0.05}s` }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 4, background: proc.bgGrad, borderRadius: "16px 16px 0 0" }} />
                  <div className="hex-icon">{proc.icon}</div>
                  <div className="hex-title" style={{ color: proc.color }}>{proc.title}</div>
                  <div className="hex-sub">{proc.subtitle}</div>
                </div>
              ))}
            </div>
            <div className="footer-note">
              <p>
                ACT（アクセプタンス＆コミットメント・セラピー）は、<br />
                Steven C. Hayes らによって開発された<br />
                エビデンスに基づく心理療法です。
              </p>
            </div>
          </>
        )}

        {screen === "detail" && selectedProcess && (
          <div className="detail-screen fade-in">
            <button className="back-btn" onClick={() => setScreen("home")}>
              ← ホームに戻る
            </button>
            <div className="detail-hero" style={{ background: selectedProcess.bgGrad }}>
              <h2>{selectedProcess.title}</h2>
              <div className="subtitle">{selectedProcess.subtitle}</div>
              <div className="hero-icon">{selectedProcess.icon}</div>
            </div>
            <p className="detail-desc">{selectedProcess.description}</p>
            <button className="evidence-toggle" onClick={() => setShowEvidence(!showEvidence)}>
              📄 エビデンス {showEvidence ? "▲" : "▼"}
            </button>
            {showEvidence && (
              <div className="evidence-box fade-in">
                {selectedProcess.evidence}
              </div>
            )}
            <div className="exercise-card">
              <h3>エクササイズ</h3>
              {renderExercise()}
            </div>
          </div>
        )}
      </div>
    </>
  );
}