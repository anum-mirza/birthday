"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { MEMORIES } from "./memories-data";
import BirthdayScene from "./components/birthday/BirthdayScene";

const earlierFlowers = [
  ["lily", 182, 20, 174, -7],
  ["rose", 66, 100, 160, -10],
  ["rose", 178, 83, 176, 4],
  ["lotus", 290, 91, 168, 7],
  ["rose", 360, 134, 153, 11],
  ["daisy", 20, 193, 155, -10],
  ["rose", 121, 177, 168, 7],
  ["lily", 221, 165, 166, -4],
  ["lotus", 315, 199, 159, 8],
  ["daisy", 392, 226, 145, 12],
  ["rose", 63, 261, 160, -5],
  ["daisy", 153, 257, 157, 5],
  ["rose", 244, 256, 164, -4],
  ["lily", 333, 270, 157, 7],
  ["lotus", 27, 310, 145, -9],
  ["rose", 116, 318, 157, 4],
  ["daisy", 209, 315, 153, -5],
  ["rose", 297, 324, 155, 5],
  ["lily", 381, 315, 145, 9],
] as const;
type BouquetChoice = "layered" | "illustrated";
const DEFAULT_BOUQUET: BouquetChoice = "layered";

// Drop your sparkle sound at public/music/sparkle.mp3 (or change this path).
const SPARKLE_SOUND_SRC = "/music/sparkle.mp3";

// Each entry: [imagePath, peakX(vw), peakY(vh), endX(vw), endY(vh), peakScale, endScale, rotate(deg), delay(s), duration(s), flutter(s)]
// Images are matched to their actual visual facing direction:
// - Front-facing (01, 05, 11) -> center / up / toward viewer
// - Facing right (04, 07, 08, 09, 10) -> fly right / up-right off screen
// - Facing left (02, 03, 06, 12) -> fly left / up-left off screen
const BUTTERFLY_SPLASH = [
  // Center & toward viewer, sweeping up off the top of the screen
  [
    "/butterflies/butterfly-05-front-open-wings.png",
    0,
    -12,
    0,
    -88,
    2.35,
    2.75,
    0,
    0.38,
    2.75,
    0.23,
  ],
  [
    "/butterflies/butterfly-01-front-facing.png",
    -8,
    -18,
    -16,
    -90,
    2.05,
    2.4,
    -6,
    0.5,
    2.8,
    0.25,
  ],
  [
    "/butterflies/butterfly-11-front-flight.png",
    9,
    -16,
    18,
    -90,
    2.05,
    2.4,
    6,
    0.6,
    2.8,
    0.24,
  ],
  [
    "/butterflies/butterfly-01-front-facing.png",
    3,
    -30,
    5,
    -92,
    1.55,
    1.85,
    3,
    0.78,
    2.65,
    0.26,
  ],
  [
    "/butterflies/butterfly-05-front-open-wings.png",
    -12,
    -24,
    -22,
    -92,
    1.65,
    1.95,
    -5,
    0.88,
    2.65,
    0.24,
  ],

  // Facing RIGHT -> fly right / up-right off the right & top-right edges
  [
    "/butterflies/butterfly-09-flight-left.png",
    26,
    -16,
    78,
    -42,
    1.85,
    2.15,
    6,
    0.44,
    2.75,
    0.26,
  ],
  [
    "/butterflies/butterfly-04-diagonal-left.png",
    28,
    -4,
    82,
    -16,
    1.75,
    2.05,
    4,
    0.54,
    2.75,
    0.27,
  ],
  [
    "/butterflies/butterfly-07-tilted-left.png",
    22,
    -28,
    68,
    -76,
    1.55,
    1.85,
    8,
    0.62,
    2.8,
    0.25,
  ],
  [
    "/butterflies/butterfly-10-flight-up.png",
    18,
    -32,
    54,
    -84,
    1.5,
    1.8,
    -6,
    0.7,
    2.75,
    0.27,
  ],
  [
    "/butterflies/butterfly-08-tilted-right.png",
    30,
    6,
    84,
    12,
    1.65,
    1.95,
    10,
    0.76,
    2.75,
    0.28,
  ],
  [
    "/butterflies/butterfly-09-flight-left.png",
    20,
    -22,
    74,
    -62,
    1.45,
    1.75,
    5,
    0.9,
    2.65,
    0.26,
  ],

  // Facing LEFT -> fly left / up-left off the left & top-left edges
  [
    "/butterflies/butterfly-12-flight-right.png",
    -26,
    -16,
    -78,
    -42,
    1.85,
    2.15,
    -6,
    0.46,
    2.75,
    0.26,
  ],
  [
    "/butterflies/butterfly-02-side-left.png",
    -28,
    -4,
    -82,
    -16,
    1.75,
    2.05,
    -4,
    0.56,
    2.75,
    0.28,
  ],
  [
    "/butterflies/butterfly-06-diagonal-right.png",
    -22,
    -28,
    -68,
    -76,
    1.55,
    1.85,
    -8,
    0.64,
    2.8,
    0.25,
  ],
  [
    "/butterflies/butterfly-03-side-right.png",
    -30,
    6,
    -84,
    12,
    1.65,
    1.95,
    -10,
    0.74,
    2.75,
    0.27,
  ],
  [
    "/butterflies/butterfly-12-flight-right.png",
    -20,
    -22,
    -74,
    -62,
    1.45,
    1.75,
    -5,
    0.92,
    2.65,
    0.27,
  ],
] as const;

const SPARKLE_GLINTS = [
  [-18, -14, 0.45, 1.1],
  [16, -18, 0.52, 0.95],
  [-26, 4, 0.6, 0.85],
  [24, 2, 0.64, 1.05],
  [-8, -28, 0.56, 1.0],
  [10, -26, 0.7, 0.9],
  [-14, 12, 0.76, 0.85],
  [18, 14, 0.82, 0.95],
] as const;

export default function Home() {
  const [opened, setOpened] = useState(false);
  const [scene, setScene] = useState<"opening" | "memories" | "surprise">(
    "opening",
  );
  const [focusedMemoryIndex, setFocusedMemoryIndex] = useState<number | null>(
    null,
  );
  const [musicOn, setMusicOn] = useState(false);
  const [musicBlocked, setMusicBlocked] = useState(false);
  const [bouquetChoice, setBouquetChoice] =
    useState<BouquetChoice>(DEFAULT_BOUQUET);
  const [bouquetChoiceLoaded, setBouquetChoiceLoaded] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const sparkleAudio = useRef<HTMLAudioElement>(null);
  const userMutedRef = useRef(false);
  const volumeTargetRef = useRef(0.42);

  useEffect(() => {
    const preventZoomKeys = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey)) return;
      if (
        event.key === "+" ||
        event.key === "=" ||
        event.key === "-" ||
        event.key === "_" ||
        event.key === "0" ||
        event.code === "Equal" ||
        event.code === "Minus" ||
        event.code === "Digit0" ||
        event.code === "NumpadAdd" ||
        event.code === "NumpadSubtract" ||
        event.code === "Numpad0"
      ) {
        event.preventDefault();
      }
    };

    const preventWheelZoom = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
      }
    };

    window.addEventListener("keydown", preventZoomKeys);
    window.addEventListener("wheel", preventWheelZoom, { passive: false });
    return () => {
      window.removeEventListener("keydown", preventZoomKeys);
      window.removeEventListener("wheel", preventWheelZoom);
    };
  }, []);

  useEffect(() => {
    const sparkle = sparkleAudio.current;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reducedMotion) {
      const doneTimer = window.setTimeout(() => setSplashDone(true), 0);
      return () => window.clearTimeout(doneTimer);
    }

    const soundTimer = window.setTimeout(() => {
      if (!sparkle) return;
      sparkle.volume = 0.55;
      sparkle.currentTime = 0;
      sparkle.play().catch(() => {});
    }, 500);

    const endTimer = window.setTimeout(() => {
      setSplashDone(true);
    }, 4800);

    return () => {
      window.clearTimeout(soundTimer);
      window.clearTimeout(endTimer);
    };
  }, []);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    volumeTargetRef.current = scene === "surprise" ? 0.16 : 0.42;
    let frame = 0;
    const fade = () => {
      const target = volumeTargetRef.current;
      player.volume += (target - player.volume) * 0.045;
      if (Math.abs(target - player.volume) > 0.004) frame = requestAnimationFrame(fade);
      else player.volume = target;
    };
    frame = requestAnimationFrame(fade);
    return () => cancelAnimationFrame(frame);
  }, [scene]);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;

    let disposed = false;
    const cleanupListeners = () => {
      window.removeEventListener("pointerdown", startOnInteraction);
      window.removeEventListener("keydown", startOnInteraction);
      window.removeEventListener("touchstart", startOnInteraction);
    };

    const tryPlay = () => {
      if (disposed || userMutedRef.current) return;
      player
        .play()
        .then(() => {
          if (disposed) return;
          setMusicOn(true);
          setMusicBlocked(false);
          cleanupListeners();
        })
        .catch(() => {
          if (disposed) return;
          setMusicBlocked(true);
        });
    };

    const startOnInteraction = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(".music-toggle")) return;
      tryPlay();
    };

    window.addEventListener("pointerdown", startOnInteraction, {
      passive: true,
    });
    window.addEventListener("keydown", startOnInteraction, { passive: true });
    window.addEventListener("touchstart", startOnInteraction, {
      passive: true,
    });

    tryPlay();

    return () => {
      disposed = true;
      cleanupListeners();
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    const saved = window.localStorage.getItem("birthday-bouquet-choice");
    if (saved === "layered" || saved === "illustrated") setBouquetChoice(saved);
    setBouquetChoiceLoaded(true);
  }, []);

  useEffect(() => {
    if (!bouquetChoiceLoaded || process.env.NODE_ENV === "production") return;
    window.localStorage.setItem("birthday-bouquet-choice", bouquetChoice);
  }, [bouquetChoice, bouquetChoiceLoaded]);

  async function toggleMusic() {
    if (!audio.current) return;
    if (musicOn) {
      userMutedRef.current = true;
      audio.current.pause();
      setMusicOn(false);
      return;
    }
    userMutedRef.current = false;
    try {
      await audio.current.play();
      setMusicOn(true);
      setMusicBlocked(false);
    } catch {
      setMusicOn(false);
    }
  }

  function goToMemories() {
    setOpened(false);
    setFocusedMemoryIndex(null);
    setScene("memories");
  }

  function goToSurprise() {
    setOpened(false);
    setFocusedMemoryIndex(null);
    setScene("surprise");
  }

  function prevFocusedMemory() {
    setFocusedMemoryIndex((index) =>
      index === null ? 0 : (index - 1 + MEMORIES.length) % MEMORIES.length,
    );
  }

  function nextFocusedMemory() {
    setFocusedMemoryIndex((index) =>
      index === null ? 0 : (index + 1) % MEMORIES.length,
    );
  }

  useEffect(() => {
    if (scene !== "memories" || focusedMemoryIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFocusedMemoryIndex(null);
      if (event.key === "ArrowLeft") prevFocusedMemory();
      if (event.key === "ArrowRight") nextFocusedMemory();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [scene, focusedMemoryIndex]);

  const focusedMemory =
    focusedMemoryIndex !== null ? MEMORIES[focusedMemoryIndex] : null;

  return (
    <main className={`birthday-opening${opened ? " note-open" : ""}`}>
      <div className="paper-grain" aria-hidden="true" />
      <audio
        ref={audio}
        src="/music/soft-song.mp3"
        autoPlay
        loop
        preload="auto"
        onPlay={() => {
          setMusicOn(true);
          setMusicBlocked(false);
        }}
        onPause={() => setMusicOn(false)}
      />
      <audio ref={sparkleAudio} src={SPARKLE_SOUND_SRC} preload="auto" />

      <button
        className="music-toggle"
        onClick={toggleMusic}
        aria-pressed={!musicOn}
        aria-label={musicOn ? "Mute background song" : "Play background song"}
      >
        <span className="music-dot" />
        {musicOn
          ? "Mute song"
          : musicBlocked
            ? "Tap for the song"
            : "Unmute song"}
      </button>
      {scene === "opening" && process.env.NODE_ENV !== "production" && (
        <div className="bouquet-controls">
          <label className="bouquet-picker-label">
            <span>Bouquet</span>
            <select
              className="bouquet-picker"
              value={bouquetChoice}
              onChange={(event) =>
                setBouquetChoice(event.target.value as BouquetChoice)
              }
            >
              <option value="layered">Layered watercolor flowers</option>
              <option value="illustrated">Illustrator bouquet</option>
            </select>
          </label>
        </div>
      )}

      {scene === "opening" ? (
        <section className="opening-hero" aria-label="Birthday bouquet opening">
          <svg
            className="bead-garland"
            viewBox="0 0 1000 800"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <path
                id="garland-route"
                d="M -30,-60 C 45,5 145,10 220,0 C 300,-12 370,40 300,88 C 220,140 70,115 40,180 C 5,255 135,285 65,350 C -5,420 100,475 52,535 C 5,600 120,630 65,700 C 30,748 10,810 -25,850 C 180,745 360,790 500,810 C 680,835 835,780 1025,850 C 950,760 875,735 925,680 C 985,615 865,575 930,515 C 1000,445 870,400 940,335 C 1010,270 875,225 950,165 C 1015,110 940,45 1030,-35"
              />
              <g id="garland-blossom">
                <path
                  d="M0,-18 C-5,-30 -19,-28 -20,-17 C-21,-9 -13,-4 0,0 C-13,4 -20,10 -17,18 C-13,29 1,28 5,16 C8,27 21,29 25,19 C29,9 20,3 7,0 C19,-5 25,-14 19,-22 C12,-30 2,-26 0,-18Z"
                  fill="#f1bac0"
                  stroke="#bc7d7b"
                  strokeWidth="1.5"
                />
                <circle cy="0" r="5" fill="#d8a65b" />
                <circle cx="-7" cy="-3" r="1.2" fill="#a87848" />
                <circle cx="8" cy="-2" r="1.2" fill="#a87848" />
                <circle cx="2" cy="7" r="1.2" fill="#a87848" />
              </g>
              <g id="garland-leaf">
                <path
                  d="M0,0 C10,-14 25,-17 34,-9 C28,5 15,12 0,0Z"
                  fill="#8c9c78"
                  stroke="#697d64"
                  strokeWidth="1.5"
                />
                <path d="M2,0 29,-9" stroke="#d4d8b0" strokeWidth="1" />
              </g>
            </defs>
            <path
              className="garland-string-halo"
              d="M -30,-60 C 45,5 145,10 220,0 C 300,-12 370,40 300,88 C 220,140 70,115 40,180 C 5,255 135,285 65,350 C -5,420 100,475 52,535 C 5,600 120,630 65,700 C 30,748 10,810 -25,850 C 180,745 360,790 500,810 C 680,835 835,780 1025,850 C 950,760 875,735 925,680 C 985,615 865,575 930,515 C 1000,445 870,400 940,335 C 1010,270 875,225 950,165 C 1015,110 940,45 1030,-35"
            />
            <path
              className="garland-string"
              pathLength="1000"
              d="M -30,-60 C 45,5 145,10 220,0 C 300,-12 370,40 300,88 C 220,140 70,115 40,180 C 5,255 135,285 65,350 C -5,420 100,475 52,535 C 5,600 120,630 65,700 C 30,748 10,810 -25,850 C 180,745 360,790 500,810 C 680,835 835,780 1025,850 C 950,760 875,735 925,680 C 985,615 865,575 930,515 C 1000,445 870,400 940,335 C 1010,270 875,225 950,165 C 1015,110 940,45 1030,-35"
            />
            {Array.from({ length: 32 }, (_, i) => (
              <circle
                key={`garland-bead-${i}`}
                className={`garland-bead bead-tone-${i % 4}`}
                r={i % 5 === 0 ? 8 : 5.5}
              >
                <animateMotion
                  begin={`${0.8 + i * 0.12}s`}
                  dur="10s"
                  repeatCount="indefinite"
                  rotate="auto"
                >
                  <mpath href="#garland-route" />
                </animateMotion>
              </circle>
            ))}
            {Array.from({ length: 11 }, (_, i) => (
              <g key={`garland-flower-${i}`} className="garland-flower">
                <use
                  href="#garland-blossom"
                  transform={`scale(${i % 3 === 0 ? 1 : 0.72})`}
                />
                <animateMotion
                  begin={`${1.25 + i * 0.42}s`}
                  dur="11s"
                  repeatCount="indefinite"
                  rotate="auto"
                >
                  <mpath href="#garland-route" />
                </animateMotion>
              </g>
            ))}
            {Array.from({ length: 16 }, (_, i) => (
              <g key={`garland-leaf-${i}`} className="garland-leaf">
                <use
                  href="#garland-leaf"
                  transform={`rotate(${i % 2 ? 150 : -28}) scale(${i % 3 === 0 ? 1 : 0.75})`}
                />
                <animateMotion
                  begin={`${1.45 + i * 0.27}s`}
                  dur="10.5s"
                  repeatCount="indefinite"
                  rotate="auto"
                >
                  <mpath href="#garland-route" />
                </animateMotion>
              </g>
            ))}
          </svg>
          <header className="opening-copy">
            <p className="opening-kicker">a little world made just for you</p>
            <h1>For my favorite person</h1>
            <p className="opening-subtitle">
              Take a breath, lovely. I made this with you in mind.
            </p>
          </header>

          <section
            className={`bouquet-scene bouquet-scene--${bouquetChoice}`}
            aria-label="A blooming paper bouquet with a folded birthday note"
          >
            <div className="bouquet-wrap" aria-hidden="true">
              <div className="bouquet-halo" />
              {bouquetChoice === "layered" ? (
                <div
                  className="earlier-bouquet"
                  aria-label="Earlier layered flower bouquet"
                >
                  <svg
                    className="earlier-wrap-back"
                    viewBox="0 0 560 560"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="wrap-back-cream"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0" stopColor="#fffbf4" />
                        <stop offset=".55" stopColor="#f6e8da" />
                        <stop offset="1" stopColor="#e8d0c1" />
                      </linearGradient>
                      <linearGradient
                        id="wrap-back-blush"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0" stopColor="#fbece7" />
                        <stop offset=".55" stopColor="#f0d3ce" />
                        <stop offset="1" stopColor="#dfbbb7" />
                      </linearGradient>
                      <linearGradient
                        id="wrap-back-sage"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0" stopColor="#eef3e7" />
                        <stop offset="1" stopColor="#cad6c0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M64 316Q280 264 496 316L392 528Q280 554 168 528Z"
                      fill="url(#wrap-back-cream)"
                      stroke="#d6beaa"
                      strokeWidth="2"
                    />
                    <path
                      d="M48 296C4 328-16 376-8 420L188 534Q140 420 48 296Z"
                      fill="url(#wrap-back-blush)"
                      stroke="#d3b2ab"
                      strokeWidth="2"
                    />
                    <path
                      d="M512 296C556 328 576 376 568 420L372 534Q420 420 512 296Z"
                      fill="url(#wrap-back-blush)"
                      stroke="#d3b2ab"
                      strokeWidth="2"
                    />
                    <path
                      d="M28 336C6 364 4 398 12 426L144 490Q94 405 28 336Z"
                      fill="url(#wrap-back-sage)"
                      stroke="#b4c2a8"
                      strokeWidth="1.5"
                      opacity=".76"
                    />
                    <path
                      d="M532 336C554 364 556 398 548 426L416 490Q466 405 532 336Z"
                      fill="url(#wrap-back-sage)"
                      stroke="#b4c2a8"
                      strokeWidth="1.5"
                      opacity=".76"
                    />
                    <path
                      d="M90 342Q154 434 212 518M470 342Q406 434 348 518"
                      fill="none"
                      stroke="#c8aa9b"
                      strokeWidth="1.5"
                      opacity=".36"
                    />
                  </svg>
                  <svg
                    className="earlier-stems"
                    viewBox="0 0 560 560"
                    aria-hidden="true"
                  >
                    <path
                      d="M280 520Q220 330 75 150M280 520Q245 300 210 80M280 520Q280 290 280 55M280 520Q325 305 365 90M280 520Q370 330 470 170M280 520Q190 365 110 250M280 520Q350 365 430 255"
                      fill="none"
                      stroke="#71886d"
                      strokeWidth="7"
                      strokeLinecap="round"
                    />
                    <path
                      d="M130 320q-60-60-92-15 38 47 92 15m56 31q-8-72-61-68-4 49 61 68m236-38q62-61 95-18-37 49-95 18m-55 37q8-72 62-68 3 49-62 68m-116 30q-53-62-90-31 24 52 90 31m156-1q53-62 90-31-24 52-90 31"
                      fill="#a7b48b"
                      stroke="#657c63"
                      strokeWidth="3"
                    />
                  </svg>
                  {earlierFlowers.map(([name, x, y, size, rotate], i) => (
                    <Image
                      key={`earlier-${i}`}
                      className="earlier-bloom"
                      src={`/flowers/${name}.png`}
                      width={500}
                      height={500}
                      alt=""
                      style={{
                        left: `${x / 5.6}%`,
                        top: `${y / 5.6}%`,
                        width: `${size / 5.6}%`,
                        transform: `rotate(${rotate}deg)`,
                        animationDelay: `${i * 0.08}s`,
                      }}
                    />
                  ))}
                  <svg
                    className="earlier-wrap"
                    viewBox="0 0 560 560"
                    aria-hidden="true"
                  >
                    <defs>
                      <linearGradient
                        id="wrap-skirt-grad"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0" stopColor="#f3dfd0" />
                        <stop offset=".45" stopColor="#fff7ec" />
                        <stop offset=".8" stopColor="#eed5c8" />
                        <stop offset="1" stopColor="#d9bba9" />
                      </linearGradient>
                      <linearGradient
                        id="wrap-left-panel"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0" stopColor="#fffaf2" />
                        <stop offset=".52" stopColor="#f7e7da" />
                        <stop offset="1" stopColor="#ebd1c7" />
                      </linearGradient>
                      <linearGradient
                        id="wrap-right-panel"
                        x1="1"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0" stopColor="#f9eae0" />
                        <stop offset=".48" stopColor="#fffaf3" />
                        <stop offset="1" stopColor="#eed4cc" />
                      </linearGradient>
                      <linearGradient
                        id="wrap-cuff-blush"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0" stopColor="#fdf1ec" />
                        <stop offset=".5" stopColor="#f5dad5" />
                        <stop offset="1" stopColor="#fdf1ec" />
                      </linearGradient>
                      <linearGradient
                        id="wrap-ribbon-band"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="0"
                      >
                        <stop offset="0" stopColor="#b56774" />
                        <stop offset=".5" stopColor="#e29d9d" />
                        <stop offset="1" stopColor="#b16370" />
                      </linearGradient>
                      <linearGradient
                        id="wrap-ribbon-silk"
                        x1="0"
                        y1="0"
                        x2="1"
                        y2="1"
                      >
                        <stop offset="0" stopColor="#e7a8a7" />
                        <stop offset=".52" stopColor="#c97d85" />
                        <stop offset="1" stopColor="#a45c6a" />
                      </linearGradient>
                      <filter
                        id="wrap-flap-shadow"
                        x="-12%"
                        y="-12%"
                        width="124%"
                        height="128%"
                      >
                        <feDropShadow
                          dx="-2.5"
                          dy="2.5"
                          stdDeviation="3.5"
                          floodColor="#6a4b41"
                          floodOpacity="0.16"
                        />
                      </filter>
                    </defs>
                    <path
                      d="M200 516L146 578Q214 594 280 584Q346 594 414 578L360 516Z"
                      fill="url(#wrap-skirt-grad)"
                      stroke="#c7aa96"
                      strokeWidth="2.2"
                    />
                    <path
                      d="M242 522L182 582M262 524L228 586M280 524V584M298 524L332 586M318 522L378 582"
                      fill="none"
                      stroke="#bc9d89"
                      strokeWidth="1.5"
                      opacity=".44"
                    />
                    <path
                      d="M-8 412C58 456 178 470 316 482L352 518Q280 530 202 518C118 490 42 454-8 412Z"
                      fill="url(#wrap-left-panel)"
                      stroke="#cbb09c"
                      strokeWidth="2.2"
                    />
                    <path
                      d="M-4 415C62 458 178 472 312 484C194 480 74 464-4 415Z"
                      fill="url(#wrap-cuff-blush)"
                      opacity=".78"
                    />
                    <path
                      d="M36 442Q138 486 226 516M118 468Q186 495 252 516"
                      fill="none"
                      stroke="#be9e8a"
                      strokeWidth="1.5"
                      opacity=".4"
                    />
                    <g filter="url(#wrap-flap-shadow)">
                      <path
                        d="M568 412C502 456 382 472 242 486L204 518Q280 530 358 518C442 490 518 454 568 412Z"
                        fill="url(#wrap-right-panel)"
                        stroke="#cbb09c"
                        strokeWidth="2.2"
                      />
                      <path
                        d="M564 415C498 458 382 474 246 488C364 484 484 466 564 415Z"
                        fill="url(#wrap-cuff-blush)"
                        opacity=".78"
                      />
                    </g>
                    <path
                      d="M243 487L207 517"
                      fill="none"
                      stroke="#fff9f1"
                      strokeWidth="2"
                      opacity=".8"
                    />
                    <path
                      d="M524 442Q422 486 334 516M442 468Q374 495 308 516"
                      fill="none"
                      stroke="#be9e8a"
                      strokeWidth="1.5"
                      opacity=".4"
                    />
                    <path
                      d="M201 516Q280 530 359 516"
                      fill="none"
                      stroke="#6d4c42"
                      strokeWidth="14"
                      strokeLinecap="round"
                      opacity=".14"
                    />
                    <path
                      d="M201 510Q280 523 359 510L357 522Q280 535 203 522Z"
                      fill="url(#wrap-ribbon-band)"
                      stroke="#965463"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M275 520Q258 548 238 576L254 571L263 580Q272 552 280 523Z"
                      fill="url(#wrap-ribbon-silk)"
                      stroke="#965463"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M285 520Q302 548 322 576L306 571L297 580Q288 552 280 523Z"
                      fill="url(#wrap-ribbon-silk)"
                      stroke="#965463"
                      strokeWidth="1.6"
                    />
                    <path
                      d="M274 512C232 486 214 522 268 522Z"
                      fill="url(#wrap-ribbon-silk)"
                      stroke="#965463"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M270 514C244 503 236 518 266 519"
                      fill="none"
                      stroke="#9e5968"
                      strokeWidth="1.4"
                      opacity=".55"
                    />
                    <path
                      d="M286 512C328 486 346 522 292 522Z"
                      fill="url(#wrap-ribbon-silk)"
                      stroke="#965463"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M290 514C316 503 324 518 294 519"
                      fill="none"
                      stroke="#9e5968"
                      strokeWidth="1.4"
                      opacity=".55"
                    />
                    <ellipse
                      cx="280"
                      cy="516"
                      rx="11"
                      ry="9"
                      fill="#cf838b"
                      stroke="#965463"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M275 513Q280 510 285 513"
                      fill="none"
                      stroke="#f7d3ce"
                      strokeWidth="2"
                      strokeLinecap="round"
                      opacity=".75"
                    />
                  </svg>
                </div>
              ) : (
                <Image
                  className="illustrated-bouquet"
                  src="/flowers/illustrated-bouquet.png"
                  width={2200}
                  height={2200}
                  alt=""
                  priority
                />
              )}
            </div>

            <button
              className="letter"
              type="button"
              onClick={() => setOpened((value) => !value)}
              aria-expanded={opened}
              aria-label={
                opened ? "Fold the birthday note" : "Open your birthday note"
              }
            >
              <span className="letter-front">
                <span className="letter-seal">♥</span>
                <span className="letter-hint">
                  a little note
                  <br />
                  for you
                </span>
                <span className="letter-prompt">
                  {opened ? "tap to fold" : "tap to open"}{" "}
                  <span aria-hidden="true">↗</span>
                </span>
              </span>
              <span className="letter-inside">
                <span className="inside-kicker">to my favorite person</span>
                <span className="inside-message">
                  There are a few little surprises waiting for you…
                </span>
                <span className="inside-next">
                  shall we? <span aria-hidden="true">♥</span>
                </span>
                <span className="inside-close">tap the letter to close</span>
              </span>
            </button>

            {!splashDone && (
              <div className="butterfly-splash" aria-hidden="true">
                {SPARKLE_GLINTS.map(([sx, sy, delay, scale], i) => (
                  <span
                    key={`glint-${i}`}
                    className="splash-glint"
                    style={
                      {
                        "--sx": `${sx}vw`,
                        "--sy": `${sy}vh`,
                        "--glint-scale": scale,
                        animationDelay: `${delay}s`,
                      } as React.CSSProperties
                    }
                  >
                    ✦
                  </span>
                ))}
                {BUTTERFLY_SPLASH.map(
                  (
                    [
                      src,
                      px,
                      py,
                      ex,
                      ey,
                      pScale,
                      eScale,
                      rot,
                      delay,
                      dur,
                      flutter,
                    ],
                    i,
                  ) => (
                    <span
                      key={`butterfly-${i}`}
                      className="butterfly-flight"
                      style={
                        {
                          "--px": `${px}vw`,
                          "--py": `${py}vh`,
                          "--ex": `${ex}vw`,
                          "--ey": `${ey}vh`,
                          "--peak-scale": pScale,
                          "--end-scale": eScale,
                          "--rot": `${rot}deg`,
                          animationDelay: `${delay}s`,
                          animationDuration: `${dur}s`,
                        } as React.CSSProperties
                      }
                    >
                      <span
                        className="butterfly-wing"
                        style={{ animationDuration: `${flutter}s` }}
                      >
                        <img className="butterfly-img" src={src} alt="" />
                      </span>
                    </span>
                  ),
                )}
              </div>
            )}
          </section>

          <div className="letter-fullscreen" aria-hidden={!opened}>
            <button
              className="fullscreen-close"
              type="button"
              onClick={() => setOpened(false)}
              aria-label="Close letter"
            >
              ×
            </button>
            <div className="fullscreen-envelope">
              <div className="envelope-back">
                <span className="envelope-heart">♥</span>
              </div>
              <div className="full-letter-paper">
                <p className="full-letter-kicker">
                  a birthday note, just for you
                </p>
                <h2>My favorite person,</h2>
                <p>
                  Today is all about celebrating you. I made a few little
                  surprises to remind you how loved you are.
                </p>
                <p className="full-letter-signoff">
                  With all my love <span>♥</span>
                </p>
                <button
                  type="button"
                  className="continue-note"
                  onClick={goToMemories}
                >
                  keep going <span>→</span>
                </button>
              </div>
              <div className="envelope-flap" />
            </div>
          </div>

          <div className="floating-petals" aria-hidden="true">
            <i className="petal-large">✿</i>
            <i className="petal-small">❀</i>
            <i className="petal-medium">✧</i>
            <i className="petal-medium">✿</i>
            <i className="petal-large">❀</i>
            <i className="petal-small">✧</i>
            <i className="petal-medium">✿</i>
            <i className="petal-small">♡</i>
            <i className="petal-large">✧</i>
            <i className="petal-medium">❀</i>
            <i className="petal-small">✿</i>
            <i className="petal-large">♡</i>
          </div>
          <p className="opening-footer">
            made with all my love <span>♡</span> for My lil Bachuu
          </p>
        </section>
      ) : scene === "memories" ? (
        <section
          id="memories"
          className="memories-screen"
          aria-labelledby="memories-heading"
        >
          <button
            type="button"
            className="back-to-bouquet"
            onClick={() => {
              setFocusedMemoryIndex(null);
              setScene("opening");
            }}
            aria-label="Back to bouquet"
          >
            ← Bouquet
          </button>

          <header className="memories-header">
            <p className="memories-kicker">little notes &amp; keepsakes</p>
            <h2 id="memories-heading">Moments I keep close</h2>
            <p className="memories-subtitle">
              Tap any note to read it up close
            </p>
          </header>

          <div className="memories-board">
            {MEMORIES.map((memory, index) => (
              <button
                key={memory.id}
                type="button"
                className={`memory-sticky memory-sticky--${index % 2 === 0 ? "left" : "right"}`}
                style={
                  {
                    "--card-tilt": `${memory.tilt ?? 0}deg`,
                  } as React.CSSProperties
                }
                onClick={() => setFocusedMemoryIndex(index)}
                aria-label={`Open memory: ${memory.title}`}
              >
                <span className="memory-tape" aria-hidden="true" />
                <div className="memory-sticky-frame">
                  <Image
                    src={memory.image}
                    alt={memory.alt}
                    width={600}
                    height={450}
                    className="memory-photo"
                  />
                </div>
                <div className="memory-sticky-body">
                  <p className="memory-eyebrow">{memory.eyebrow}</p>
                  <h3 className="memory-sticky-title">{memory.title}</h3>
                </div>
              </button>
            ))}
          </div>

          <div className="memories-actions">
            <button
              type="button"
              className="memories-next-btn"
              onClick={goToSurprise}
            >
              Next surprise <span aria-hidden="true">→</span>
            </button>
          </div>

          {focusedMemory && (
            <div
              className="memory-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="focused-memory-title"
              onClick={() => setFocusedMemoryIndex(null)}
            >
              <div
                className="memory-modal-shell"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  className="memory-modal-close"
                  onClick={() => setFocusedMemoryIndex(null)}
                  aria-label="Close memory note"
                >
                  ×
                </button>

                <div className="memory-modal-row">
                  <button
                    type="button"
                    className="memory-nav-btn"
                    onClick={prevFocusedMemory}
                    aria-label="Previous memory"
                  >
                    ←
                  </button>

                  <article
                    key={focusedMemory.id}
                    className="memory-card memory-card--modal"
                  >
                    <span className="memory-tape" aria-hidden="true" />
                    <div className="memory-photo-frame">
                      <Image
                        src={focusedMemory.image}
                        alt={focusedMemory.alt}
                        width={900}
                        height={720}
                        className="memory-photo"
                        priority
                      />
                    </div>
                    <div className="memory-body">
                      <p className="memory-eyebrow">{focusedMemory.eyebrow}</p>
                      <h3 id="focused-memory-title" className="memory-title">
                        {focusedMemory.title}
                      </h3>
                      <p className="memory-text">{focusedMemory.text}</p>
                    </div>
                  </article>

                  <button
                    type="button"
                    className="memory-nav-btn"
                    onClick={nextFocusedMemory}
                    aria-label="Next memory"
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section
          id="surprise"
          className="surprise-screen w-full"
          aria-label="3D birthday surprise"
        >
          <button
            type="button"
            className="back-to-bouquet"
            onClick={() => setScene("memories")}
            aria-label="Back to memories"
          >
            ← Memories
          </button>
          <BirthdayScene />
        </section>
      )}
    </main>
  );
}
