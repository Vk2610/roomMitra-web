import { ArrowRight, Check } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
export function RoomitraLoader({
  progress: progressProp = null,
  done = false,
  onFinished,
  onSkip,
}) {
  const rootRef = useRef(null);
  const checkRef = useRef(null);
  const canvasRef = useRef(null);
  const targetRef = useRef(progressProp);
  const doneRef = useRef(done);
  const [unmounted, setUnmounted] = useState(() => Boolean(done));
  const [isDoneClass, setIsDoneClass] = useState(false);
  targetRef.current = progressProp;
  doneRef.current = done;
  useEffect(() => {
    if (!done) {
      setUnmounted(false);
      setIsDoneClass(false);
      return undefined;
    }
    if (unmounted) return undefined;
    const fadeTimer = setTimeout(() => {
      setIsDoneClass(true);
    }, 500);
    const removeTimer = setTimeout(() => {
      setUnmounted(true);
      if (onFinished) onFinished();
    }, 1050);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, [done, unmounted, onFinished]);
  useEffect(() => {
    if (unmounted) return undefined;
    const root = rootRef.current;
    const cv = canvasRef.current;
    if (!root || !cv) return undefined;
    const c = cv.getContext('2d');
    if (!c) return undefined;
    // ---- Settings from roomitra-loader.html (kept as-is) ----
    // Rasterize the same Lucide check for the canvas animation.
    function checkImage(color) {
      const icon = checkRef.current.cloneNode(true);
      icon.setAttribute('stroke', color);
      const image = new Image();
      image.src = 'data:image/svg+xml,' + encodeURIComponent(new XMLSerializer().serializeToString(icon));
      return image;
    }
    const signCheck = checkImage('#1c2423');
    const successCheck = checkImage('#fff');
    const brandImage = new Image();
    brandImage.src = import.meta.env.BASE_URL + 'brand/roommitra-wordmark.png';
    const BRAND = '#0F3D2E';
    const ACCENT = '#7E9B3A';
    const INK = '#1c2423';
    const LOOP = 11; // seconds for one full story
    let W = 360;
    let H = 640;
    let progress = 0;
    let raf = null;
    const motionQuery = window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    let reduced = Boolean(motionQuery && motionQuery.matches);
    function resize() {
      const w = root.clientWidth || window.innerWidth;
      const h = root.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const s = Math.min(w / 360, h / 640);
      W = w / s;
      H = h / s;
      cv.width = w * dpr;
      cv.height = h * dpr;
      c.setTransform(dpr * s, 0, 0, dpr * s, 0, 0);
      if (reduced && typeof scene === 'function' && typeof hud === 'function') {
        scene(7.1, 0);
        hud(7.1);
      }
    }
    // ---- helpers ----
    function clamp(v) {
      return Math.max(0, Math.min(1, v));
    }
    function seg(t, a, b) {
      return clamp((t - a) / (b - a));
    }
    function ease(k) {
      return k * k * (3 - 2 * k);
    }
    function pop(k) {
      return k <= 0 ? 0 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
    }
    function lerp(a, b, k) {
      return a + (b - a) * k;
    }
    function box(x, y, w, h, r, fill, stroke) {
      c.beginPath();
      c.moveTo(x + r, y);
      c.arcTo(x + w, y, x + w, y + h, r);
      c.arcTo(x + w, y + h, x, y + h, r);
      c.arcTo(x, y + h, x, y, r);
      c.arcTo(x, y, x + w, y, r);
      c.closePath();
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.strokeStyle = stroke;
        c.lineWidth = 3;
        c.stroke();
      }
    }
    function circle(x, y, r, fill) {
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fillStyle = fill;
      c.fill();
    }
    function line(pts, color, width) {
      c.beginPath();
      c.moveTo(pts[0], pts[1]);
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.lineCap = c.lineJoin = 'round';
      c.stroke();
    }
    function text(str, x, y, size, color, weight) {
      c.font = `${weight || 700} ${size}px Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = color;
      c.fillText(str, x, y);
    }
    // ---- scenery ----
    function sky(ground, now) {
      c.fillStyle = '#f5f7f6';
      c.fillRect(0, 0, W, H);
      circle(W - 55, 150, 26, '#ffd257');
      for (let i = 0; i < 4; i++) {
        const x = ((i * 190 + now * 8) % (W + 140)) - 70;
        const y = 130 + (i % 3) * 45;
        circle(x, y, 16, '#fff');
        circle(x + 20, y - 8, 20, '#fff');
        circle(x + 42, y, 15, '#fff');
      }
    }
    function skyline(scroll, ground) {
      const colors = ['#dfe6e3', '#ccd8d1', '#e3e6e5'];
      const first = Math.floor((scroll * 0.35) / 80) - 1;
      for (let i = first; i < first + W / 80 + 3; i++) {
        const n = ((i % 5) + 5) % 5;
        const x = i * 80 - scroll * 0.35;
        const h = 90 + n * 22;
        box(x, ground - h, 70, h + 4, 6, colors[((i % 3) + 3) % 3]);
        for (let r = 0; r < 3; r++) {
          for (let k = 0; k < 3; k++) {
            box(x + 10 + k * 19, ground - h + 14 + r * 24, 11, 13, 2, '#fff');
          }
        }
      }
    }
    function house(x, ground, wall, roof, sign, door) {
      box(x - 60, ground - 115, 120, 115, 4, wall, INK);
      c.beginPath();
      c.moveTo(x - 72, ground - 112);
      c.lineTo(x, ground - 170);
      c.lineTo(x + 72, ground - 112);
      c.closePath();
      c.fillStyle = roof;
      c.fill();
      c.strokeStyle = INK;
      c.lineWidth = 3;
      c.stroke();
      box(x - 46, ground - 92, 32, 30, 3, '#fff6b8', INK);
      line([x - 30, ground - 92, x - 30, ground - 62], INK, 2);
      box(x + 8, ground - 68, 36, 68, 3, '#3b2b22', INK);
      const dw = 36 * (1 - 0.8 * (door || 0));
      box(x + 8, ground - 68, dw, 68, 2, '#a5663f', INK);
      if (sign) {
        box(x - 40, ground - 140, 80, 22, 6, '#fff', INK);
        const booked = sign === 'BOOKED';
        text(sign, booked ? x - 7 : x, ground - 129, 12, INK);
        if (booked && signCheck.naturalWidth) c.drawImage(signCheck, x + 19, ground - 136, 14, 14);
      }
    }
    function street(scroll, ground) {
      c.fillStyle = '#d9c9ad';
      c.fillRect(0, ground, W, 24);
      c.fillStyle = '#35463f';
      c.fillRect(0, ground + 24, W, H - ground - 24);
      for (let x = -(scroll % 70); x < W; x += 70) {
        box(x, ground + 52, 36, 6, 3, '#ffe27a');
      }
    }
    function lamp(x, ground) {
      line([x, ground, x, ground - 130, x + 20, ground - 138], '#6b6b80', 5);
      circle(x + 23, ground - 134, 7, '#ffe27a');
    }
    // ---- the boy ----
    function boy(x, ground, phase, amp, phone, cheer, now) {
      const jump = cheer * Math.abs(Math.sin(now * 8)) * 16;
      const bob = amp * Math.abs(Math.cos(phase)) * 4;
      const hip = ground - 42 - bob - jump;
      const neck = hip - 38;
      const headY = neck - 17;
      c.fillStyle = 'rgba(0,0,0,.15)';
      c.beginPath();
      c.ellipse(x, ground + 3, 24 - jump / 3, 5, 0, 0, 7);
      c.fill();
      [Math.PI, 0].forEach((o) => {
        const s = Math.sin(phase + o) * amp;
        const lift = Math.max(0, Math.cos(phase + o)) * amp * 12;
        const fx = x + s * 22 + (o ? -5 : 5) * (1 - amp);
        const fy = ground - lift - jump;
        line([x, hip, (x + fx) / 2 + 6 * amp, (hip + fy) / 2, fx, fy], INK, 6);
        line([fx, fy, fx + 9, fy], ACCENT, 7);
      });
      box(x - 21, neck + 3, 18, 30, 7, ACCENT, INK);
      line([x, neck, x, hip], INK, 7);
      const a = Math.sin(phase) * amp;
      let bx = x + a * 20;
      let by = neck + 36;
      bx = lerp(bx, x - 24, cheer);
      by = lerp(by, neck - 24, cheer);
      line([x, neck + 6, (x + bx) / 2 - 4, (neck + by) / 2 + 4, bx, by], INK, 5);
      let hx = x - a * 20;
      let hy = neck + 36;
      hx = lerp(hx, x + 26, phone);
      hy = lerp(hy, neck + 10, phone);
      hx = lerp(hx, x + 24, cheer);
      hy = lerp(hy, neck - 24, cheer);
      line([x, neck + 6, (x + hx) / 2, (neck + hy) / 2 + 9, hx, hy], INK, 5);
      if (phone > 0.3) box(hx - 3, hy - 17, 12, 21, 3, BRAND, INK);
      circle(x, headY, 17, '#ffd9b3');
      c.beginPath();
      c.arc(x, headY, 17, 0, 7);
      c.strokeStyle = INK;
      c.lineWidth = 3;
      c.stroke();
      c.beginPath();
      c.arc(x, headY - 3, 17, Math.PI, 0);
      c.fillStyle = BRAND;
      c.fill();
      line([x + 8, headY - 4, x + 27, headY - 4], BRAND, 5);
      circle(x + 6, headY + 2, 2.4, INK);
      circle(x + 13, headY + 2, 2.4, INK);
      c.beginPath();
      c.arc(x + 8, headY + 7, 5, 0.1, Math.PI - 0.1);
      c.strokeStyle = INK;
      c.lineWidth = 2;
      c.stroke();
    }
    // ---- speech bubble and app screen ----
    function bubble(x, y, str, k) {
      if (k <= 0) return;
      c.save();
      c.translate(x, y);
      c.scale(pop(k), pop(k));
      box(-75, -22, 150, 40, 18, '#fff', INK);
      circle(-18, 27, 6, '#fff');
      circle(-26, 39, 3.5, '#fff');
      text(str, 0, -1, 15, INK);
      c.restore();
    }
    function app(cx, cy, k, t) {
      if (k <= 0) return;
      const booked = t > 6.5;
      c.save();
      c.translate(cx, cy);
      c.scale(pop(k), pop(k));
      box(-90, -125, 180, 250, 22, INK);
      box(-83, -118, 166, 236, 17, '#fff');
      text('RoomMitra', 0, -100, 17, BRAND, 800);
      if (!booked) {
        box(-72, -84, 144, 88, 10, '#e3ece7');
        box(-45, -45, 90, 40, 3, '#ffcf8a', INK);
        c.beginPath();
        c.moveTo(-52, -45);
        c.lineTo(0, -76);
        c.lineTo(52, -45);
        c.closePath();
        c.fillStyle = ACCENT;
        c.fill();
        box(-8, -28, 17, 23, 2, '#a5663f');
        text('Single room near college', 0, 20, 11.5, INK);
        text('WiFi  •  Bed  •  Study table', 0, 39, 10, '#777', 500);
        const press = t > 6.05 && t < 6.3 ? 0.92 : 1;
        c.save();
        c.translate(0, 78);
        c.scale(press, press);
        box(-66, -19, 132, 38, 19, BRAND);
        text('Book Now', 0, 1, 15, '#fff');
        c.restore();
        const tap = seg(t, 5.4, 6.05);
        const r = seg(t, 6.05, 6.5);
        if (r > 0) {
          c.beginPath();
          c.arc(20, 80, 8 + r * 30, 0, 7);
          c.strokeStyle = `rgba(255,122,61,${1 - r})`;
          c.lineWidth = 4;
          c.stroke();
        }
        if (tap > 0) {
          circle(lerp(75, 20, ease(tap)), lerp(130, 82, ease(tap)), 11, 'rgba(255,122,61,.85)');
        }
      } else {
        const q = pop(seg(t, 6.5, 6.95));
        circle(0, -20, 42 * q, '#25b86a');
        if (successCheck.naturalWidth) c.drawImage(successCheck, -28 * q, -20 - 28 * q, 56 * q, 56 * q);
        text('Room Booked!', 0, 46, 18, INK, 800);
        text('Time to move in', 0, 70, 12, '#777', 500);
      }
      c.restore();
    }
    function confetti(cx, cy, k) {
      if (k <= 0 || k >= 1) return;
      const col = [BRAND, ACCENT, '#25b86a', '#ffd257'];
      c.globalAlpha = 1 - k;
      for (let i = 0; i < 40; i++) {
        const a = i * 2.4;
        const d = (60 + ((i * 37) % 120)) * Math.sqrt(k);
        box(cx + Math.cos(a) * d, cy + Math.sin(a) * d + k * k * 120, 8, 8, 2, col[i % 4]);
      }
      c.globalAlpha = 1;
    }
    // ---- one frame of the story at time t ----
    function scene(t, now) {
      const ground = H * 0.74;
      const boyX = W / 2 - 70;
      const speed = 80;
      const scroll = speed * Math.min(t, 3) + speed * 1.6 * seg(t, 8.2, 9.6) * 1.4;
      const total = speed * 3 + speed * 1.6 * 1.4;
      sky(ground, now);
      skyline(scroll, ground);
      for (let i = 0; i < 4; i++) lamp(i * 260 + 40 - scroll, ground);
      house(boyX + 150 - scroll, ground, '#ffe1c2', '#895b46', 'FULL');
      house(boyX + 310 - scroll, ground, '#d6f0d0', '#4a8f7b', 'FULL');
      const homeX = boyX + total + 110;
      house(
        homeX - scroll,
        ground,
        '#e0e9e4',
        BRAND,
        t > 6.5 ? 'BOOKED' : 'TO LET',
        seg(t, 9.5, 9.9),
      );
      street(scroll, ground);
      const walking = t < 3 || (t > 8.2 && t < 10.5);
      const amp = t < 3 ? 1 - seg(t, 2.7, 3) : walking ? 1 : 0;
      const phone = ease(seg(t, 3.2, 3.8)) * (1 - seg(t, 7.2, 7.5));
      const cheer = ease(seg(t, 7.4, 7.6)) * (1 - ease(seg(t, 8, 8.2)));
      const enter = ease(seg(t, 9.8, 10.5));
      const x = lerp(boyX, homeX - total + 26, enter);
      c.globalAlpha = 1 - seg(t, 10.2, 10.5);
      boy(x, ground, (t < 3 ? scroll : t * 110) / 14, amp, phone, cheer, now);
      c.globalAlpha = 1;
      bubble(boyX + 45, ground - 150, 'I need a room!', seg(t, 0.6, 0.95) * (1 - seg(t, 2.6, 2.8)));
      bubble(boyX + 45, ground - 150, 'Open RoomMitra', seg(t, 3.4, 3.75) * (1 - seg(t, 4.3, 4.5)));
      const appY = Math.max(230, ground - 250);
      app(W / 2 + 55, appY, seg(t, 4.4, 4.9) * (1 - seg(t, 7.3, 7.6)), t);
      confetti(W / 2 + 55, appY, seg(t, 6.6, 8));
      const fade = Math.max(seg(t, 10.6, LOOP), 1 - seg(t, 0, 0.35));
      if (fade > 0) {
        c.fillStyle = `rgba(255,255,255,${fade})`;
        c.fillRect(0, 0, W, H);
      }
    }
    // ---- title and progress bar ----
    function hud(t) {
      if (brandImage.complete && brandImage.naturalWidth)
        c.drawImage(brandImage, W / 2 - 105, 14, 210, 70);
      else text('RoomMitra', W / 2, 52, 36, BRAND, 800);
      text('Rooms for students, made easy', W / 2, 98, 13, '#606866', 500);
      const bw = Math.min(260, W - 80);
      const x = (W - bw) / 2;
      const y = H - 52;
      box(x, y, bw, 10, 5, 'rgba(255,255,255,.3)');
      box(x, y, Math.max(10, bw * progress), 10, 5, ACCENT);
      const label = t < 3 ? 'Searching nearby' : t < 6.5 ? 'Checking rooms' : 'Almost home';
      text(
        `${label}${'.'.repeat(1 + (Math.floor(t * 3) % 3))}  ${Math.round(progress * 100)}%`,
        W / 2,
        y + 27,
        13,
        '#fff',
        600,
      );
    }
    let start = null;
    let last = null;
    function frame(ms) {
      if (start === null) start = last = ms;
      const now = (ms - start) / 1000;
      const dt = (ms - last) / 1000;
      last = ms;
      const target = targetRef.current;
      const finished = doneRef.current;
      const goal = finished ? 1 : target !== null && target !== undefined ? clamp(target) : 0.9;
      progress += (goal - progress) * Math.min(1, dt * (finished ? 10 : 0.35));
      const t = reduced ? 7.1 : now % LOOP;
      scene(t, reduced ? 0 : now);
      hud(t);
      if (!reduced || finished) {
        raf = window.requestAnimationFrame(frame);
      }
    }
    const onMotionChange = () => {
      reduced = Boolean(motionQuery && motionQuery.matches);
      if (raf) {
        window.cancelAnimationFrame(raf);
        raf = null;
      }
      if (reduced) {
        progress = doneRef.current ? 1 : (targetRef.current ?? 0.65);
        scene(7.1, 0);
        hud(7.1);
      } else {
        start = last = null;
        raf = window.requestAnimationFrame(frame);
      }
    };
    window.addEventListener('resize', resize);
    resize();
    if (motionQuery && motionQuery.addEventListener) {
      motionQuery.addEventListener('change', onMotionChange);
    }
    if (reduced) {
      progress = doneRef.current ? 1 : (targetRef.current ?? 0.65);
      scene(7.1, 0);
      hud(7.1);
    } else {
      raf = window.requestAnimationFrame(frame);
    }
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (motionQuery && motionQuery.removeEventListener) {
        motionQuery.removeEventListener('change', onMotionChange);
      }
    };
  }, [unmounted]);
  if (unmounted) return null;
  return (
    <div
      role="status"
      aria-label="RoomMitra is loading"
      style={{ transition: 'opacity .5s' }}
      className={`fixed inset-0 z-[9999] bg-white grid place-items-center ${
        isDoneClass ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div ref={rootRef} className="loading-story">
        <span hidden><Check ref={checkRef} size={64} /></span>
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>
      {onSkip && !done && (
        <button
          type="button"
          onClick={onSkip}
          className="fixed right-4 top-4 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-brand"
        >
          Skip <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}
