"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { Check, Eye, Compass } from "lucide-react";

interface NocturneCampaignSectionProps {
  onNotify?: (msg: string) => void;
}

export function NocturneCampaignSection({ onNotify }: NocturneCampaignSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // WebGL setup
    let gl: WebGLRenderingContext | null = null;
    try {
      gl = (canvas.getContext("webgl") || canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    } catch {
      return;
    }
    if (!gl) {
      console.warn("WebGL not supported on this browser.");
      return;
    }

    let animationFrameId: number;
    let isDestroyed = false;

    function syncSize() {
      if (!canvas) return;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || 650;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        syncSize();
      });
      resizeObserver.observe(canvas);
    }
    syncSize();

    // Vertex Shader
    const vsSource = `
      attribute vec2 a_position;
      varying vec2 v_texCoord;
      void main() {
        v_texCoord = a_position * 0.5 + 0.5;
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;

    // Fragment Shader (রিয়েলিস্টিক ড্র্যাপড এমারেল্ড সিল্ক ও অ্যাটেলিয়ার স্টুডিও লাইটিং)
    const fsSource = `
      precision highp float;
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;

      void main() {
        vec2 uv = gl_FragCoord.xy / u_resolution.xy;
        vec2 mouse = u_mouse / u_resolution;

        // টাইম স্কেল - ধীর, শান্ত ও রেশমি মোশন
        float t = u_time * 0.16;

        // অ্যাসপেক্ট রেশিও অ্যাডজাস্টমেন্ট
        float aspect = u_resolution.x / u_resolution.y;
        vec2 st = vec2(uv.x * aspect, uv.y);

        // ১. প্রাকৃতিকভাবে নেমে আসা খাঁটি হ্যান্ডলুম সিল্কের ড্র্যাপারি ও ভাঁজ (Cascading Silk Folds)
        // প্রাথমিক দীর্ঘ উল্লম্ব ভাঁজ (Vertical Drapery Folds)
        float w1 = st.x * 2.6 + sin(st.y * 1.8 + t * 0.22) * 0.65 + t * 0.08;
        float fold1 = sin(w1);
        float dw1_dx = 2.6;
        float dw1_dy = cos(st.y * 1.8 + t * 0.22) * 1.8 * 0.65;

        // গৌণ কাপড়ের টান ও কার্ভ (Secondary Textile Tension)
        float w2 = st.x * 4.8 - st.y * 0.85 + fold1 * 0.65 - t * 0.12;
        float fold2 = cos(w2);
        float dw2_dx = 4.8 + cos(w1) * dw1_dx * 0.65;
        float dw2_dy = -0.85 + cos(w1) * dw1_dy * 0.65;

        // মৃদু অর্গানিক ফ্লো (Gentle Ambient Breeze)
        float w3 = st.x * 1.5 + st.y * 0.7 + t * 0.06;
        float fold3 = sin(w3);
        float dw3_dx = 1.5;
        float dw3_dy = 0.7;

        // ভাঁজের উচ্চতা ও সঠিক অ্যানালিটিকাল সারফেস গ্রেডিয়েন্ট (Surface Normal)
        float height = fold1 * 0.55 + fold2 * 0.22 + fold3 * 0.28;
        float dhdx = (cos(w1) * dw1_dx * 0.55 - sin(w2) * dw2_dx * 0.22 + cos(w3) * dw3_dx * 0.28) * aspect;
        float dhdy = (cos(w1) * dw1_dy * 0.55 - sin(w2) * dw2_dy * 0.22 + cos(w3) * dw3_dy * 0.28);

        // সিল্ক কাপড়ের ৩ডি সারফেস নরমাল
        vec3 normal = normalize(vec3(-dhdx * 0.42, -dhdy * 0.22, 1.0));

        // ২. স্টুডিও লাইটিং: সফট কি-লাইট এবং মাউস ইন্টারঅ্যাকশন
        vec3 lightPos = vec3((mouse.x - 0.5) * 1.3 - 0.2, (mouse.y - 0.5) * 0.9 + 0.6, 1.4);
        vec3 lightDir = normalize(lightPos - vec3(uv.x - 0.5, uv.y - 0.5, 0.0));
        vec3 viewDir = vec3(0.0, 0.0, 1.0);
        vec3 halfVec = normalize(lightDir + viewDir);

        // কাপড়ের সফট ডিফিউজ লাইটিং (Half-Lambert)
        float NdotL = clamp(dot(normal, lightDir), 0.0, 1.0);
        float clothDiffuse = pow(NdotL * 0.55 + 0.45, 1.35);

        // ৩. সিল্ক ভেলভেট গ্রেজিং শীন (Fresnel Edge Sheen on Folds)
        float NdotV = clamp(dot(normal, viewDir), 0.0, 1.0);
        float grazingSheen = pow(1.0 - NdotV, 2.6) * (NdotL * 0.6 + 0.4);

        // ৪. ২৪ ক্যারেট অ্যান্টিক জারি সুতোর মৃদু রিফ্লেকশন (Zari Thread Glint)
        float NdotH = clamp(dot(normal, halfVec), 0.0, 1.0);
        float zariGlint = pow(NdotH, 26.0) * NdotL;

        // ৫. হ্যান্ডলুম জামদানি মাইক্রো-বুনন গ্রেইন (Warp & Weft Tactile Grain)
        float yarnX = cos(gl_FragCoord.x * 1.1);
        float yarnY = cos(gl_FragCoord.y * 1.1);
        float weaveGrain = (yarnX * yarnY) * 0.026;

        // ওটফি রয়েল বেঙ্গল এমারেল্ড লাক্সারি প্যালেট
        vec3 shadowCol   = vec3(0.024, 0.052, 0.038); // #060d0a - ডিপেস্ট শ্যাডো
        vec3 emeraldMid  = vec3(0.058, 0.125, 0.092); // #0f2017 - রয়েল এমারেল্ড সিল্ক বডি
        vec3 emeraldLust = vec3(0.098, 0.196, 0.145); // #193225 - সিল্কের ক্রেস্ট লাইট
        vec3 antiqueGold = vec3(0.820, 0.680, 0.380); // #d1ad61 - ২৪ ক্যারেট জারি শিমার
        vec3 silkSheen   = vec3(0.720, 0.810, 0.700); // ফাইবার লাস্টার

        // রিয়েলিস্টিক ফ্যাব্রিক ব্লেন্ডিং
        vec3 col = mix(shadowCol, emeraldMid, clothDiffuse);
        col = mix(col, emeraldLust, clamp(height * 0.5 + 0.5, 0.0, 1.0) * 0.55);

        // সফট সিল্ক শীন যোগ
        col += silkSheen * grazingSheen * 0.26;

        // ভাঁজের চূড়ায় খাঁটি অ্যান্টিক গোল্ড জারি স্পার্কল
        col += antiqueGold * zariGlint * 0.38;

        // স্পর্শযোগ্য হ্যান্ডলুম টেক্সটাইল গ্রেইন
        col += vec3(weaveGrain);

        // ৬. বায়ুমণ্ডলীয় ভাসমান সোনালি জারি ডাস্ট পার্টিক্যালস (Floating Atelier Motes)
        float dust = 0.0;
        for (int i = 0; i < 6; i++) {
          float fi = float(i);
          vec2 pPos = vec2(
            fract(sin(fi * 78.233 + 1.2) * 43758.5453 + t * 0.02 + sin(t * 0.08 + fi) * 0.04),
            fract(cos(fi * 45.197 + 2.8) * 23421.6312 + t * 0.035 * (0.8 + fi * 0.1))
          );
          float dist = length(uv - pPos);
          float pSize = 0.0032 + sin(t * 0.7 + fi * 2.0) * 0.0008;
          float pGlow = smoothstep(pSize * 4.0, pSize * 0.2, dist);
          dust += pGlow * (0.32 + sin(t * 1.4 + fi) * 0.14);
        }
        col += antiqueGold * dust * 0.65;

        // ৭. সফট সিনেমাটিক ভিনিয়েট (Cinematic Vignette)
        vec2 centerDist = (uv - vec2(0.5, 0.5));
        float vignette = 1.0 - dot(centerDist, centerDist) * 0.72;
        col *= clamp(vignette, 0.0, 1.0);

        gl_FragColor = vec4(col, 0.98);
      }
    `;

    // Shader compiler helper
    function compileShader(type: number, src: string) {
      if (!gl) return null;
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vShader = compileShader(gl.VERTEX_SHADER, vsSource);
    const fShader = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vShader || !fShader) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vShader);
    gl.attachShader(prog, fShader);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    // Fullscreen quad buffer
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const pos = gl.getAttribLocation(prog, "a_position");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "u_time");
    const uRes = gl.getUniformLocation(prog, "u_resolution");
    const uMouse = gl.getUniformLocation(prog, "u_mouse");

    // Mouse movement tracking with smooth physical lerp
    const targetMouse = { x: canvas.width / 2, y: canvas.height / 2 };
    const currentMouse = { x: canvas.width / 2, y: canvas.height / 2 };

    const handleMouseMove = (event: MouseEvent) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = 1.0 - (event.clientY - rect.top) / rect.height;
        targetMouse.x = nx * canvas.width;
        targetMouse.y = ny * canvas.height;
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    // Render Loop
    function render(time: number) {
      if (isDestroyed || !gl || !canvas) return;
      if (!resizeObserver) syncSize();

      // Smooth studio light gliding
      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.045;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.045;

      gl.viewport(0, 0, canvas.width, canvas.height);
      if (uTime) gl.uniform1f(uTime, time * 0.001);
      if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
      if (uMouse) gl.uniform2f(uMouse, currentMouse.x, currentMouse.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      animationFrameId = requestAnimationFrame(render);
    }
    animationFrameId = requestAnimationFrame(render);

    return () => {
      isDestroyed = true;
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      if (resizeObserver) resizeObserver.disconnect();
      if (buf) gl.deleteBuffer(buf);
      if (prog) gl.deleteProgram(prog);
      if (vShader) gl.deleteShader(vShader);
      if (fShader) gl.deleteShader(fShader);
    };
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative w-full overflow-hidden bg-[#0c1712] min-h-[680px] lg:min-h-[750px] flex items-center"
      aria-label="The Nocturne of Bengal Campaign"
    >
      {/* 1. Animated WebGL Emerald Shader Canvas */}
      <canvas
        ref={canvasRef}
        id="emerald-shader-canvas"
        className="absolute inset-0 w-full h-full block pointer-events-none"
        style={{ width: "100%", height: "100%" }}
      />

      {/* Ambient Radial Fallback in case WebGL is initializing or on mobile */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 mix-blend-screen"
        style={{
          background:
            "radial-gradient(ellipse at 70% 50%, rgba(32,56,45,0.7) 0%, rgba(20,37,29,0.3) 50%, transparent 80%)",
        }}
      />

      {/* 2. Foreground Luxury Editorial Content */}
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 lg:px-12 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Campaign Narrative (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col items-start text-left">
            {/* Limited Edition Dispatch Pill */}
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[#b89758]/50 bg-[#0c1712]/80 backdrop-blur-md mb-6 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#d4af37] animate-pulse" />
              <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.22em] text-[#d4af37] font-semibold">
                LIMITED CAMPAIGN DISPATCH • 07 PIECES CRAFTED
              </span>
            </div>

            {/* Campaign Master Title */}
            <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-white font-normal tracking-wide leading-[1.12] mb-3">
              THE NOCTURNE OF<br />BENGAL
            </h2>

            {/* Subtitle with Antique Zari Italic */}
            <p className="font-serif italic text-lg sm:text-xl text-[#d4af37]/90 tracking-wide mb-6">
              Heritage Emerald Jamdani &amp; 24K Handcrafted Zardozi
            </p>

            {/* Price & Artisan Specs Strip */}
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-white/90 mb-6 py-2 border-y border-white/10 w-full max-w-xl">
              <span className="font-serif text-2xl sm:text-3xl font-medium text-white tracking-tight">
                ৳ 38,500
              </span>
              <span className="text-white/30">•</span>
              <span className="text-[#e5e8e4] text-xs font-medium uppercase tracking-widest bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                45 Days Handloom Weave
              </span>
              <span className="text-white/30">•</span>
              <span className="text-[10px] uppercase tracking-widest text-[#d4af37] bg-[#b89758]/20 border border-[#b89758]/50 px-2.5 py-1 rounded-full font-semibold">
                Master Artisan Piece
              </span>
            </div>

            {/* Story Paragraph */}
            <p className="text-sm sm:text-base text-[#e5e8e4]/85 leading-relaxed max-w-xl mb-8 font-light">
              Handcrafted on heritage pit looms along the Shitalakhya river, woven with superfine muslin and adorned with antique bullion gold zardozi motifs. Each piece reflects three generations of Bangladeshi weaving mastery.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
              <button
                type="button"
                onClick={() =>
                  onNotify?.(
                    "Reservation request recorded for The Nocturne of Bengal. Atelier concierge will contact you."
                  )
                }
                className="w-full sm:w-auto px-7 py-3.5 bg-[#b89758] hover:bg-[#c9a768] text-[#0c1712] text-xs uppercase tracking-[0.18em] font-semibold transition-all duration-300 shadow-lg shadow-[#b89758]/20 flex items-center justify-center gap-2.5 cursor-pointer active:scale-95"
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>Reserve Atelier Piece</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onNotify?.(
                    "360° Studio Experience active. You are viewing the Shitalakhya Heritage Edition."
                  )
                }
                className="w-full sm:w-auto px-7 py-3.5 bg-white/5 hover:bg-white/10 border border-white/30 text-white text-xs uppercase tracking-[0.18em] font-medium transition-all duration-300 backdrop-blur-sm flex items-center justify-center gap-2.5 cursor-pointer active:scale-95"
              >
                <Compass className="w-4 h-4 text-[#d4af37]" />
                <span>Experience in 360° / Try-On</span>
              </button>
            </div>
          </div>

          {/* Right Column: Masterpiece Showcase Card (5 Cols) */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[440px] aspect-[3/4] rounded-sm overflow-hidden shadow-2xl border border-white/20 bg-[#d8cec3] group">
              {/* Garment Image on Pedestal */}
              <Image
                src="/assets/eid/nocturne-garment-clean.jpg"
                alt="The Nocturne of Bengal - Heritage Emerald Jamdani"
                fill
                unoptimized
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                priority
              />

              {/* Top Campaign Badge */}
              <div className="absolute top-4 left-4 z-10">
                <span className="px-3 py-1 bg-white/95 backdrop-blur-md text-[10px] uppercase tracking-[0.2em] text-[#1c1c19] font-medium shadow-md">
                  • CAMPAIGN ADVERTISEMENT • 2026
                </span>
              </div>

              {/* Bottom Information Badges */}
              <div className="absolute bottom-4 inset-x-4 flex items-center justify-between z-10 gap-2">
                <span className="px-3 py-1.5 bg-[#0c1712]/80 backdrop-blur-md text-[10px] uppercase tracking-wider text-[#e5e8e4] font-medium border border-white/15 shadow-sm">
                  Shitalakhya Loom Archive
                </span>

                <button
                  type="button"
                  onClick={() =>
                    onNotify?.(
                      "Weave Inspector: 100-count Dhakai Muslin weft, genuine 24K gold zardozi bullion wire."
                    )
                  }
                  className="px-3 py-1.5 bg-[#0c1712]/85 hover:bg-[#0c1712] backdrop-blur-md text-[10px] uppercase tracking-wider text-[#d4af37] font-medium border border-[#b89758]/50 transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-95"
                >
                  <Eye className="w-3.5 h-3.5 text-[#d4af37]" />
                  <span>Inspect Weave</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
