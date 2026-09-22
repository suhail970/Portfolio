"use client";

import { CSSProperties, FormEvent, MouseEvent, Suspense, lazy, useEffect, useRef, useState } from "react";

const InteractiveHeroModel = lazy(() => import("./components/InteractiveHeroModel"));

const links = {
  github: "https://github.com/suhail970",
  linkedin: "https://www.linkedin.com/in/suhail970/",
  leetcode: "https://leetcode.com/u/Abdul_Gafoor_Suhail970/",
  resume: "https://drive.google.com/file/d/1wR1pRZQz8Dude-_SHoooNa9md2H58-7Y/view?usp=sharing",
};

const skillGroups = [
  { icon: "⌘", title: "Programming", skills: ["Java", "Python", "JavaScript"], power: 92, featured: true },
  { icon: "◇", title: "Frontend", skills: ["React", "HTML", "CSS", "Tailwind CSS"], power: 88, featured: true },
  { icon: "⚙", title: "Backend", skills: ["Spring Boot", "REST APIs", "OOP"], power: 90, featured: true },
  { icon: "∞", title: "AI / Automation", skills: ["n8n", "AI Agents", "Chatbot Integration"], power: 91, featured: true },
  { icon: "▦", title: "Data", skills: ["MySQL", "Data Structures", "Algorithms"], power: 86 },
  { icon: "⌁", title: "Toolchain", skills: ["Git", "GitHub", "Docker", "VS Code", "Antigravity"], power: 84 },
];

const projects = [
  { number: "01", title: "College Website + AI Chatbot", kind: "AI EXPERIENCE", description: "A responsive college platform with an n8n-powered AI support layer that turns static information into a guided conversation.", stack: ["HTML", "CSS", "JavaScript", "n8n"], accent: "cyan", glyph: "AI" },
  { number: "02", title: "Customer Service Automations", kind: "WORKFLOW SYSTEM", description: "An intelligent support pipeline that summarizes email, routes intent, and forwards decisive updates through WhatsApp.", stack: ["n8n", "AI Agents", "WhatsApp"], accent: "violet", glyph: "∞" },
  { number: "03", title: "E-Commerce Platform", kind: "FULL STACK", description: "A polished commerce experience with authentication, product discovery, cart logic, checkout, and responsive interaction design.", stack: ["React", "Java", "MySQL"], accent: "red", glyph: "↗" },
];

const navItems = ["home", "about", "skills", "projects", "leetcode", "experience", "contact"];
const leetcodeSubmissionCalendar: Record<number, number> = {1764460800:18,1764547200:9,1764633600:10,1764720000:3,1764806400:4,1764892800:1,1765065600:2,1765238400:12,1765324800:2,1765411200:3,1769472000:6,1771200000:3,1771718400:8,1771804800:1,1771977600:9,1773014400:2,1775779200:9,1775865600:7,1780876800:7,1780963200:18,1781049600:17,1781136000:24,1781222400:12,1781308800:16,1781395200:11,1781481600:28,1781568000:20,1781654400:23,1781740800:30,1781827200:10,1781913600:13,1782000000:14,1782086400:16,1782172800:30,1782259200:31,1782345600:17,1782432000:5,1782518400:13,1782604800:4,1782691200:19,1782777600:28,1782864000:12,1782950400:13,1783036800:11,1783123200:16,1783209600:11,1783296000:17,1783382400:23,1783468800:13,1783555200:23,1783641600:14,1783728000:21,1783814400:16,1783900800:8,1784073600:8,1784160000:8,1784246400:4,1784332800:10,1784419200:4,1784505600:10,1784592000:1,1784678400:3,1784764800:1,1784851200:1,1784937600:11,1785024000:22,1785110400:2,1785196800:2,1785283200:1,1785369600:1,1785456000:3,1785542400:6,1785628800:5,1785715200:5,1785801600:2,1785888000:2,1785974400:1,1786060800:2,1786233600:3,1786406400:2,1786492800:1,1786579200:3,1786752000:1,1786838400:1,1786924800:1};
const activityStart = Date.UTC(2025, 7, 24) / 1000;
const leetcodeActivity = Array.from({ length: 364 }, (_, index) => {
  const timestamp = activityStart + index * 86400;
  const count = leetcodeSubmissionCalendar[timestamp] || 0;
  const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 7 ? 2 : count <= 15 ? 3 : 4;
  return { count, level, date: new Date(timestamp * 1000).toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) };
});
const activityMonths = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"];

function useTilt() {
  const onMove = (event: MouseEvent<HTMLElement>) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    card.style.setProperty("--rx", `${y * -7}deg`);
    card.style.setProperty("--ry", `${x * 8}deg`);
    card.style.setProperty("--mx", `${(x + .5) * 100}%`);
    card.style.setProperty("--my", `${(y + .5) * 100}%`);
  };
  const onLeave = (event: MouseEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  };
  return { onMouseMove: onMove, onMouseLeave: onLeave };
}

function CosmicCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastDraw = 0;
    let lastMeteor = 0;
    const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const camera = { x: 0, y: 0 };
    type Star = { x: number; y: number; r: number; depth: number; phase: number; speed: number; cyan: boolean };
    type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number };
    let stars: Star[] = [];
    const meteors: Meteor[] = [];

    const buildStars = () => {
      const count = Math.min(76, Math.max(42, Math.floor((width * height) / 26000)));
      stars = Array.from({ length: count }, (_, index) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: index % 17 === 0 ? 1.8 + Math.random() * 1.8 : .35 + Math.random() * 1.25,
        depth: .18 + Math.random() * .82,
        phase: Math.random() * Math.PI * 2,
        speed: .004 + Math.random() * .013,
        cyan: Math.random() > .78,
      }));
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.25);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.floor(width * ratio); canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      buildStars();
    };
    const onMove = (event: globalThis.PointerEvent) => { pointer.x = event.clientX; pointer.y = event.clientY; };
    const spawnMeteor = () => meteors.push({ x: width * (.2 + Math.random() * .75), y: -70, vx: -8 - Math.random() * 5, vy: 6 + Math.random() * 4, life: 0, max: 85 + Math.random() * 45 });
    const render = (time: number) => {
      if (time - lastDraw < 42) { frame = requestAnimationFrame(render); return; }
      lastDraw = time;
      context.clearRect(0, 0, width, height);
      const targetX = (pointer.x / Math.max(width, 1) - .5) * 34;
      const targetY = (pointer.y / Math.max(height, 1) - .5) * 26;
      camera.x += (targetX - camera.x) * .035;
      camera.y += (targetY - camera.y) * .035;
      stars.forEach((star) => {
        if (!reducedMotion) star.phase += star.speed;
        const alpha = .22 + Math.abs(Math.sin(star.phase)) * .68;
        let x = star.x - camera.x * star.depth;
        let y = star.y - camera.y * star.depth + (reducedMotion ? 0 : time * .004 * star.depth);
        x = (x + width) % width; y = (y + height) % height;
        context.beginPath(); context.arc(x, y, star.r, 0, Math.PI * 2);
        context.fillStyle = star.cyan ? `rgba(101,239,255,${alpha})` : `rgba(225,235,255,${alpha})`;
        context.shadowBlur = star.r > 1.5 ? 8 : 0; context.shadowColor = star.cyan ? "#36e4f3" : "#a8c8ff"; context.fill();
      });
      context.shadowBlur = 0;
      if (!reducedMotion && time - lastMeteor > 3600 + Math.random() * 2400) { spawnMeteor(); lastMeteor = time; }
      for (let index = meteors.length - 1; index >= 0; index--) {
        const meteor = meteors[index]; meteor.x += meteor.vx; meteor.y += meteor.vy; meteor.life++;
        const opacity = Math.sin(Math.min(1, meteor.life / 18) * Math.PI / 2) * Math.max(0, 1 - meteor.life / meteor.max);
        const gradient = context.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * 18, meteor.y - meteor.vy * 18);
        gradient.addColorStop(0, `rgba(255,255,255,${opacity})`); gradient.addColorStop(.18, `rgba(54,228,243,${opacity * .9})`); gradient.addColorStop(1, "rgba(54,228,243,0)");
        context.strokeStyle = gradient; context.lineWidth = 1.7; context.beginPath(); context.moveTo(meteor.x, meteor.y); context.lineTo(meteor.x - meteor.vx * 18, meteor.y - meteor.vy * 18); context.stroke();
        if (meteor.life > meteor.max) meteors.splice(index, 1);
      }
      frame = requestAnimationFrame(render);
    };
    resize(); window.addEventListener("resize", resize); window.addEventListener("pointermove", onMove, { passive: true }); frame = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); };
  }, []);

  return <canvas ref={canvasRef} className="cosmic-canvas" aria-hidden="true" />;
}

function MeteorCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canvas || !context || !finePointer || reducedMotion) return;
    let width = 0; let height = 0; let frame = 0; let visible = false; let pressed = false; let interactive = false; let pulse = 0; let lastPaint = 0; let hoveredTarget: EventTarget | null = null;
    const target = { x: -100, y: -100 }; const head = { x: -100, y: -100 };
    const trail = Array.from({ length: 6 }, () => ({ x: -100, y: -100 }));
    const requestDraw = () => { if (!frame) frame = requestAnimationFrame(render); };
    const resize = () => { width = window.innerWidth; height = window.innerHeight; canvas.width = width; canvas.height = height; canvas.style.width = `${width}px`; canvas.style.height = `${height}px`; requestDraw(); };
    const onMove = (event: globalThis.PointerEvent) => {
      const overLiquidHero = event.target instanceof Element && Boolean(event.target.closest(".liquid-reveal-hero, .model-viewport"));
      if (overLiquidHero) {
        visible = false;
        hoveredTarget = null;
        requestDraw();
        return;
      }
      target.x = event.clientX; target.y = event.clientY; visible = true;
      if (hoveredTarget !== event.target) { hoveredTarget = event.target; interactive = event.target instanceof Element && Boolean(event.target.closest("a,button,input,textarea,[role='button']")); }
      if (head.x < 0) { head.x = target.x; head.y = target.y; trail.forEach((point) => { point.x = target.x; point.y = target.y; }); }
      requestDraw();
    };
    function render(time: number) {
      frame = 0;
      if (time - lastPaint < 16) { requestDraw(); return; }
      lastPaint = time;
      context!.clearRect(0, 0, width, height);
      head.x += (target.x - head.x) * .84; head.y += (target.y - head.y) * .84;
      trail[0].x += (head.x - trail[0].x) * .56; trail[0].y += (head.y - trail[0].y) * .56;
      for (let index = 1; index < trail.length; index++) { trail[index].x += (trail[index - 1].x - trail[index].x) * .4; trail[index].y += (trail[index - 1].y - trail[index].y) * .4; }
      if (visible) {
        context!.shadowBlur = 7; context!.shadowColor = "#36e4f3";
        for (let index = trail.length - 1; index >= 0; index--) {
          const point = trail[index]; const strength = 1 - index / trail.length;
          context!.beginPath(); context!.arc(point.x, point.y, 1 + strength * 2.5, 0, Math.PI * 2); context!.fillStyle = `rgba(54,228,243,${strength * .46})`; context!.fill();
        }
        context!.shadowBlur = 13; context!.fillStyle = "#efffff"; context!.beginPath(); context!.arc(head.x, head.y, pressed ? 3 : 4.2, 0, Math.PI * 2); context!.fill();
        context!.shadowBlur = 4; context!.strokeStyle = interactive ? "rgba(255,255,255,.85)" : "rgba(54,228,243,.55)"; context!.lineWidth = 1; context!.beginPath(); context!.arc(head.x, head.y, interactive ? 16 : 9, 0, Math.PI * 2); context!.stroke();
        if (pulse > 0) { context!.strokeStyle = `rgba(54,228,243,${pulse / 18})`; context!.beginPath(); context!.arc(head.x, head.y, 9 + (18 - pulse) * 1.3, 0, Math.PI * 2); context!.stroke(); pulse--; }
      }
      const tailEnd = trail[trail.length - 1];
      const unsettled = Math.abs(target.x - head.x) + Math.abs(target.y - head.y) + Math.abs(head.x - tailEnd.x) + Math.abs(head.y - tailEnd.y) > .8;
      if (visible && (unsettled || pulse > 0)) requestDraw();
    }
    const onDown = () => { pressed = true; pulse = 18; requestDraw(); };
    const onUp = () => { pressed = false; requestDraw(); };
    const onLeave = () => { visible = false; hoveredTarget = null; requestDraw(); };
    resize(); document.documentElement.classList.add("meteor-pointer"); window.addEventListener("resize", resize); window.addEventListener("pointermove", onMove, { passive: true }); window.addEventListener("pointerdown", onDown, { passive: true }); window.addEventListener("pointerup", onUp, { passive: true }); document.addEventListener("mouseleave", onLeave);
    return () => { if (frame) cancelAnimationFrame(frame); document.documentElement.classList.remove("meteor-pointer"); window.removeEventListener("resize", resize); window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onDown); window.removeEventListener("pointerup", onUp); document.removeEventListener("mouseleave", onLeave); };
  }, []);

  return <canvas ref={canvasRef} className="meteor-cursor" aria-hidden="true" />;
}

function LoaderIcon() {
  return (
    <svg className="loader-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Loading">
      <defs>
        <linearGradient y2="100%" x2="10%" y1="0%" x1="0%" id="loader-gradient-main">
          <stop stopColor="#1e2026" offset="20%" />
          <stop stopColor="#414750" offset="60%" />
        </linearGradient>
        <linearGradient y2="100%" x2="0%" y1="-17%" x1="10%" id="loader-gradient-left">
          <stop stopColor="#d3a510" stopOpacity="0" offset="20%" />
          <stop className="loader-animated-stop" stopColor="#d3a510" stopOpacity=".33" offset="100%" />
        </linearGradient>
        <linearGradient y2="100%" x2="10%" y1="0%" x1="0%" id="loader-gradient-right">
          <stop stopColor="#d3a510" stopOpacity="0" offset="20%" />
          <stop className="loader-animated-stop" stopColor="#d3a510" stopOpacity=".33" offset="100%" />
        </linearGradient>
      </defs>
      <g>
        <polygon className="loader-bounce-one" transform="rotate(45 100 100)" strokeWidth="1" stroke="#d3a410" fill="none" points="70,70 148,50 130,130 50,150" />
        <polygon className="loader-bounce-two" transform="rotate(45 100 100)" strokeWidth="1" stroke="#d3a410" fill="none" points="70,70 148,50 130,130 50,150" />
        <polygon transform="rotate(45 100 100)" strokeWidth="2" fill="#414750" points="70,70 150,50 130,130 50,150" />
        <polygon strokeWidth="2" fill="url(#loader-gradient-main)" points="100,70 150,100 100,130 50,100" />
        <polygon transform="translate(20 31)" strokeWidth="2" fill="#b7870f" points="80,50 80,75 80,99 40,75" />
        <polygon transform="translate(20 31)" strokeWidth="2" fill="url(#loader-gradient-left)" points="40,-40 80,-40 80,99 40,75" />
        <polygon transform="rotate(180 100 100) translate(20 20)" strokeWidth="2" fill="#d3a410" points="80,50 80,75 80,99 40,75" />
        <polygon transform="rotate(0 100 100) translate(60 20)" strokeWidth="2" fill="url(#loader-gradient-right)" points="40,-40 80,-40 80,85 40,110.2" />
        <polygon className="loader-particle particle-one" transform="rotate(45 100 100) translate(80 95)" fill="#ffe4a1" points="5,0 5,5 0,5 0,0" />
        <polygon className="loader-particle particle-two" transform="rotate(45 100 100) translate(80 55)" fill="#ccb069" points="6,0 6,6 0,6 0,0" />
        <polygon className="loader-particle particle-three" transform="rotate(45 100 100) translate(70 80)" fill="#fff" points="2,0 2,2 0,2 0,0" />
        <polygon strokeWidth="2" fill="#292d34" points="29.5,99.8 100,142 100,172 29.5,130" />
        <polygon transform="translate(50 92)" strokeWidth="2" fill="#1f2127" points="50,50 120.5,8 120.5,35 50,80" />
      </g>
    </svg>
  );
}

function LiquidRevealHero() {
  const heroRef = useRef<HTMLElement>(null);
  const baseRef = useRef<HTMLImageElement>(null);
  const redRef = useRef<HTMLDivElement>(null);
  const blueRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorCoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = heroRef.current;
    const base = baseRef.current;
    const red = redRef.current;
    const blue = blueRef.current;
    const cursorRing = cursorRingRef.current;
    const cursorCore = cursorCoreRef.current;
    if (!hero || !base || !red || !blue || !cursorRing || !cursorCore) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      base.style.webkitMaskImage = "none";
      base.style.maskImage = "none";
      return;
    }

    const maskCanvas = document.createElement("canvas");
    const maskContext = maskCanvas.getContext("2d", { alpha: true });
    const edgeCanvas = document.createElement("canvas");
    const edgeContext = edgeCanvas.getContext("2d", { alpha: true });
    if (!maskContext || !edgeContext) return;

    const maskScale = .36;
    const frameInterval = 1000 / 30;
    const settleSeconds = 1;
    type Droplet = { x: number; y: number; vx: number; vy: number; radius: number; life: number; maxLife: number; alpha: number };
    const droplets: Droplet[] = [];
    const pointer = {
      targetX: 0,
      targetY: 0,
      headX: 0,
      headY: 0,
      previousX: 0,
      previousY: 0,
      cursorX: 0,
      cursorY: 0,
      hasPointer: false,
      lastInputTime: 0,
      idlePhase: Math.random() * Math.PI * 2,
      spawnRemainder: 0,
    };
    let width = 1;
    let height = 1;
    let frame = 0;
    let previousTime = performance.now();
    let lastPaint = 0;
    let isVisible = true;

    const resize = () => {
      const bounds = hero.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      maskCanvas.width = Math.max(280, Math.round(width * maskScale));
      maskCanvas.height = Math.max(280, Math.round(height * maskScale));
      edgeCanvas.width = maskCanvas.width;
      edgeCanvas.height = maskCanvas.height;
      if (pointer.headX === 0 && pointer.headY === 0) {
        pointer.headX = pointer.previousX = pointer.targetX = pointer.cursorX = width * .5;
        pointer.headY = pointer.previousY = pointer.targetY = pointer.cursorY = height * .5;
      }
    };

    const onPointerMove = (event: globalThis.PointerEvent) => {
      const bounds = hero.getBoundingClientRect();
      pointer.targetX = Math.max(0, Math.min(width, event.clientX - bounds.left));
      pointer.targetY = Math.max(0, Math.min(height, event.clientY - bounds.top));
      // Keep the visible cursor locked to the pointer; only the liquid trail lags behind.
      pointer.cursorX = pointer.targetX;
      pointer.cursorY = pointer.targetY;
      cursorRing.style.transform = `translate3d(${pointer.cursorX}px,${pointer.cursorY}px,0)`;
      cursorCore.style.transform = `translate3d(${pointer.cursorX}px,${pointer.cursorY}px,0)`;
      pointer.lastInputTime = performance.now();
      pointer.hasPointer = true;
      cursorRing.style.opacity = "1";
      cursorCore.style.opacity = "1";
      hero.classList.add("liquid-active");
    };

    const onPointerLeave = () => {
      pointer.hasPointer = false;
      cursorRing.style.opacity = "0";
      cursorCore.style.opacity = "0";
      hero.classList.remove("liquid-active");
    };

    const spawnDroplet = (x: number, y: number, vx: number, vy: number, radius: number, life: number, alpha: number) => {
      droplets.push({ x, y, vx, vy, radius, life, maxLife: life, alpha });
    };

    const updateAutoDrift = (time: number) => {
      const slow = time * .00012 + pointer.idlePhase;
      const fast = time * .00025 + pointer.idlePhase * .77;
      pointer.targetX = width * .5 + Math.cos(slow) * width * .27 + Math.sin(fast * .7) * width * .08;
      pointer.targetY = height * .5 + Math.sin(slow * .92) * height * .24 + Math.cos(fast * .52) * height * .06;
    };

    const paint = () => {
      const canvasWidth = maskCanvas.width;
      const canvasHeight = maskCanvas.height;
      maskContext.clearRect(0, 0, canvasWidth, canvasHeight);
      maskContext.fillStyle = "#fff";
      maskContext.fillRect(0, 0, canvasWidth, canvasHeight);
      maskContext.globalCompositeOperation = "destination-out";
      edgeContext.clearRect(0, 0, canvasWidth, canvasHeight);

      droplets.forEach((drop) => {
        const strength = Math.max(0, drop.life / drop.maxLife) * drop.alpha;
        const x = drop.x / width * canvasWidth;
        const y = drop.y / height * canvasHeight;
        const radius = drop.radius / width * canvasWidth;
        const reveal = maskContext.createRadialGradient(x, y, 0, x, y, radius);
        reveal.addColorStop(0, `rgba(0,0,0,${.92 * strength})`);
        reveal.addColorStop(.45, `rgba(0,0,0,${.64 * strength})`);
        reveal.addColorStop(.78, `rgba(0,0,0,${.34 * strength})`);
        reveal.addColorStop(1, "rgba(0,0,0,0)");
        maskContext.fillStyle = reveal;
        maskContext.beginPath();
        maskContext.arc(x, y, radius, 0, Math.PI * 2);
        maskContext.fill();

        const edge = edgeContext.createRadialGradient(x, y, 0, x, y, radius * 1.06);
        edge.addColorStop(0, "rgba(255,255,255,0)");
        edge.addColorStop(.63, "rgba(255,255,255,0)");
        edge.addColorStop(.78, `rgba(255,255,255,${.26 * strength})`);
        edge.addColorStop(.92, `rgba(255,255,255,${.2 * strength})`);
        edge.addColorStop(1, "rgba(255,255,255,0)");
        edgeContext.fillStyle = edge;
        edgeContext.beginPath();
        edgeContext.arc(x, y, radius * 1.1, 0, Math.PI * 2);
        edgeContext.fill();
      });
      maskContext.globalCompositeOperation = "source-over";

      const mask = `url(${maskCanvas.toDataURL("image/png")})`;
      const edge = `url(${edgeCanvas.toDataURL("image/png")})`;
      base.style.webkitMaskImage = mask;
      base.style.maskImage = mask;
      red.style.webkitMaskImage = edge;
      red.style.maskImage = edge;
      blue.style.webkitMaskImage = edge;
      blue.style.maskImage = edge;
    };

    const tick = (now: number) => {
      const delta = Math.min(.05, (now - previousTime) / 1000);
      previousTime = now;

      if (isVisible) {
        if (!pointer.hasPointer || now - pointer.lastInputTime >= 1800) updateAutoDrift(now);

        const follow = 1 - Math.pow(.0001, delta * 3.2);
        pointer.headX += (pointer.targetX - pointer.headX) * follow;
        pointer.headY += (pointer.targetY - pointer.headY) * follow;
        const velocityX = pointer.headX - pointer.previousX;
        const velocityY = pointer.headY - pointer.previousY;
        const speed = Math.hypot(velocityX, velocityY);

        const cursorFollow = 1 - Math.pow(.0001, delta * 10);
        pointer.cursorX += (pointer.targetX - pointer.cursorX) * cursorFollow;
        pointer.cursorY += (pointer.targetY - pointer.cursorY) * cursorFollow;
        const angle = Math.sin(now * .0019) * 10 + Math.min(22, speed * .9);
        cursorRing.style.transform = `translate3d(${pointer.cursorX}px,${pointer.cursorY}px,0) rotate(${angle}deg)`;
        cursorCore.style.transform = `translate3d(${pointer.cursorX}px,${pointer.cursorY}px,0)`;

        pointer.spawnRemainder += delta * (7 + Math.min(40, speed * .65));
        while (pointer.spawnRemainder >= 1) {
          pointer.spawnRemainder--;
          const radius = 110 + Math.min(120, speed * 2.3);
          const life = settleSeconds + .12;
          spawnDroplet(pointer.headX, pointer.headY, velocityX * .28, velocityY * .28, radius, life, 1);
          spawnDroplet(pointer.headX - velocityX * 2.8, pointer.headY - velocityY * 2.8, velocityX * .18, velocityY * .18, radius * .72, life * .95, .8);
          spawnDroplet(pointer.headX - velocityX * 5.6, pointer.headY - velocityY * 5.6, velocityX * .08, velocityY * .08, radius * .48, life * .88, .65);
        }

        for (let index = droplets.length - 1; index >= 0; index--) {
          const drop = droplets[index];
          drop.x += drop.vx * delta * 60;
          drop.y += drop.vy * delta * 60;
          drop.vx *= Math.pow(.86, delta * 60);
          drop.vy *= Math.pow(.86, delta * 60);
          drop.life -= delta;
          if (drop.life <= 0) droplets.splice(index, 1);
        }

        pointer.previousX = pointer.headX;
        pointer.previousY = pointer.headY;
        if (now - lastPaint >= frameInterval) {
          paint();
          lastPaint = now;
        }
      }
      frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => { isVisible = entry.isIntersecting; });
    resizeObserver.observe(hero);
    visibilityObserver.observe(hero);
    hero.addEventListener("pointermove", onPointerMove, { passive: true });
    hero.addEventListener("pointerdown", onPointerMove, { passive: true });
    hero.addEventListener("pointerenter", onPointerMove, { passive: true });
    hero.addEventListener("pointerleave", onPointerLeave, { passive: true });
    hero.addEventListener("pointercancel", onPointerLeave, { passive: true });
    resize();
    paint();
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      hero.removeEventListener("pointermove", onPointerMove);
      hero.removeEventListener("pointerdown", onPointerMove);
      hero.removeEventListener("pointerenter", onPointerMove);
      hero.removeEventListener("pointerleave", onPointerLeave);
      hero.removeEventListener("pointercancel", onPointerLeave);
    };
  }, []);

  return (
    <section ref={heroRef} className="liquid-reveal-hero" id="home" aria-label="Liquid reveal portrait hero">
      <div className="liquid-hero-media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="liquid-layer liquid-chrome" src="/identity/suhail-liquid-chrome.png" alt="" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={baseRef} className="liquid-layer liquid-base" src="/identity/suhail-liquid-base.png" alt="Portrait of Suhail" />
        <div ref={redRef} className="liquid-fringe liquid-fringe-red" aria-hidden="true" />
        <div ref={blueRef} className="liquid-fringe liquid-fringe-blue" aria-hidden="true" />
        <div className="scanline" aria-hidden="true" />
      </div>
      <div ref={cursorRingRef} className="liquid-cursor" aria-hidden="true" />
      <div ref={cursorCoreRef} className="liquid-cursor-core" aria-hidden="true" />
      <div className="liquid-status" aria-hidden="true"><i /> MOVE · TOUCH · WAIT // IDENTITY ONLINE</div>
    </section>
  );
}

function ThemeToggle({ isDark, onChange }: { isDark: boolean; onChange: () => void }) {
  return (
    <label className="bb8-toggle" title={`Switch to ${isDark ? "light" : "dark"} mode`}>
      <input className="bb8-toggle__checkbox" type="checkbox" checked={isDark} onChange={onChange} aria-label={`Switch to ${isDark ? "light" : "dark"} mode`} />
      <span className="bb8-toggle__container" aria-hidden="true">
        <span className="bb8-toggle__scenery">
          {Array.from({ length: 7 }, (_, index) => <i className="bb8-toggle__star" key={index} />)}
          <i className="tatto-1" /><i className="tatto-2" /><i className="gomrassen" /><i className="hermes" /><i className="chenini" />
          <i className="bb8-toggle__cloud" /><i className="bb8-toggle__cloud" /><i className="bb8-toggle__cloud" />
        </span>
        <span className="bb8"><i className="bb8__head-container"><i className="bb8__antenna" /><i className="bb8__antenna" /><i className="bb8__head" /></i><i className="bb8__body" /></span>
        <span className="artificial__hidden"><i className="bb8__shadow" /></span>
      </span>
    </label>
  );
}

export default function Home() {
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState("");
  const [sent, setSent] = useState(false);
  const [terminal, setTerminal] = useState("whoami");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const nebulaRef = useRef<HTMLDivElement>(null);
  const paletteInputRef = useRef<HTMLInputElement>(null);
  const tilt = useTilt();

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("portfolio-theme");
    const nextTheme = savedTheme === "dark" || savedTheme === "light"
      ? savedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    const frame = window.requestAnimationFrame(() => setTheme(nextTheme));
    return () => { window.cancelAnimationFrame(frame); delete document.documentElement.dataset.theme; };
  }, []);

  useEffect(() => {
    if (!paletteOpen) return;
    const frame = window.requestAnimationFrame(() => paletteInputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [paletteOpen]);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 1700);
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault(); setPaletteOpen((value) => !value);
      }
      if (event.key === "Escape") setPaletteOpen(false);
    };
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(total > 0 ? window.scrollY / total : 0);
      document.documentElement.style.setProperty("--hero-shift", `${Math.min(window.scrollY * .13, 105)}px`);
      document.documentElement.style.setProperty("--scroll-drift", `${window.scrollY * -.035}px`);
      const current = [...navItems].reverse().find((id) => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top <= 180;
      });
      if (current) setActive(current);
    };
    let pointerFrame = 0;
    let pointerX = window.innerWidth * .7;
    let pointerY = window.innerHeight * .3;
    const onPointer = (event: globalThis.PointerEvent) => {
      pointerX = event.clientX; pointerY = event.clientY;
      if (!pointerFrame) pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        if (nebulaRef.current) nebulaRef.current.style.transform = `translate3d(${pointerX - 235}px,${pointerY - 235}px,0)`;
      });
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    const revealTargets = document.querySelectorAll<HTMLElement>(
      ".section-kicker,.section-heading,.about-grid>*,.stat-grid article,.skill-card,.project-card,.leetcode-console>*,.timeline-card,.achievement-grid article,.terminal-window,.contact-grid>*"
    );
    revealTargets.forEach((element, index) => {
      element.classList.add("scroll-reveal");
      element.style.setProperty("--reveal-delay", `${(index % 6) * 70}ms`);
    });
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach((element) => observer.observe(element));
    onScroll();
    return () => { clearTimeout(timer); if (pointerFrame) cancelAnimationFrame(pointerFrame); observer.disconnect(); window.removeEventListener("keydown", onKey); window.removeEventListener("scroll", onScroll); window.removeEventListener("pointermove", onPointer); };
  }, []);

  const copy = async (value: string, key: string) => {
    await navigator.clipboard.writeText(value); setCopied(key); setTimeout(() => setCopied(""), 1600);
  };
  const sendMessage = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); setSent(true); event.currentTarget.reset(); setTimeout(() => setSent(false), 3500); };
  const jump = (id: string) => { document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }); setPaletteOpen(false); setMenuOpen(false); };
  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    window.localStorage.setItem("portfolio-theme", nextTheme);
  };
  return (
    <main>
      <div className="world-background" aria-hidden="true">
        <CosmicCanvas />
        <div ref={nebulaRef} className="cursor-nebula" /><div className="cyber-mesh" />
        <div className="star-field">{Array.from({ length: 20 }, (_, index) => <i key={index} style={{ "--star-x": `${(index * 37) % 100}%`, "--star-y": `${(index * 61) % 100}%`, "--star-delay": `${(index % 9) * -.7}s`, "--star-size": `${index % 4 === 0 ? 2 : 1}px` } as CSSProperties} />)}</div>
        <div className="energy-orb orb-cyan" /><div className="energy-orb orb-violet" /><div className="energy-orb orb-red" />
        <div className="floating-code code-a">&lt;intelligence /&gt;</div><div className="floating-code code-b">SYSTEM.ONLINE()</div><div className="floating-code code-c">01001010 01000001 01010110 01000001</div>
        <div className="cosmic-planet planet-cyan"><i /><span /></div><div className="cosmic-planet planet-violet"><i /><span /></div>
      </div>
      <MeteorCursor />
      <div className={`loader ${loaded ? "loader-done" : ""}`} aria-hidden={loaded}>
        <LoaderIcon /><p>INITIALIZING DEVELOPER IDENTITY</p><div className="loader-line"><i /></div><small>CYBER SAMURAI SYSTEM READY</small>
      </div>
      <div className="scroll-progress" style={{ transform: `scaleX(${progress})` }} />
      <div className="aurora aurora-a" aria-hidden="true" /><div className="aurora aurora-b" aria-hidden="true" />

      <nav className="nav-shell">
        <button className="brand" onClick={() => jump("home")} aria-label="Suhail home">Suhail</button>
        <div className="nav-links">
          {navItems.slice(1).map((item) => <button className={active === item ? "active" : ""} key={item} onClick={() => jump(item)}>{item}</button>)}
        </div>
        <div className="nav-end">
          <ThemeToggle isDark={theme === "dark"} onChange={toggleTheme} />
          <button className="command-key" onClick={() => setPaletteOpen(true)} aria-label="Open command palette">⌘ K</button>
          <a className="nav-cta" href="mailto:suhailnisha970@gmail.com">Let&apos;s talk <span>↗</span></a>
          <button className="menu-button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle menu"><i /><i /></button>
        </div>
        <div className={`mobile-menu ${menuOpen ? "open" : ""}`}>{navItems.map((item) => <button key={item} onClick={() => jump(item)}>{item}</button>)}</div>
      </nav>

      <LiquidRevealHero />

      <section className="hero-intro section-pad" aria-label="Introduction">
        <div className="section-shell hero-intro-grid">
          <div className="hero-copy reveal">
            <div className="eyebrow"><span /> Java Full Stack · AI Automation</div>
            <div className="hero-name" aria-label="S. Abdul Gafoor Suhail"><span>S. ABDUL GAFOOR</span><strong>SUHAIL</strong><i aria-hidden="true">SUHAIL</i></div>
            <h1 className="hero-tagline">Building at the edge of <em>code</em> &amp; intelligence.</h1>
            <p className="intro">Hi, I&apos;m <strong>Suhail.</strong> I craft intelligent web experiences where thoughtful engineering meets creative automation.</p>
            <div className="hero-actions"><button className="primary-button magnetic" onClick={() => jump("projects")}>Explore my work <span>↗</span></button><a className="text-button" href={links.resume} target="_blank" rel="noreferrer">View résumé <span>→</span></a></div>
            <div className="signal-row"><div><strong>9.28</strong><span>CGPA</span></div><div><strong>299</strong><span>LeetCode solves</span></div><div><strong>2027</strong><span>Graduating</span></div></div>
          </div>
          <aside className="hero-model-panel" aria-label="Interactive 3D portrait">
            <div className="hero-model-label" aria-hidden="true"><span>03D</span> INTERACTIVE IDENTITY</div>
            <Suspense fallback={<div className="model-shell-fallback" role="status">Loading 3D experience…</div>}>
              <InteractiveHeroModel />
            </Suspense>
          </aside>
        </div>
      </section>

      <div className="marquee" aria-hidden="true"><div>JAVA FULL STACK <span>✦</span> AI AUTOMATION <span>✦</span> CREATIVE BUILDER <span>✦</span> CYBER SAMURAI <span>✦</span> JAVA FULL STACK <span>✦</span> AI AUTOMATION <span>✦</span></div></div>

      <section className="about section-shell section-pad" id="about">
        <div className="section-kicker">01 / ORIGIN STORY</div>
        <div className="about-grid">
          <div><h2>Engineer by logic.<br/><em>Builder</em> by instinct.</h2><p className="about-lead">S. Abdul Gafoor Suhail is a Computer Science and Engineering student with a strong foundation in Java, Python, web engineering, MySQL, and AI automation workflows using n8n.</p><p>He enjoys building AI-powered chatbots, automation systems, and full-stack applications—focused on practical, intelligent, and human-friendly digital solutions.</p></div>
          <div className="profile-panel tilt-card" {...tilt}>
            <div className="profile-top">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/identity/suhail-human.jpg" alt="Suhail outdoors" />
              <div><span>STUDENT // BUILDER</span><strong>Hindusthan Institute<br/>of Technology</strong></div>
            </div>
            <div className="education"><span>Education</span><strong>B.E. Computer Science &amp; Engineering</strong><small>Coimbatore · 2023—2027</small></div>
          </div>
        </div>
        <div className="stat-grid"><article><span>01</span><strong>9.28</strong><p>CGPA</p></article><article><span>02</span><strong>299</strong><p>Problems solved</p></article><article><span>03</span><strong>1</strong><p>Industry internship</p></article><article><span>04</span><strong>∞</strong><p>Ideas to build</p></article></div>
      </section>

      <section className="leetcode section-pad" id="leetcode">
        <div className="section-shell"><div className="section-kicker">04 / PROBLEM SOLVING MATRIX</div><div className="section-heading"><h2>LeetCode.<br/><em>Proof in practice.</em></h2><p>A clean snapshot of consistent problem solving—focused on progress, activity, and earned milestones.</p></div>
          <div className="leetcode-console">
            <div className="lc-solved glass-panel">
              <div className="lc-profile"><div className="lc-avatar">S</div><div><span>ONLINE PROFILE</span><h3>Abdul_Gafoor_Suhail970</h3></div><i>ACTIVE</i></div>
              <div className="solve-orbit"><div><strong>299</strong><span><b>✓</b> TOTAL PROBLEMS<br/>SOLVED</span></div></div>
              <a className="lc-open" href={links.leetcode} target="_blank" rel="noreferrer">View full LeetCode profile <span>↗</span></a>
            </div>
            <div className="lc-badge glass-panel"><div className="badge-copy"><span>BADGES</span><strong>1</strong><p>Most recent badge</p><h3>50 Days Badge 2026</h3></div><div className="badge-medal" aria-hidden="true"><i>50</i><span>DAYS</span></div><a href={links.leetcode} target="_blank" rel="noreferrer" aria-label="Open LeetCode badge profile">↗</a></div>
            <div className="lc-activity glass-panel">
              <div className="activity-head"><div><strong><b>840</b> submissions in the past one year</strong><span>VERIFIED PUBLIC LEETCODE CALENDAR</span></div><div className="activity-stats"><span>Total active days: <b>85</b></span><span>Max streak: <b>36</b></span></div></div>
              <div className="heatmap-wrap"><div className="heatmap" aria-label="Verified LeetCode activity heatmap">{leetcodeActivity.map((day, index) => <i key={index} data-level={day.level} title={`${day.date}: ${day.count} submission${day.count === 1 ? "" : "s"}`} />)}</div><div className="heatmap-months">{activityMonths.map((month) => <span key={month}>{month}</span>)}</div></div>
              <div className="activity-legend"><span>Less</span>{[0,1,2,3,4].map((level) => <i key={level} data-level={level} />)}<span>More</span></div>
            </div>
          </div>
          <p className="data-note">Public profile snapshot · Updated 20 Aug 2026</p>
        </div>
      </section>

      <section className="skills section-pad" id="skills">
        <div className="section-shell"><div className="section-kicker">02 / TECH ARSENAL</div><div className="section-heading"><h2>Tools I wield.</h2><p>A balanced stack for shipping robust products and intelligent workflows.</p></div>
          <div className="skill-grid">{skillGroups.map((group, index) => <article className={`skill-card tool-box ${group.featured ? "featured" : ""}`} key={group.title}><span className="tool-glass" aria-hidden="true" /><div className="tool-content"><div className="skill-head"><i>{group.icon}</i><span>0{index + 1}</span></div><h3>{group.title}</h3><div className="chips">{group.skills.map((skill) => <span key={skill}>{skill}</span>)}</div><div className="power"><div><i style={{ width: `${group.power}%` }} /></div><small>{group.power} / 100</small></div></div></article>)}</div>
        </div>
      </section>

      <section className="projects section-shell section-pad" id="projects">
        <div className="section-kicker">03 / SELECTED MISSIONS</div><div className="section-heading"><h2>Built to solve.<br/>Designed to <em>matter.</em></h2><a href={links.github} target="_blank" rel="noreferrer">Explore GitHub ↗</a></div>
        <div className="project-list">{projects.map((project, index) => <article className={`project-card accent-${project.accent} ${index === 0 ? "featured-project" : ""}`} key={project.title} {...tilt}><div className="project-visual"><span className="project-no">{project.number}</span><div className="project-glyph">{project.glyph}</div><div className="visual-grid" /></div><div className="project-copy"><span>{project.kind}</span><h3>{project.title}</h3><p>{project.description}</p><div className="chips">{project.stack.map((tech) => <span key={tech}>{tech}</span>)}</div><a href={links.github} target="_blank" rel="noreferrer" aria-label={`View ${project.title} on GitHub`}>View case study <b>↗</b></a></div></article>)}</div>
      </section>

      <section className="experience section-pad" id="experience">
        <div className="section-shell"><div className="section-kicker">05 / FIELD EXPERIENCE</div><div className="section-heading"><h2>Practice meets<br/><em>production.</em></h2><p>Learning fast, collaborating openly, and turning engineering fundamentals into useful outcomes.</p></div>
          <div className="timeline"><div className="timeline-line"><i /></div><article><div className="timeline-date">JUN 2025</div><div className="timeline-card"><span>INTERNSHIP</span><h3>Intern — LT Login TechBridge</h3><p>Coimbatore, Tamil Nadu</p><ul><li>Applied software engineering concepts in real-world projects</li><li>Collaborated with teams to analyze problems and develop solutions</li><li>Organized technical files, reports, and project documentation</li><li>Explored new technologies to improve workflow efficiency</li></ul></div></article></div>
        </div>
      </section>

      <section className="achievements section-shell section-pad" id="achievements">
        <div className="section-kicker">06 / SIGNALS</div><div className="section-heading"><h2>Proof of momentum.</h2></div>
        <div className="achievement-grid"><article><i>⌁</i><strong>299</strong><span>LeetCode problems solved</span></article><article><i>◎</i><strong>9.28</strong><span>Academic CGPA</span></article><article><i>↗</i><strong>ZOHO</strong><span>Selected in recruitment test during 12th grade</span></article><article><i>∞</i><strong>AI</strong><span>Deep focus on intelligent automation</span></article></div>
      </section>

      <section className="terminal-section section-shell">
        <div className="terminal-window"><div className="terminal-bar"><div><i/><i/><i/></div><span>suhail@portfolio:~</span><small>⌘K</small></div><div className="terminal-body"><div className="terminal-commands">{["whoami", "skills", "projects", "contact"].map((cmd) => <button key={cmd} className={terminal === cmd ? "active" : ""} onClick={() => setTerminal(cmd)}>./{cmd}</button>)}</div><div className="terminal-output"><span>$ {terminal}</span>{terminal === "whoami" && <p>S. Abdul Gafoor Suhail<br/><b>Java Full Stack Developer · AI Automation Enthusiast</b></p>}{terminal === "skills" && <p>Java / Spring Boot / React / MySQL / n8n / AI Agents</p>}{terminal === "projects" && <p>03 missions loaded. <button onClick={() => jump("projects")}>Open project index →</button></p>}{terminal === "contact" && <p>Channel open: <a href="mailto:suhailnisha970@gmail.com">suhailnisha970@gmail.com</a></p>}</div></div></div>
      </section>

      <section className="contact section-pad" id="contact">
        <div className="section-shell"><div className="section-kicker">07 / OPEN CHANNEL</div><div className="contact-grid"><div className="contact-copy"><h2>Let&apos;s build<br/>something <em>alive.</em></h2><p>Have a project, internship, collaboration, or ambitious idea? My inbox is open.</p><div className="contact-links"><button onClick={() => copy("suhailnisha970@gmail.com", "email")}><span>Email</span><strong>suhailnisha970@gmail.com</strong><i>{copied === "email" ? "Copied!" : "Copy"}</i></button><button onClick={() => copy("+91 6380982009", "phone")}><span>Phone</span><strong>+91 6380982009</strong><i>{copied === "phone" ? "Copied!" : "Copy"}</i></button></div><div className="socials"><a href={links.github} target="_blank" rel="noreferrer">GitHub ↗</a><a href={links.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a><a href={links.leetcode} target="_blank" rel="noreferrer">LeetCode ↗</a></div></div>
          <form className="contact-form" onSubmit={sendMessage}><div className="field"><label htmlFor="name">01 / Your name</label><input id="name" name="name" placeholder="How should I address you?" required /></div><div className="field"><label htmlFor="email">02 / Email address</label><input id="email" name="email" type="email" placeholder="you@company.com" required /></div><div className="field"><label htmlFor="message">03 / Message</label><textarea id="message" name="message" placeholder="Tell me about the idea..." rows={5} required /></div><button className={`submit-button ${sent ? "sent" : ""}`} type="submit">{sent ? "MESSAGE RECEIVED ✓" : "SEND TRANSMISSION ↗"}</button></form></div></div>
      </section>

      <footer><div className="section-shell"><div className="footer-brand">Suhail</div><p>Designed &amp; built by Suhail · Coimbatore, India</p><button onClick={() => jump("home")}>Back to top ↑</button></div></footer>

      <div
        className={`palette-backdrop ${paletteOpen ? "open" : ""}`}
        role="dialog"
        aria-modal={paletteOpen}
        aria-label="Command palette"
      >
        <button className="palette-dismiss" type="button" onClick={() => setPaletteOpen(false)} aria-label="Close command palette" />
        <div className="command-palette"><div className="palette-search"><span>⌘</span><input ref={paletteInputRef} placeholder="Navigate portfolio..." readOnly /><kbd>ESC</kbd></div><small>QUICK NAVIGATION</small>{navItems.map((item, index) => <button key={item} onClick={() => jump(item)}><i>0{index + 1}</i><span>{item}</span><b>↵</b></button>)}</div>
      </div>
    </main>
  );
}
