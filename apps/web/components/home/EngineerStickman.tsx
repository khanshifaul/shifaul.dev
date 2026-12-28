"use client";

import { MotionConfig, motion, type Transition } from "motion/react";
import { useEffect, useState } from "react";

type BeatId = "think" | "plan" | "build" | "break" | "fix";

const BEATS: { id: BeatId; duration: number }[] = [
  { id: "think", duration: 3600 },
  { id: "plan", duration: 2600 },
  { id: "build", duration: 2800 },
  { id: "break", duration: 2400 },
  { id: "fix", duration: 2800 },
];

function Arm({
  shoulderY,
  shoulder,
  elbow,
  shoulderTransition,
  holdTape = false,
}: {
  shoulderY: number;
  shoulder: number | number[];
  elbow: number;
  shoulderTransition?: Transition;
  holdTape?: boolean;
}) {
  return (
    <g transform={`translate(84 ${shoulderY})`}>
      <motion.g animate={{ rotate: shoulder }} transition={shoulderTransition}>
        <line x1="0" y1="0" x2="34" y2="0" />
        <g transform="translate(34 0)">
          <motion.g animate={{ rotate: elbow }}>
            <line x1="0" y1="0" x2="34" y2="0" />
            {holdTape ? (
              <g
                className="text-amber-500 dark:text-amber-400"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="34" cy="0" r="6" />
                <circle cx="34" cy="0" r="2" fill="currentColor" stroke="none" />
              </g>
            ) : (
              <circle cx="34" cy="0" r="2.6" fill="currentColor" stroke="none" />
            )}
          </motion.g>
        </g>
      </motion.g>
    </g>
  );
}

function Leg({
  hipY,
  thigh,
  shin,
  thighTransition,
}: {
  hipY: number;
  thigh: number | number[];
  shin: number;
  thighTransition?: Transition;
}) {
  return (
    <g transform={`translate(84 ${hipY})`}>
      <motion.g animate={{ rotate: thigh }} transition={thighTransition}>
        <line x1="0" y1="0" x2="32" y2="0" />
        <g transform="translate(32 0)">
          <motion.g animate={{ rotate: shin }}>
            <line x1="0" y1="0" x2="32" y2="0" />
            <line x1="32" y1="0" x2="32" y2="-8" strokeWidth="2.5" />
          </motion.g>
        </g>
      </motion.g>
    </g>
  );
}

export default function EngineerStickman() {
  const [isDesktop, setIsDesktop] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [thinkSeated, setThinkSeated] = useState(false);
  const [footerHeight, setFooterHeight] = useState(0);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setIsDesktop(desktop.matches);
      setReduceMotion(reduced.matches);
    };
    sync();
    desktop.addEventListener("change", sync);
    reduced.addEventListener("change", sync);

    const onVisibility = () => setHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);

    const footer = document.querySelector("footer");
    const syncFooter = () => setFooterHeight(footer?.getBoundingClientRect().height ?? 0);
    syncFooter();
    const footerObserver = footer ? new ResizeObserver(syncFooter) : null;
    if (footerObserver && footer) footerObserver.observe(footer);
    window.addEventListener("resize", syncFooter);

    return () => {
      desktop.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", onVisibility);
      footerObserver?.disconnect();
      window.removeEventListener("resize", syncFooter);
    };
  }, []);

  useEffect(() => {
    if (!isDesktop || reduceMotion || hidden) return;
    const timer = window.setTimeout(() => {
      setBeatIndex((i) => (i + 1) % BEATS.length);
    }, BEATS[beatIndex].duration);
    return () => window.clearTimeout(timer);
  }, [isDesktop, reduceMotion, hidden, beatIndex]);

  useEffect(() => {
    if (!isDesktop || reduceMotion || hidden || BEATS[beatIndex].id !== "think") {
      setThinkSeated(false);
      return;
    }
    setThinkSeated(false);
    const sitTimer = window.setTimeout(() => setThinkSeated(true), 2100);
    return () => window.clearTimeout(sitTimer);
  }, [isDesktop, reduceMotion, hidden, beatIndex]);

  if (!isDesktop) return null;

  const beat = reduceMotion ? BEATS[0] : BEATS[beatIndex];
  const staticScene = reduceMotion;
  const sitting = staticScene ? true : beat.id !== "think" || thinkSeated;
  const walking = beat.id === "think" && !sitting;

  const headCy = sitting ? 100 : 68;
  const hipY = headCy + 64;
  const shoulderY = headCy + 32;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed left-6 -z-10 hidden w-[250px] select-none font-mono opacity-50 lg:block 2xl:left-14"
      style={{ bottom: footerHeight || 44 }}
    >
      <MotionConfig reducedMotion="user">
        <svg
          viewBox="0 0 260 202"
          className="h-auto w-full overflow-hidden text-zinc-700 dark:text-zinc-300"
          fill="none"
        >
          {/* Ground */}
          <line
            x1="22"
            y1="198"
            x2="252"
            y2="198"
            stroke="currentColor"
            strokeOpacity="0.22"
            strokeWidth="1.5"
            strokeDasharray="3 6"
            strokeLinecap="round"
          />

          {/* Chair — 3/4 view from the right */}
          <g
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Backrest panel */}
            <path d="M60 112 L52 106 L56 160 L64 166 Z" />
            <path d="M57 126 L53 122" strokeOpacity="0.45" strokeWidth="1.5" />
            {/* Seat with perspective */}
            <path d="M64 166 H112 L104 160 H56 Z" />
            <path d="M64 170 H112" strokeOpacity="0.5" strokeWidth="1.5" />
            {/* Legs */}
            <line x1="68" y1="170" x2="68" y2="198" />
            <line x1="108" y1="170" x2="110" y2="198" />
            <line x1="100" y1="162" x2="100" y2="190" strokeOpacity="0.45" />
            <line x1="60" y1="162" x2="58" y2="190" strokeOpacity="0.45" />
          </g>

          {/* Table — 3/4 view */}
          <g
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M132 164 H240 L232 158 H124 Z" />
            <line x1="138" y1="164" x2="136" y2="198" />
            <line x1="234" y1="164" x2="236" y2="198" />
            <line x1="226" y1="158" x2="224" y2="190" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="130" y1="158" x2="128" y2="190" strokeOpacity="0.45" strokeWidth="1.5" />
          </g>

          {/* Laptop on the table — 3/4 view */}
          <g
            className="text-green-600 dark:text-green-500"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M144 162 H182 L174 158 H136 Z" />
            <path d="M138 158 L130 132 L164 130 L172 158 Z" />
          </g>

          {/* Coffee cup on the table — 3/4 view */}
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="214" cy="145" rx="7" ry="2.5" />
            <path d="M207 145 V154 Q207 158 214 158 Q221 158 221 154 V145" />
            <path d="M221 148 Q228 148 228 152 Q228 156 221 156" />
            <motion.path
              d="M211 139 q-2.5 -4 0 -7 q2.5 -4 0 -7 M217 139 q-2.5 -4 0 -7 q2.5 -4 0 -7"
              animate={staticScene ? undefined : { opacity: [0.25, 0.75, 0.25], y: [0, -2, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            />
          </g>

          <motion.g
            key={`${beat.id}-${sitting ? "sit" : "move"}`}
            initial={staticScene ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {/* Stickman */}
            <motion.g
              initial={staticScene ? false : walking ? { x: -64 } : false}
              animate={staticScene ? undefined : { x: 0, y: [0, -2, 0] }}
              transition={
                staticScene
                  ? undefined
                  : walking
                    ? {
                        x: { duration: 2.1, ease: "linear" },
                        y: { duration: 0.6, repeat: Infinity, ease: "easeInOut" },
                      }
                    : { y: { duration: 2.4, repeat: Infinity, ease: "easeInOut" } }
              }
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="84" cy={headCy} r="14" />

              {beat.id === "break" ? (
                <>
                  <circle cx="79" cy={headCy - 2} r="1.2" fill="currentColor" stroke="none" />
                  <circle cx="89" cy={headCy - 2} r="1.2" fill="currentColor" stroke="none" />
                  <circle cx="84" cy={headCy + 6} r="2.4" strokeWidth="2" />
                </>
              ) : beat.id === "build" || beat.id === "fix" ? (
                <>
                  <circle cx="79" cy={headCy - 2} r="1.2" fill="currentColor" stroke="none" />
                  <circle cx="89" cy={headCy - 2} r="1.2" fill="currentColor" stroke="none" />
                  <path d={`M80 ${headCy + 6} q4 4 8 0`} strokeWidth="1.8" />
                </>
              ) : (
                <>
                  <circle cx="79" cy={headCy - 2} r="1.2" fill="currentColor" stroke="none" />
                  <circle cx="89" cy={headCy - 2} r="1.2" fill="currentColor" stroke="none" />
                  <path d={`M81 ${headCy + 6} h6`} strokeWidth="1.8" />
                </>
              )}

              <line x1="84" y1={headCy + 14} x2="84" y2={hipY} />

              {/* Legs — fixed 32+32px segments with fixed feet, pivoted at hip and knee */}
              {sitting ? (
                <>
                  <Leg hipY={hipY} thigh={-3} shin={90} />
                  <Leg hipY={hipY} thigh={3} shin={90} />
                </>
              ) : (
                <>
                  <Leg
                    hipY={hipY}
                    thigh={
                      staticScene
                        ? 92
                        : walking
                          ? [112, 68, 112, 68, 112, 68, 96]
                          : [96, 93, 96]
                    }
                    shin={0}
                    thighTransition={
                      staticScene
                        ? undefined
                        : walking
                          ? { duration: 2.1, ease: "linear" }
                          : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                    }
                  />
                  <Leg
                    hipY={hipY}
                    thigh={
                      staticScene
                        ? 88
                        : walking
                          ? [68, 112, 68, 112, 68, 112, 84]
                          : [84, 87, 84]
                    }
                    shin={0}
                    thighTransition={
                      staticScene
                        ? undefined
                        : walking
                          ? { duration: 2.1, ease: "linear" }
                          : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                    }
                  />
                </>
              )}

              {/* Arms — fixed 34+34px segments with attached hands, pivoted at the shoulder */}
              {walking ? (
                <>
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[120, 65, 120, 65, 120, 65, 100]}
                    elbow={-12}
                    shoulderTransition={{ duration: 2.1, ease: "linear" }}
                  />
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[65, 120, 65, 120, 65, 120, 80]}
                    elbow={12}
                    shoulderTransition={{ duration: 2.1, ease: "linear" }}
                  />
                </>
              ) : beat.id === "think" ? (
                <>
                  <Arm shoulderY={shoulderY} shoulder={-13} elbow={98} />
                  <Arm shoulderY={shoulderY} shoulder={-5} elbow={80} />
                </>
              ) : beat.id === "plan" ? (
                <>
                  <Arm shoulderY={shoulderY} shoulder={-13} elbow={98} />
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[-40, -35, -40]}
                    elbow={36}
                    shoulderTransition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  />
                </>
              ) : beat.id === "build" ? (
                <>
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[0, 4, 0]}
                    elbow={45}
                    shoulderTransition={{
                      duration: 0.34,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[-12, -8, -12]}
                    elbow={64}
                    shoulderTransition={{
                      duration: 0.34,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: 0.17,
                    }}
                  />
                </>
              ) : beat.id === "break" ? (
                <>
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[-110, -102, -110]}
                    elbow={15}
                    shoulderTransition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[-70, -78, -70]}
                    elbow={-15}
                    shoulderTransition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}
                  />
                </>
              ) : (
                <>
                  <Arm shoulderY={shoulderY} shoulder={-13} elbow={98} holdTape />
                  <Arm
                    shoulderY={shoulderY}
                    shoulder={[-25, -20, -25]}
                    elbow={67}
                    shoulderTransition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                </>
              )}
            </motion.g>

            {/* Think: walking in, then thinking at the desk */}
            {beat.id === "think" && (
              <motion.g
                initial={staticScene ? false : walking ? { x: -64 } : false}
                animate={staticScene ? undefined : { x: 0 }}
                transition={staticScene ? undefined : { duration: 2.1, ease: "linear" }}
              >
                <motion.circle
                  cx="110"
                  cy="56"
                  r="2.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  animate={staticScene ? undefined : { opacity: [0.25, 0.9, 0.25] }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: 0.1 }}
                />
                <motion.circle
                  cx="122"
                  cy="48"
                  r="3.2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  animate={staticScene ? undefined : { opacity: [0.25, 0.9, 0.25] }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: 0.25 }}
                />
                <motion.circle
                  cx="136"
                  cy="40"
                  r="4"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  animate={staticScene ? undefined : { opacity: [0.25, 0.9, 0.25] }}
                  transition={{ duration: 1.8, repeat: Infinity, delay: 0.4 }}
                />
                <g
                  className="text-green-600 dark:text-green-500"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <circle cx="164" cy="46" r="15" />
                  <path d="M158 61 h12 M159 66 h10" />
                  <path
                    d="M164 22 v5 M186 30 l-4 4 M142 30 l4 4 M192 48 h-5 M136 48 h5"
                    strokeOpacity="0.7"
                  />
                  <motion.path
                    d="M158 46 q3 -5 6 0 q3 5 6 0"
                    animate={staticScene ? undefined : { opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.4, repeat: Infinity }}
                  />
                </g>
              </motion.g>
            )}

            {/* Plan: skewed blueprint above the desk */}
            {beat.id === "plan" && (
              <g
                className="text-green-600 dark:text-green-500"
                stroke="currentColor"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M132 74 H230 L238 116 H140 Z" />
                <line x1="137" y1="82" x2="234" y2="82" strokeOpacity="0.35" />
                <path d="M144 89 H166 L167 102 H145 Z" />
                <path d="M173 89 H195 L196 102 H174 Z" />
                <path d="M202 89 H224 L225 102 H203 Z" />
                <motion.path
                  d="M222 104 C230 112 182 111 158 107"
                  initial={staticScene ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1, ease: "easeInOut" }}
                />
                <path d="M166 101 l-8 6 l9 4" strokeWidth="1.8" />
              </g>
            )}

            {/* Build: lines appear on the laptop screen */}
            {beat.id === "build" && (
              <g
                className="text-green-600 dark:text-green-500"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <motion.path
                  d="M137 139 H163"
                  initial={staticScene ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.15 }}
                />
                <motion.path
                  d="M137 145 H157"
                  initial={staticScene ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.45 }}
                />
                <motion.path
                  d="M137 151 H162"
                  initial={staticScene ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.75 }}
                />
              </g>
            )}

            {/* Break: red X on the laptop, panic, sweat */}
            {beat.id === "break" && (
              <>
                <motion.g
                  className="text-red-500 dark:text-red-400"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  animate={staticScene ? undefined : { opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.1, repeat: Infinity }}
                >
                  <path d="M141 136 L161 152 M161 136 L141 152" />
                  <path d="M174 102 l4 8 8 1 -6 6 2 9 -8 -5 -8 5 2 -9 -6 -6 8 -1 z" strokeWidth="1.8" />
                </motion.g>
                <motion.path
                  d="M102 84 q4 6 0 10 q-4 -4 0 -10"
                  className="text-sky-500 dark:text-sky-400"
                  fill="currentColor"
                  stroke="none"
                  animate={staticScene ? undefined : { y: [0, 3, 0], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              </>
            )}

            {/* Fix: tape on the laptop + green check */}
            {beat.id === "fix" && (
              <>
                <motion.path
                  d="M140 134 l23 19 M163 134 l-23 19"
                  className="text-amber-500 dark:text-amber-400"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={staticScene ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.35, delay: 0.2 }}
                />
                <motion.path
                  d="M170 122 l5 5 l10 -12"
                  className="text-green-600 dark:text-green-500"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={staticScene ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, delay: 0.55 }}
                />
              </>
            )}
          </motion.g>
        </svg>
      </MotionConfig>
    </div>
  );
}
