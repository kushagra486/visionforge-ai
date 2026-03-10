import { useState, useEffect, useRef, useCallback } from "react";

const MODELS = {
  video: [
    { id: "stabilityai/stable-video-diffusion", name: "Stable Video Diffusion", provider: "Hugging Face", desc: "Image-to-video generation", free: true },
    { id: "ali-vilab/modelscope-text2video", name: "ModelScope Text2Video", provider: "Hugging Face", desc: "Text-to-video synthesis", free: true },
    { id: "cerspense/zeroscope_v2_576w", name: "ZeroScope v2", provider: "Hugging Face", desc: "High quality text-to-video", free: true },
    { id: "damo-vilab/text-to-video-ms-1.7b", name: "DAMO Text2Video", provider: "Hugging Face", desc: "1.7B param video model", free: true },
  ],
  audio: [
    { id: "facebook/musicgen-small", name: "MusicGen Small", provider: "Meta/HF", desc: "AI music generation", free: true },
    { id: "suno/bark", name: "Bark", provider: "Suno/HF", desc: "Text-to-speech & effects", free: true },
    { id: "microsoft/speecht5_tts", name: "SpeechT5", provider: "Microsoft/HF", desc: "Neural text-to-speech", free: true },
  ],
  image: [
    { id: "stabilityai/stable-diffusion-xl", name: "SDXL", provider: "Stability AI", desc: "High-res image generation", free: true },
    { id: "black-forest-labs/FLUX.1-schnell", name: "FLUX.1 Schnell", provider: "Black Forest", desc: "Fast image generation", free: true },
  ],
};

const STYLES = [
  { id: "cinematic", name: "Cinematic", icon: "🎬", color: "#e74c3c" },
  { id: "anime", name: "Anime", icon: "🌸", color: "#e84393" },
  { id: "3d-animation", name: "3D Animation", icon: "🎮", color: "#6c5ce7" },
  { id: "watercolor", name: "Watercolor", icon: "🎨", color: "#00b894" },
  { id: "pixel-art", name: "Pixel Art", icon: "👾", color: "#fdcb6e" },
  { id: "realistic", name: "Realistic", icon: "📷", color: "#0984e3" },
  { id: "cartoon", name: "Cartoon", icon: "🖍️", color: "#ff7675" },
  { id: "cyberpunk", name: "Cyberpunk", icon: "🌆", color: "#a29bfe" },
  { id: "stop-motion", name: "Stop Motion", icon: "🧸", color: "#fab1a0" },
  { id: "sketch", name: "Sketch", icon: "✏️", color: "#636e72" },
];

const DURATIONS = [
  { value: 4, label: "4s" },
  { value: 8, label: "8s" },
  { value: 15, label: "15s" },
  { value: 30, label: "30s" },
  { value: 60, label: "60s" },
];

// Particle system
function Particles() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    const particles = [];
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width, y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 0.5, o: Math.random() * 0.4 + 0.1,
      });
    }
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = canvas.width; if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height; if (p.y > canvas.height) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(167, 139, 250, ${p.o})`; ctx.fill();
      });
      particles.forEach((a, i) => {
        particles.slice(i + 1).forEach((b) => {
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 120) {
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(167, 139, 250, ${0.06 * (1 - d / 120)})`;
            ctx.stroke();
          }
        });
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />;
}

// Waveform visualizer
function Waveform({ active }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 3, height: 32, justifyContent: "center" }}>
      {Array.from({ length: 24 }).map((_, i) => (
        <div key={i} style={{
          width: 3, borderRadius: 2,
          background: "linear-gradient(180deg, #a78bfa, #6d28d9)",
          height: active ? `${Math.random() * 24 + 8}px` : "4px",
          transition: "height 0.15s ease",
          animation: active ? `wave 0.8s ease-in-out ${i * 0.04}s infinite alternate` : "none",
        }} />
      ))}
    </div>
  );
}

// Progress ring
function ProgressRing({ progress, size = 120 }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(167,139,250,0.1)" strokeWidth="6" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="url(#grad)" strokeWidth="6"
        strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.5s ease" }} />
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#6d28d9" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function AIVideoStudio() {
  const [step, setStep] = useState(0); // 0=home, 1=create, 2=generating, 3=result
  const [prompt, setPrompt] = useState("");
  const [negPrompt, setNegPrompt] = useState("");
  const [style, setStyle] = useState("cinematic");
  const [orientation, setOrientation] = useState("landscape");
  const [duration, setDuration] = useState(8);
  const [fps, setFps] = useState(24);
  const [videoModel, setVideoModel] = useState(MODELS.video[0].id);
  const [audioModel, setAudioModel] = useState(MODELS.audio[0].id);
  const [audioType, setAudioType] = useState("music"); // music, voiceover, both, none
  const [audioPrompt, setAudioPrompt] = useState("");
  const [voiceText, setVoiceText] = useState("");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [history, setHistory] = useState([]);
  const [showModels, setShowModels] = useState(false);
  const [activeTab, setActiveTab] = useState("prompt");
  const timerRef = useRef(null);

  const resolution = orientation === "landscape" ? "1280×720" : orientation === "portrait" ? "720×1280" : "1080×1080";

  const simulateGeneration = useCallback(() => {
    setStep(2); setGenerating(true); setProgress(0);
    const stages = [
      { p: 15, label: "Initializing video model..." },
      { p: 30, label: "Generating keyframes..." },
      { p: 50, label: "Interpolating motion..." },
      { p: 65, label: "Applying style transfer..." },
      { p: 75, label: "Generating audio track..." },
      { p: 85, label: "Synchronizing audio & video..." },
      { p: 95, label: "Encoding final output..." },
      { p: 100, label: "Complete!" },
    ];
    let i = 0;
    timerRef.current = setInterval(() => {
      if (i < stages.length) {
        setProgress(stages[i].p); setProgressLabel(stages[i].label); i++;
      } else {
        clearInterval(timerRef.current);
        setGenerating(false); setStep(3);
        setHistory((h) => [{
          id: Date.now(), prompt, style, orientation, duration, resolution,
          videoModel: MODELS.video.find(m => m.id === videoModel)?.name,
          audioType, timestamp: new Date().toLocaleString(),
        }, ...h]);
      }
    }, 1200);
  }, [prompt, style, orientation, duration, resolution, videoModel, audioType]);

  useEffect(() => () => clearInterval(timerRef.current), []);

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    @keyframes wave { 0% { height: 4px; } 100% { height: 28px; } }
    @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
    @keyframes pulse { 0%,100% { opacity: 0.6; } 50% { opacity: 1; } }
    @keyframes slideUp { from { opacity:0; transform: translateY(30px); } to { opacity:1; transform: translateY(0); } }
    @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
    @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes glow { 0%,100% { box-shadow: 0 0 20px rgba(167,139,250,0.3); } 50% { box-shadow: 0 0 40px rgba(167,139,250,0.6); } }
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); }
    ::-webkit-scrollbar-thumb { background: rgba(167,139,250,0.3); border-radius: 3px; }
    textarea:focus, input:focus, select:focus { outline: none; }
  `;

  const s = {
    root: { fontFamily: "'Outfit', sans-serif", background: "#0a0a0f", color: "#e2e0ea", minHeight: "100vh", position: "relative", overflow: "hidden" },
    nav: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 32px", borderBottom: "1px solid rgba(167,139,250,0.08)", backdropFilter: "blur(20px)", background: "rgba(10,10,15,0.8)", position: "sticky", top: 0, zIndex: 100 },
    logo: { fontFamily: "'Space Mono', monospace", fontSize: 22, fontWeight: 700, background: "linear-gradient(135deg, #a78bfa, #6d28d9, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: -1 },
    badge: { fontSize: 10, padding: "3px 8px", borderRadius: 20, background: "rgba(167,139,250,0.15)", color: "#a78bfa", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" },
    btn: { padding: "12px 28px", borderRadius: 12, border: "none", cursor: "pointer", fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 15, transition: "all 0.3s ease" },
    btnPrimary: { background: "linear-gradient(135deg, #7c3aed, #6d28d9, #5b21b6)", color: "#fff", boxShadow: "0 4px 24px rgba(109,40,217,0.4)" },
    btnGhost: { background: "rgba(167,139,250,0.08)", color: "#a78bfa", border: "1px solid rgba(167,139,250,0.15)" },
    card: { background: "rgba(255,255,255,0.02)", border: "1px solid rgba(167,139,250,0.08)", borderRadius: 20, padding: 28, backdropFilter: "blur(10px)" },
    input: { width: "100%", padding: "14px 18px", borderRadius: 12, border: "1px solid rgba(167,139,250,0.12)", background: "rgba(255,255,255,0.03)", color: "#e2e0ea", fontFamily: "'Outfit', sans-serif", fontSize: 15, transition: "border-color 0.3s ease" },
    label: { fontSize: 13, fontWeight: 600, color: "#a78bfa", letterSpacing: 0.5, marginBottom: 8, display: "block", textTransform: "uppercase", fontFamily: "'Space Mono', monospace" },
    mono: { fontFamily: "'Space Mono', monospace" },
  };

  // HOME SCREEN
  if (step === 0) return (
    <div style={s.root}>
      <style>{css}</style>
      <Particles />
      <nav style={s.nav}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28 }}>◆</span>
          <span style={s.logo}>VISIONFORGE</span>
          <span style={s.badge}>AI Studio</span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button style={{ ...s.btn, ...s.btnGhost, padding: "8px 16px", fontSize: 13 }}
            onClick={() => setShowModels(!showModels)}>
            {showModels ? "✕ Close" : "⚡ Models"}
          </button>
        </div>
      </nav>

      {showModels && (
        <div style={{ padding: "0 32px", animation: "slideUp 0.4s ease" }}>
          <div style={{ ...s.card, margin: "20px 0", maxWidth: 900, marginLeft: "auto", marginRight: "auto" }}>
            <h3 style={{ ...s.mono, fontSize: 14, color: "#a78bfa", marginBottom: 20 }}>FREE OPEN-SOURCE MODELS USED</h3>
            {Object.entries(MODELS).map(([cat, models]) => (
              <div key={cat} style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, color: "#636e72", textTransform: "uppercase", letterSpacing: 2, marginBottom: 12, ...s.mono }}>
                  {cat === "video" ? "🎬" : cat === "audio" ? "🔊" : "🖼️"} {cat} models
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
                  {models.map((m) => (
                    <div key={m.id} style={{ padding: 16, borderRadius: 12, background: "rgba(167,139,250,0.04)", border: "1px solid rgba(167,139,250,0.08)" }}>
                      <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{m.name}</div>
                      <div style={{ fontSize: 11, color: "#8b8598", marginBottom: 6 }}>{m.desc}</div>
                      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
                        <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 6, background: "rgba(0,184,148,0.15)", color: "#00b894", ...s.mono }}>FREE</span>
                        <span style={{ fontSize: 10, color: "#636e72" }}>{m.provider}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div style={{ padding: 16, borderRadius: 12, background: "rgba(167,139,250,0.04)", border: "1px dashed rgba(167,139,250,0.15)", marginTop: 8 }}>
              <div style={{ fontSize: 13, color: "#8b8598", lineHeight: 1.7 }}>
                <strong style={{ color: "#a78bfa" }}>How it works:</strong> All models run via <strong>Hugging Face Inference API</strong> (free tier) 
                or locally via <strong>ComfyUI / Diffusers</strong>. Video frames are generated, interpolated with <strong>RIFE/FILM</strong>, 
                audio is synthesized and muxed with <strong>FFmpeg</strong>. Zero cost, fully open-source pipeline.
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: showModels ? "50vh" : "80vh", padding: "40px 32px", position: "relative", zIndex: 1 }}>
        <div style={{ animation: "float 4s ease-in-out infinite", marginBottom: 32 }}>
          <div style={{ width: 80, height: 80, borderRadius: 24, background: "linear-gradient(135deg, #7c3aed, #6d28d9)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, boxShadow: "0 8px 40px rgba(109,40,217,0.4)" }}>
            ▶
          </div>
        </div>
        <h1 style={{ fontSize: "clamp(36px, 6vw, 72px)", fontWeight: 900, textAlign: "center", lineHeight: 1.05, marginBottom: 20, letterSpacing: -2 }}>
          <span style={{ background: "linear-gradient(135deg, #fff, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Create AI Videos</span>
          <br />
          <span style={{ background: "linear-gradient(135deg, #a78bfa, #6d28d9)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>With Open Source</span>
        </h1>
        <p style={{ fontSize: 18, color: "#8b8598", textAlign: "center", maxWidth: 560, lineHeight: 1.7, marginBottom: 40 }}>
          Generate stunning animated videos with AI-powered text-to-video, audio synthesis, 
          and style transfer — all using 100% free, open-source models.
        </p>
        <button style={{ ...s.btn, ...s.btnPrimary, padding: "16px 48px", fontSize: 18, borderRadius: 16 }}
          onClick={() => setStep(1)}
          onMouseEnter={(e) => { e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = "0 8px 32px rgba(109,40,217,0.6)"; }}
          onMouseLeave={(e) => { e.target.style.transform = "translateY(0)"; e.target.style.boxShadow = "0 4px 24px rgba(109,40,217,0.4)"; }}>
          Start Creating →
        </button>

        <div style={{ display: "flex", gap: 32, marginTop: 60, flexWrap: "wrap", justifyContent: "center" }}>
          {[
            { icon: "🎬", title: "Text to Video", desc: "Describe your scene" },
            { icon: "🔊", title: "AI Audio", desc: "Music & voiceover" },
            { icon: "📐", title: "Any Format", desc: "Portrait & landscape" },
            { icon: "🎨", title: "10+ Styles", desc: "Anime to cinematic" },
          ].map((f, i) => (
            <div key={i} style={{ textAlign: "center", animation: `slideUp 0.6s ease ${i * 0.1}s both` }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 12, color: "#636e72" }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {history.length > 0 && (
        <div style={{ padding: "0 32px 40px", maxWidth: 900, margin: "0 auto" }}>
          <h3 style={{ ...s.mono, fontSize: 13, color: "#a78bfa", marginBottom: 16 }}>RECENT GENERATIONS</h3>
          <div style={{ display: "grid", gap: 12 }}>
            {history.slice(0, 5).map((h) => (
              <div key={h.id} style={{ ...s.card, padding: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>{h.prompt.slice(0, 60)}...</div>
                  <div style={{ fontSize: 11, color: "#636e72", display: "flex", gap: 12 }}>
                    <span>{h.style}</span><span>{h.resolution}</span><span>{h.duration}s</span><span>{h.videoModel}</span>
                  </div>
                </div>
                <span style={{ fontSize: 11, color: "#636e72" }}>{h.timestamp}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // CREATION SCREEN
  if (step === 1) return (
    <div style={s.root}>
      <style>{css}</style>
      <Particles />
      <nav style={s.nav}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28, cursor: "pointer" }} onClick={() => setStep(0)}>◆</span>
          <span style={s.logo}>VISIONFORGE</span>
        </div>
        <button style={{ ...s.btn, ...s.btnGhost, padding: "8px 16px", fontSize: 13 }} onClick={() => setStep(0)}>← Back</button>
      </nav>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px", position: "relative", zIndex: 1 }}>
        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 28, background: "rgba(255,255,255,0.02)", borderRadius: 14, padding: 4, border: "1px solid rgba(167,139,250,0.06)" }}>
          {[
            { id: "prompt", label: "✍️ Prompt" },
            { id: "style", label: "🎨 Style" },
            { id: "settings", label: "⚙️ Settings" },
            { id: "audio", label: "🔊 Audio" },
          ].map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{
                ...s.btn, flex: 1, padding: "12px 16px", fontSize: 14, borderRadius: 10,
                background: activeTab === tab.id ? "rgba(167,139,250,0.12)" : "transparent",
                color: activeTab === tab.id ? "#a78bfa" : "#636e72",
                border: activeTab === tab.id ? "1px solid rgba(167,139,250,0.2)" : "1px solid transparent",
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 28 }}>
          {/* Main Panel */}
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            {activeTab === "prompt" && (
              <div style={s.card}>
                <label style={s.label}>Describe Your Video</label>
                <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A majestic dragon soaring over a misty mountain range at sunrise, with golden light filtering through clouds, cinematic camera movement swooping alongside..."
                  style={{ ...s.input, height: 160, resize: "vertical", lineHeight: 1.7 }} />
                <div style={{ marginTop: 20 }}>
                  <label style={s.label}>Negative Prompt (Optional)</label>
                  <textarea value={negPrompt} onChange={(e) => setNegPrompt(e.target.value)}
                    placeholder="blurry, low quality, watermark, text, deformed, ugly..."
                    style={{ ...s.input, height: 80, resize: "vertical", lineHeight: 1.7 }} />
                </div>
                <div style={{ marginTop: 20 }}>
                  <label style={{ ...s.label, marginBottom: 12 }}>Quick Prompts</label>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[
                      "A timelapse of a city skyline from day to night",
                      "Underwater coral reef with tropical fish swimming",
                      "A cozy cabin in a snowy forest with falling snow",
                      "Abstract fluid art morphing through vibrant colors",
                      "A space station orbiting Earth with aurora borealis",
                    ].map((p, i) => (
                      <button key={i} onClick={() => setPrompt(p)}
                        style={{ ...s.btn, ...s.btnGhost, padding: "6px 14px", fontSize: 12, borderRadius: 8 }}>
                        {p.slice(0, 40)}...
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "style" && (
              <div style={s.card}>
                <label style={s.label}>Animation Style</label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12, marginTop: 8 }}>
                  {STYLES.map((st) => (
                    <button key={st.id} onClick={() => setStyle(st.id)}
                      style={{
                        padding: 20, borderRadius: 16, border: style === st.id ? `2px solid ${st.color}` : "2px solid rgba(167,139,250,0.06)",
                        background: style === st.id ? `${st.color}15` : "rgba(255,255,255,0.02)",
                        cursor: "pointer", textAlign: "center", transition: "all 0.3s ease",
                      }}>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>{st.icon}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: style === st.id ? st.color : "#8b8598" }}>{st.name}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div style={s.card}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
                  <div>
                    <label style={s.label}>Orientation</label>
                    <div style={{ display: "flex", gap: 8 }}>
                      {[
                        { id: "landscape", icon: "▬", label: "Landscape" },
                        { id: "portrait", icon: "▮", label: "Portrait" },
                        { id: "square", icon: "■", label: "Square" },
                      ].map((o) => (
                        <button key={o.id} onClick={() => setOrientation(o.id)}
                          style={{
                            ...s.btn, flex: 1, padding: "16px 8px", borderRadius: 12,
                            background: orientation === o.id ? "rgba(167,139,250,0.12)" : "rgba(255,255,255,0.02)",
                            color: orientation === o.id ? "#a78bfa" : "#636e72",
                            border: orientation === o.id ? "1px solid rgba(167,139,250,0.3)" : "1px solid rgba(167,139,250,0.06)",
                            flexDirection: "column", display: "flex", alignItems: "center", gap: 6,
                          }}>
                          <span style={{ fontSize: 20 }}>{o.icon}</span>
                          <span style={{ fontSize: 11 }}>{o.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={s.label}>Duration</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      {DURATIONS.map((d) => (
                        <button key={d.value} onClick={() => setDuration(d.value)}
                          style={{
                            ...s.btn, flex: 1, padding: "12px 4px", borderRadius: 10, fontSize: 13,
                            background: duration === d.value ? "rgba(167,139,250,0.12)" : "rgba(255,255,255,0.02)",
                            color: duration === d.value ? "#a78bfa" : "#636e72",
                            border: duration === d.value ? "1px solid rgba(167,139,250,0.3)" : "1px solid rgba(167,139,250,0.06)",
                          }}>
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={s.label}>FPS</label>
                    <div style={{ display: "flex", gap: 6 }}>
                      {[12, 24, 30].map((f) => (
                        <button key={f} onClick={() => setFps(f)}
                          style={{
                            ...s.btn, flex: 1, padding: "12px 4px", borderRadius: 10, fontSize: 13,
                            background: fps === f ? "rgba(167,139,250,0.12)" : "rgba(255,255,255,0.02)",
                            color: fps === f ? "#a78bfa" : "#636e72",
                            border: fps === f ? "1px solid rgba(167,139,250,0.3)" : "1px solid rgba(167,139,250,0.06)",
                          }}>
                          {f} fps
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label style={s.label}>Video Model</label>
                    <select value={videoModel} onChange={(e) => setVideoModel(e.target.value)}
                      style={{ ...s.input, cursor: "pointer", appearance: "none" }}>
                      {MODELS.video.map((m) => (
                        <option key={m.id} value={m.id} style={{ background: "#1a1a2e" }}>{m.name} — {m.desc}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "audio" && (
              <div style={s.card}>
                <label style={s.label}>Audio Type</label>
                <div style={{ display: "flex", gap: 8, marginBottom: 24 }}>
                  {[
                    { id: "music", label: "🎵 Music", desc: "AI-generated soundtrack" },
                    { id: "voiceover", label: "🎙️ Voiceover", desc: "Text-to-speech narration" },
                    { id: "both", label: "🎬 Both", desc: "Music + voiceover" },
                    { id: "none", label: "🔇 None", desc: "Silent video" },
                  ].map((a) => (
                    <button key={a.id} onClick={() => setAudioType(a.id)}
                      style={{
                        ...s.btn, flex: 1, padding: "16px 12px", borderRadius: 12, textAlign: "center",
                        background: audioType === a.id ? "rgba(167,139,250,0.12)" : "rgba(255,255,255,0.02)",
                        color: audioType === a.id ? "#a78bfa" : "#636e72",
                        border: audioType === a.id ? "1px solid rgba(167,139,250,0.3)" : "1px solid rgba(167,139,250,0.06)",
                      }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{a.label}</div>
                      <div style={{ fontSize: 10, marginTop: 4, opacity: 0.7 }}>{a.desc}</div>
                    </button>
                  ))}
                </div>

                {(audioType === "music" || audioType === "both") && (
                  <div style={{ marginBottom: 20 }}>
                    <label style={s.label}>Music Prompt</label>
                    <textarea value={audioPrompt} onChange={(e) => setAudioPrompt(e.target.value)}
                      placeholder="Epic orchestral score with sweeping strings, dramatic percussion, and a sense of wonder..."
                      style={{ ...s.input, height: 80, resize: "vertical" }} />
                    <div style={{ marginTop: 12 }}>
                      <label style={s.label}>Audio Model</label>
                      <select value={audioModel} onChange={(e) => setAudioModel(e.target.value)}
                        style={{ ...s.input, cursor: "pointer", appearance: "none" }}>
                        {MODELS.audio.map((m) => (
                          <option key={m.id} value={m.id} style={{ background: "#1a1a2e" }}>{m.name} — {m.desc}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {(audioType === "voiceover" || audioType === "both") && (
                  <div>
                    <label style={s.label}>Voiceover Script</label>
                    <textarea value={voiceText} onChange={(e) => setVoiceText(e.target.value)}
                      placeholder="In a world where dragons roam the skies, one hero dared to dream of flight..."
                      style={{ ...s.input, height: 100, resize: "vertical" }} />
                  </div>
                )}

                {audioType !== "none" && (
                  <div style={{ marginTop: 20 }}>
                    <Waveform active={false} />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sidebar Preview */}
          <div>
            <div style={{ ...s.card, position: "sticky", top: 80 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#a78bfa", marginBottom: 16, ...s.mono }}>PREVIEW</div>

              {/* Preview Frame */}
              <div style={{
                width: "100%",
                aspectRatio: orientation === "landscape" ? "16/9" : orientation === "portrait" ? "9/16" : "1/1",
                maxHeight: 300,
                borderRadius: 12, overflow: "hidden",
                background: "linear-gradient(135deg, rgba(167,139,250,0.08), rgba(109,40,217,0.04))",
                border: "1px solid rgba(167,139,250,0.1)",
                display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column",
                marginBottom: 20, position: "relative",
              }}>
                <div style={{ fontSize: 40, marginBottom: 8 }}>{STYLES.find(s => s.id === style)?.icon}</div>
                <div style={{ fontSize: 12, color: "#636e72", ...s.mono }}>{resolution}</div>
                <div style={{ position: "absolute", top: 8, right: 8, fontSize: 10, padding: "3px 8px", borderRadius: 6, background: "rgba(0,0,0,0.5)", color: "#a78bfa", ...s.mono }}>
                  {duration}s · {fps}fps
                </div>
              </div>

              {/* Config Summary */}
              <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
                {[
                  { label: "Style", value: STYLES.find(ss => ss.id === style)?.name },
                  { label: "Model", value: MODELS.video.find(m => m.id === videoModel)?.name },
                  { label: "Audio", value: audioType === "none" ? "Silent" : audioType },
                  { label: "Frames", value: `${duration * fps} frames` },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                    <span style={{ color: "#636e72" }}>{item.label}</span>
                    <span style={{ color: "#a78bfa", fontWeight: 500 }}>{item.value}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => { if (prompt.trim()) simulateGeneration(); }}
                disabled={!prompt.trim()}
                style={{
                  ...s.btn, ...s.btnPrimary, width: "100%", padding: "14px", fontSize: 16,
                  opacity: prompt.trim() ? 1 : 0.4, borderRadius: 14,
                }}>
                🚀 Generate Video
              </button>

              {!prompt.trim() && (
                <div style={{ textAlign: "center", marginTop: 10, fontSize: 11, color: "#636e72" }}>
                  Enter a prompt to begin
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // GENERATING SCREEN
  if (step === 2) return (
    <div style={s.root}>
      <style>{css}</style>
      <Particles />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100vh", padding: 32, position: "relative", zIndex: 1 }}>
        <div style={{ animation: "glow 2s ease-in-out infinite", borderRadius: "50%", marginBottom: 32 }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ProgressRing progress={progress} size={140} />
            <div style={{ position: "absolute", fontSize: 28, fontWeight: 800, ...s.mono }}>
              {progress}%
            </div>
          </div>
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Generating Your Video</h2>
        <p style={{ fontSize: 15, color: "#a78bfa", marginBottom: 32, ...s.mono, animation: "pulse 1.5s ease infinite" }}>
          {progressLabel}
        </p>

        <div style={{ ...s.card, maxWidth: 500, width: "100%" }}>
          <div style={{ fontSize: 12, color: "#636e72", marginBottom: 16, ...s.mono }}>GENERATION DETAILS</div>
          <div style={{ display: "grid", gap: 12 }}>
            {[
              { label: "Prompt", value: prompt.slice(0, 60) + "..." },
              { label: "Style", value: STYLES.find(ss => ss.id === style)?.name },
              { label: "Resolution", value: resolution },
              { label: "Duration", value: `${duration}s @ ${fps}fps` },
              { label: "Model", value: MODELS.video.find(m => m.id === videoModel)?.name },
              { label: "Audio", value: audioType },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "8px 0", borderBottom: "1px solid rgba(167,139,250,0.06)" }}>
                <span style={{ color: "#636e72" }}>{item.label}</span>
                <span style={{ color: "#e2e0ea", fontWeight: 500 }}>{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {audioType !== "none" && (
          <div style={{ marginTop: 24 }}>
            <Waveform active={progress > 70} />
          </div>
        )}
      </div>
    </div>
  );

  // RESULT SCREEN
  if (step === 3) return (
    <div style={s.root}>
      <style>{css}</style>
      <Particles />
      <nav style={s.nav}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 28, cursor: "pointer" }} onClick={() => setStep(0)}>◆</span>
          <span style={s.logo}>VISIONFORGE</span>
        </div>
      </nav>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 24px", position: "relative", zIndex: 1, animation: "slideUp 0.6s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
          <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Video Generated!</h2>
          <p style={{ color: "#8b8598" }}>Your AI video is ready to preview and download</p>
        </div>

        {/* Video Player Mockup */}
        <div style={{
          ...s.card, padding: 0, overflow: "hidden", marginBottom: 28,
          aspectRatio: orientation === "landscape" ? "16/9" : orientation === "portrait" ? "9/16" : "1/1",
          maxHeight: 480, margin: "0 auto 28px", maxWidth: orientation === "portrait" ? 320 : "100%",
          background: "linear-gradient(135deg, #1a1a2e, #0a0a1e)",
          display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
        }}>
          <div style={{
            width: 72, height: 72, borderRadius: "50%", background: "rgba(167,139,250,0.2)", backdropFilter: "blur(10px)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, cursor: "pointer",
            border: "2px solid rgba(167,139,250,0.3)", transition: "all 0.3s ease",
          }}>
            ▶
          </div>
          <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "16px 20px", background: "linear-gradient(transparent, rgba(0,0,0,0.8))", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 32, height: 4, borderRadius: 2, background: "rgba(167,139,250,0.3)", position: "relative" }}>
                <div style={{ width: "100%", height: "100%", borderRadius: 2, background: "#a78bfa" }} />
              </div>
              <span style={{ fontSize: 12, color: "#a78bfa", ...s.mono }}>{duration}s</span>
            </div>
            <div style={{ display: "flex", gap: 16 }}>
              <span style={{ fontSize: 12, color: "#8b8598", ...s.mono }}>{resolution}</span>
              <span style={{ fontSize: 12, color: "#8b8598", ...s.mono }}>{fps}fps</span>
            </div>
          </div>
          {/* Animated style icon */}
          <div style={{ position: "absolute", top: 16, left: 16, fontSize: 10, padding: "4px 10px", borderRadius: 8, background: "rgba(0,0,0,0.6)", color: "#a78bfa", ...s.mono }}>
            {STYLES.find(ss => ss.id === style)?.icon} {STYLES.find(ss => ss.id === style)?.name}
          </div>
        </div>

        {/* Details & Actions */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 28 }}>
          <div style={s.card}>
            <div style={{ ...s.label, marginBottom: 12 }}>Video Details</div>
            {[
              { label: "Model", value: MODELS.video.find(m => m.id === videoModel)?.name },
              { label: "Style", value: STYLES.find(ss => ss.id === style)?.name },
              { label: "Resolution", value: resolution },
              { label: "Duration", value: `${duration}s @ ${fps}fps` },
              { label: "Total Frames", value: duration * fps },
              { label: "Format", value: "MP4 (H.264)" },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, borderBottom: i < 5 ? "1px solid rgba(167,139,250,0.04)" : "none" }}>
                <span style={{ color: "#636e72" }}>{item.label}</span>
                <span style={{ fontWeight: 500 }}>{item.value}</span>
              </div>
            ))}
          </div>
          <div style={s.card}>
            <div style={{ ...s.label, marginBottom: 12 }}>Audio Details</div>
            {audioType === "none" ? (
              <div style={{ color: "#636e72", fontSize: 13 }}>No audio track</div>
            ) : (
              <>
                {[
                  { label: "Type", value: audioType },
                  { label: "Model", value: MODELS.audio.find(m => m.id === audioModel)?.name },
                  { label: "Format", value: "AAC 128kbps" },
                  { label: "Sync", value: "Frame-accurate" },
                ].map((item, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13, borderBottom: i < 3 ? "1px solid rgba(167,139,250,0.04)" : "none" }}>
                    <span style={{ color: "#636e72" }}>{item.label}</span>
                    <span style={{ fontWeight: 500 }}>{item.value}</span>
                  </div>
                ))}
                <div style={{ marginTop: 16 }}><Waveform active={true} /></div>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <button style={{ ...s.btn, ...s.btnPrimary, padding: "14px 32px" }}>
            ⬇️ Download MP4
          </button>
          <button style={{ ...s.btn, ...s.btnGhost, padding: "14px 32px" }}>
            🔄 Regenerate
          </button>
          <button style={{ ...s.btn, ...s.btnGhost, padding: "14px 32px" }} onClick={() => setStep(1)}>
            ✏️ Edit & Retry
          </button>
          <button style={{ ...s.btn, ...s.btnGhost, padding: "14px 32px" }} onClick={() => { setPrompt(""); setStep(0); }}>
            🏠 New Video
          </button>
        </div>

        {/* Pipeline Info */}
        <div style={{ ...s.card, marginTop: 32, background: "rgba(167,139,250,0.03)" }}>
          <div style={{ ...s.label, marginBottom: 12 }}>🔧 OPEN-SOURCE PIPELINE USED</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
            {[
              { step: "1", title: "Text → Keyframes", tool: "Stable Diffusion XL / FLUX", tag: "FREE" },
              { step: "2", title: "Frame Interpolation", tool: "RIFE / FILM", tag: "FREE" },
              { step: "3", title: "Video Synthesis", tool: MODELS.video.find(m => m.id === videoModel)?.name, tag: "FREE" },
              { step: "4", title: "Audio Generation", tool: audioType !== "none" ? MODELS.audio.find(m => m.id === audioModel)?.name : "Skipped", tag: "FREE" },
              { step: "5", title: "A/V Muxing", tool: "FFmpeg", tag: "FREE" },
              { step: "6", title: "Encoding", tool: "H.264 / AAC", tag: "FREE" },
            ].map((p, i) => (
              <div key={i} style={{ padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.02)", border: "1px solid rgba(167,139,250,0.06)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                  <span style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(167,139,250,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#a78bfa", ...s.mono }}>{p.step}</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{p.title}</span>
                </div>
                <div style={{ fontSize: 11, color: "#8b8598", marginBottom: 6 }}>{p.tool}</div>
                <span style={{ fontSize: 9, padding: "2px 6px", borderRadius: 4, background: "rgba(0,184,148,0.15)", color: "#00b894", ...s.mono }}>{p.tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return null;
}
