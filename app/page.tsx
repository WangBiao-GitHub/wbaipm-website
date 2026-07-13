"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Bot, BrainCircuit, Braces, CircleDot, Command, Mail, Radio, Sparkles, Workflow } from "lucide-react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";

const Spline = lazy(() => import("@splinetool/react-spline"));

function moveCameraDown(app: any) {
  try {
    // Store reference for debugging
    (window as any).__splineApp = app;
    // Try multiple ways to find the camera
    const scene = app.scene || app;
    let camera = app.camera;
    if (!camera && app.findByName) {
      camera = app.findByName("Camera");
    }
    if (!camera && app.findObjectByName) {
      camera = app.findObjectByName("Camera");
    }
    if (!camera && scene.children) {
      camera = scene.children.find((c: any) => c.isCamera || c.isPerspectiveCamera || c.type === "PerspectiveCamera");
    }
    if (!camera && scene.objects) {
      camera = scene.objects.find((o: any) => o.type === "camera" || o.type === "Camera");
    }
    if (camera && camera.position) {
      camera.position.y -= 2.5;
      console.log("Camera moved down, new Y:", camera.position.y);
    } else {
      console.log("Camera not found, available:", Object.keys(app));
    }
  } catch (e) {
    console.warn("Camera adjustment error:", e);
  }
}

const projects = [
  { no: "01", type: "AI WORKFLOW", title: "Product Copilot", desc: "把模糊的产品想法，变成可验证需求、原型与实验计划。", meta: "0 → 1 / LLM / PROTOTYPE", icon: BrainCircuit },
  { no: "02", type: "AGENT", title: "Research Radar", desc: "自动收集行业信号，聚类关键信息，并生成每周洞察。", meta: "AGENT / RAG / INSIGHT", icon: Radio },
  { no: "03", type: "EXPERIMENT", title: "Prompt Playground", desc: "面向团队的提示词版本、评测与效果对比工作台。", meta: "EVAL / PROMPT / TEAM", icon: Braces },
  { no: "04", type: "TOOL", title: "Meeting Synth", desc: "从会议记录中识别决策、风险、负责人和下一步行动。", meta: "VOICE / SUMMARY / TASK", icon: Workflow },
];

const thoughts = [
  { date: "2026.06", tag: "PRODUCT", title: "AI 产品不是加一个输入框", desc: "从确定性流程走向概率性系统后，产品经理需要重新设计信任、反馈和控制。" },
  { date: "2026.05", tag: "AGENT", title: "怎样判断一个 Agent 真的有用？", desc: "不看演示时的惊艳瞬间，看它能否稳定完成真实工作中的最后一公里。" },
  { date: "2026.04", tag: "DESIGN", title: "把不确定性设计进界面", desc: "好的 AI 体验会诚实表达边界，同时让用户始终知道下一步可以做什么。" },
];

const tools = ["ChatGPT", "Claude", "Cursor", "Figma", "Notion AI", "Perplexity", "v0", "Midjourney", "Dify", "n8n", "Linear", "Obsidian"];

export default function Home() {
  const stageRef = useRef<HTMLDivElement>(null);
  const interactiveRef = useRef(false);
  const [activeSection, setActiveSection] = useState("TOP");
  const [introComplete, setIntroComplete] = useState(false);
  const [introPhase, setIntroPhase] = useState<"sampling" | "reconstructing" | "decoding" | "online">("sampling");
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: .35 });
  const orbitRotate = useTransform(smoothProgress, [0, 1], [0, 110]);
  const reverseOrbitRotate = useTransform(orbitRotate, value => -value);

  useEffect(() => {
    const reconstructTimer = window.setTimeout(() => setIntroPhase("reconstructing"), 878);
    const decodeTimer = window.setTimeout(() => setIntroPhase("decoding"), 1866);
    const completeTimer = window.setTimeout(() => {
      interactiveRef.current = true;
      setIntroPhase("online");
      setIntroComplete(true);
    }, 3000);
    return () => {
      window.clearTimeout(reconstructTimer);
      window.clearTimeout(decodeTimer);
      window.clearTimeout(completeTimer);
    };
  }, []);

  useEffect(() => {
    const target = { x: window.innerWidth * .72, y: window.innerHeight * .42 };
    const current = { ...target };
    const emitted = { ...target };
    let frame = 0;
    let heroVisible = true;
    let pointerCalibrated = false;
    let idleFrames = 0;
    const IDLE_TIMEOUT = 120; // ~2s at 60fps — pause RAF when cursor is still
    // Higher responsiveness: larger step + faster easing for a snappier arm
    const MAX_STEP = 12;       // was 4.5 — now follows cursor ~2.7× faster
    const BASE_EASING = 0.16;  // was 0.055 — tighter tracking, less float
    const DEAD_ZONE = 0.08;    // was 0.12
    const EMIT_THRESHOLD = 0.25; // was 0.35

    const move = (e: PointerEvent) => {
      if (!e.isTrusted || !interactiveRef.current) return;
      if (!pointerCalibrated) {
        target.x = current.x = emitted.x = e.clientX;
        target.y = current.y = emitted.y = e.clientY;
        pointerCalibrated = true;
        return;
      }
      target.x = e.clientX;
      target.y = e.clientY;
      idleFrames = 0; // restart idle countdown on pointer move
      if (!frame) frame = requestAnimationFrame(relay); // restart loop if paused
    };
    const trackHero = () => { heroVisible = window.scrollY < window.innerHeight * 1.05; };
    const relay = () => {
      const dx = target.x - current.x;
      const dy = target.y - current.y;
      const distance = Math.hypot(dx, dy);
      const easing = distance > 0 ? Math.min(BASE_EASING, MAX_STEP / distance) : 0;
      current.x += Math.abs(dx) < DEAD_ZONE ? dx : dx * easing;
      current.y += Math.abs(dy) < DEAD_ZONE ? dy : dy * easing;

      const canvas = stageRef.current?.querySelector("canvas");
      const movedEnough = Math.hypot(current.x - emitted.x, current.y - emitted.y) > EMIT_THRESHOLD;
      if (canvas && heroVisible && interactiveRef.current && pointerCalibrated && movedEnough) {
        emitted.x = current.x;
        emitted.y = current.y;
        canvas.dispatchEvent(new PointerEvent("pointermove", {
          bubbles: false,
          clientX: current.x,
          clientY: current.y,
          pointerId: 1,
          pointerType: "mouse",
          isPrimary: true,
        }));
      }

      // Pause the animation loop when idle to save GPU cycles
      if (distance < 0.15 && movedEnough === false) {
        idleFrames++;
        if (idleFrames > IDLE_TIMEOUT) {
          frame = 0;
          return; // stop looping until next pointermove
        }
      } else {
        idleFrames = 0;
      }
      frame = requestAnimationFrame(relay);
    };
    window.addEventListener("pointermove", move, { passive: true, capture: true });
    window.addEventListener("scroll", trackHero, { passive: true });
    trackHero();
    frame = requestAnimationFrame(relay);
    return () => {
      window.removeEventListener("pointermove", move, { capture: true });
      window.removeEventListener("scroll", trackHero);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const ids = ["top", "projects", "thinking", "stack", "signals", "contact"];
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id.toUpperCase());
    }, { rootMargin: "-28% 0px -48%", threshold: [0, .2, .5] });
    ids.forEach((id) => { const element = document.getElementById(id); if (element) observer.observe(element); });
    return () => observer.disconnect();
  }, []);

  return (
    <main className="site-shell">
      <motion.div className="scroll-progress" style={{ scaleX: smoothProgress }} />
      <aside className="chapter-rail" aria-hidden="true">
        <span>{activeSection}</span><div><motion.i style={{ scaleY: smoothProgress }} /></div><small>SCROLL / 06</small>
      </aside>
      <header className="site-header">
        <a className="logo" href="#top">WB<span>•</span>AIPM</a>
        <nav className="nav-links" aria-label="主导航">
          <a href="#projects">作品</a><a href="#thinking">思考</a><a href="#stack">工具栈</a><a href="#signals">信息</a>
        </nav>
        <div className="header-actions">
          <a className="availability" href="#contact"><span /> 聊一聊</a>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="ambient-grid" /><div className="orange-glow" />
        <div className={`portrait-sequence ${introComplete ? "is-complete" : "is-drawing"}`}>
          <img className="portrait-line" src="/portrait-original.png" alt="" aria-hidden="true" decoding="async" />
          <img className="portrait-real" src="/portrait-original.png" alt="由 AI 身份重构系统生成的产品经理数字肖像" decoding="async" />
          <div className="portrait-pixels" aria-hidden="true" />
          {!introComplete && <><div className="holo-scanner" aria-hidden="true"><i /><i /></div><div className="identity-rings" aria-hidden="true"><i /><i /><i /></div><div className="data-rain" aria-hidden="true" /></>}
        </div>
        <div className="spline-stage is-visible" ref={stageRef} aria-hidden="true">
          <Suspense fallback={<div className="spline-loading">INITIALIZING INTELLIGENCE</div>}><Spline scene="/scene.splinecode" renderOnDemand={false} onLoad={moveCameraDown} /></Suspense>
        </div>
        <div className={`build-status ${introComplete ? "online" : "building"}`}><span /><small>{introPhase === "sampling" ? "SAMPLING IDENTITY" : introPhase === "reconstructing" ? "RECONSTRUCTING PORTRAIT" : introPhase === "decoding" ? "DECODING TYPOGRAPHY" : "INTERACTION ONLINE"}</small><b>{introComplete ? "100%" : `SYSTEM / ${introPhase.toUpperCase()}`}</b></div>
        <div className="hero-shade" />
        {!introComplete && <div className="intro-lettering" aria-hidden="true"><p>AI PM / IDENTITY RESOLVED</p><h2><span>王彪</span><span>AI产品经理</span></h2><div className="decode-cursor">0101 / DECODE</div></div>}
        {introComplete && <motion.div className="hero-copy" initial={{ opacity: 0, x: -28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .8 }}>
          <p className="eyebrow"><span>AI PM</span> / IDENTITY RESOLVED</p>
          <h1>王彪</h1>
          <h1 className="hero-sub">AI产品经理</h1>
          <p className="intro">致力于探索 AI 原生产品，<br />让人与智能真正协同共创。</p>
          <div className="hero-actions"><a className="primary-cta" href="#projects">查看我的作品 <ArrowUpRight size={18} /></a><a className="text-link" href="#thinking">关于我</a><a className="text-link" href="#contact">联系我</a></div>
        </motion.div>}
        {introComplete && <><motion.div className="hero-status" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><div><small>CURRENTLY EXPLORING</small><strong>AI AGENTS × CREATIVE TOOLS</strong></div><div><small>STATUS</small><strong><i /> ALWAYS PROTOTYPING</strong></div></motion.div>
        <motion.a className="scroll-cue" href="#projects" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><ArrowDown size={15} /> SCROLL TO EXPLORE</motion.a></>}
      </section>

      <motion.section className="content-section projects-section" id="projects" initial={{ backgroundPositionY: "0%" }} whileInView={{ backgroundPositionY: "100%" }} viewport={{ amount: .2 }} transition={{ duration: 1.4 }}>
        <SectionHead no="01" kicker="SELECTED BUILDS" title={<>发现真需求<br />把它<strong>做出来</strong></>} />
        <div className="project-grid">
          {projects.map((p, i) => <motion.article className={`project-card project-${i + 1}`} key={p.no} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }}>
            <div className="card-top"><span>{p.no} / {p.type}</span><ArrowUpRight size={18} /></div><p.icon size={42} strokeWidth={1.25} /><div><h3>{p.title}</h3><p>{p.desc}</p><small>{p.meta}</small></div>
          </motion.article>)}
        </div>
      </motion.section>

      <section className="content-section thinking-section" id="thinking">
        <SectionHead no="02" kicker="FIELD NOTES" title={<>关于产品、智能<br />与人的<strong>持续思考。</strong></>} />
        <div className="thought-list">{thoughts.map((t, i) => <motion.a className="thought-row" href="#contact" key={t.title} initial={{ opacity: 0, x: i % 2 ? 55 : -55 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-12%" }} transition={{ duration: .65, delay: i * .08 }}><span className="thought-index">0{i + 1}</span><div><small>{t.date} / {t.tag}</small><h3>{t.title}</h3><p>{t.desc}</p></div><ArrowUpRight /></motion.a>)}</div>
      </section>

      <section className="content-section stack-section" id="stack">
        <SectionHead no="03" kicker="MY AI STACK" title={<>我的工具不是收藏，<br />是<strong>能力外骨骼。</strong></>} />
        <motion.div className="tool-orbit" style={{ rotate: orbitRotate }}><motion.div className="orbit-core" style={{ rotate: reverseOrbitRotate }}><Sparkles /><span>MY<br />AI STACK</span></motion.div>{tools.map((tool, i) => <motion.div className="tool-pill" style={{ "--i": i } as React.CSSProperties} key={tool} whileHover={{ scale: 1.12, borderColor: "#ff7139" }}><Command size={13} />{tool}</motion.div>)}</motion.div>
      </section>

      <section className="content-section signals-section" id="signals">
        <SectionHead no="04" kicker="SIGNAL FEED" title={<>我正在关注的<br /><strong>AI 信号。</strong></>} />
        <div className="signal-layout"><motion.div className="signal-lead" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}><span className="live"><CircleDot size={14} /> LIVE CURATION</span><h3>每周过滤噪音，<br />留下值得思考的变化。</h3><p>模型能力、产品案例、交互范式与行业动向——这里会成为我的 AI 信息雷达。</p><a href="#contact">订阅更新 <ArrowUpRight size={16} /></a></motion.div><div className="signal-feed">{["多模态 Agent 正在重写软件入口", "从模型评测到真实任务评测", "生成式 UI：界面开始变成结果", "AI Native 团队如何重新分工"].map((x, i) => <motion.div key={x} initial={{ opacity: 0, x: 70 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-8%" }} transition={{ delay: i * .1 }}><span>0{i + 1}</span><p>{x}</p><small>{["PRODUCT SIGNAL", "EVALUATION", "INTERACTION", "ORGANIZATION"][i]}</small></motion.div>)}</div></div>
      </section>

      <motion.footer id="contact" initial={{ clipPath: "inset(18% 0 0 0)" }} whileInView={{ clipPath: "inset(0% 0 0 0)" }} viewport={{ once: true, amount: .15 }} transition={{ duration: .8 }}><motion.div initial={{ x: -70, opacity: 0 }} whileInView={{ x: 0, opacity: 1 }} viewport={{ once: true }}><small>HAVE AN IDEA?</small><h2>LET&apos;S BUILD<br /><em>SOMETHING ALIVE.</em></h2></motion.div><motion.a className="mail-button" href="mailto:hello@example.com" whileHover={{ rotate: -8, scale: 1.08 }}><Mail /> 跟我聊聊 <ArrowUpRight /></motion.a><div className="footer-bottom"><span>AI PRODUCT MANAGER / 2026</span><span>DESIGNED WITH CURIOSITY + CODE</span></div></motion.footer>

    </main>
  );
}

function SectionHead({ no, kicker, title }: { no: string; kicker: string; title: React.ReactNode }) {
  return <motion.div className="section-head" initial={{ opacity: 0, y: 65 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-15%" }} transition={{ duration: .75, ease: "easeOut" }}><p><span>{no}</span> {kicker}</p><h2>{title}</h2><motion.div animate={{ rotate: [0, 12, -12, 0] }} transition={{ duration: 3.5, repeat: Infinity, repeatDelay: 1 }}><Bot size={28} strokeWidth={1.2} /></motion.div></motion.div>;
}
