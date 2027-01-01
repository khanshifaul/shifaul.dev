"use client";
import { siteConfig } from "@/config/site.config";
import { motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { FaTerminal } from "react-icons/fa6";
import { getPublicBlogPosts, type BlogPost } from "@/lib/actions/blogApi";

const Typewriter = ({ text, delay = 0 }: { text: string; delay?: number }) => {
  const [currentText, setCurrentText] = useState("");
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setCurrentText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, 50 + Math.random() * 50);
      return () => clearTimeout(timeout);
    }
  }, [index, text]);

  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay }}
      className="text-zinc-950 dark:text-white"
    >
      {currentText}
      {index < text.length && <span className="animate-pulse">|</span>}
    </motion.span>
  );
};

const SectionPrompt = ({ command, path }: { command: string; path: string }) => (
  <div className="flex items-start gap-3 md:gap-4 mb-8 md:mb-10">
    <span className="text-green-500 font-bold mt-1 text-sm md:text-base">$</span>
    <h2 className="text-lg sm:text-2xl md:text-3xl font-black text-zinc-950 dark:text-white tracking-tight break-words">
      <span className="text-green-500/80 mr-2">{command}</span>
      <span>{path}</span>
    </h2>
  </div>
);

const audienceCards = [
  {
    id: "founders",
    title: "Founders & Product Owners",
    need: "You have a product idea or an MVP that needs to become real.",
    outcome:
      "I build the whole product from first screen to launch — fast, secure, and ready for real users, with one accountable engineer owning the outcome.",
    cta: "discuss_your_project.sh",
    href: siteConfig.links.contact,
  },
  {
    id: "teams",
    title: "Teams & Hiring Managers",
    need: "You need an engineer who can pick up real work and ship.",
    outcome:
      "I ship features, fix what’s slow or brittle, and harden what’s already live — clean, secure, and built to stay fast as you grow.",
    cta: "see_my_work.sh",
    href: "/portfolio",
  },
  {
    id: "agencies",
    title: "Agencies & Studios",
    need: "You need reliable overflow capacity for client delivery.",
    outcome:
      "I plug into your workflow to deliver fast, secure builds, integrations, and fixes on deadline — without adding management overhead.",
    cta: "talk_scope.sh",
    href: siteConfig.links.contact,
  },
];

const services = [
  {
    name: "mvp-saas-build",
    title: "MVP & SaaS Product Build",
    description: "From idea to a working product in production.",
    points: [
      "Product scoping and first-release plan",
      "End-to-end build from first screen to launch",
      "Secure accounts, data, and payment-ready foundations",
      "Performance and security checks before launch",
    ],
    outcome: "Launch something fast, secure, and ready for real users.",
  },
  {
    name: "web-apps-dashboards",
    title: "Web Apps & Dashboards",
    description: "Fast, reliable interfaces for real workflows.",
    points: [
      "Responsive web apps and dashboards that load quickly",
      "Admin panels, dashboards, and internal tools",
      "Connect the tools and data your team already uses",
      "Accessible, search-friendly pages",
    ],
    outcome: "A product interface your users trust — and your team can grow.",
  },
  {
    name: "data-integrations",
    title: "Platform, Data & Integrations",
    description: "The logic and data behind your product, built to hold up.",
    points: [
      "Reliable business logic and service foundations",
      "Clean data models built to scale",
      "Connect payments, messaging, and third-party tools",
      "Background processing and automation that keeps things moving",
    ],
    outcome: "A secure foundation that’s stable and easy to extend.",
  },
  {
    name: "fixes-performance-shipping",
    title: "Fixes, Performance & Shipping",
    description: "Unblock a product that’s stuck, slow, or unfinished.",
    points: [
      "Bug investigation and root-cause fixes",
      "Performance and loading-speed improvements",
      "Security and reliability clean-up",
      "Feature completion and release support",
    ],
    outcome: "Faster pages, tighter security, fewer regressions, shipped work.",
  },
];

const processSteps = [
  {
    step: "01",
    command: "spec --tests",
    title: "Spec & Tests",
    detail: "Define expected behavior, edge cases, and acceptance tests before code.",
  },
  {
    step: "02",
    command: "tdd --ai",
    title: "Red » Green with AI",
    detail: "Build in small slices. AI accelerates; tests prove correctness before anything reaches users.",
  },
  {
    step: "03",
    command: "harden --secure",
    title: "Harden & Secure",
    detail: "Security, privacy, data integrity, and performance are checked before release.",
  },
  {
    step: "04",
    command: "ship --future-safe",
    title: "Future-Safe Delivery",
    detail: "Clean handover, documentation, and monitoring keep the product safe to change.",
  },
];

const boardLines = [
  "Web, mobile, desktop, AI. The whole thing.",
  "From first screen to production.",
  "Yes, the scary parts too.",
];

export default function Home() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [showBoard, setShowBoard] = useState(false);
  const [boardLine, setBoardLine] = useState(0);
  const boardOpen = useRef(false);
  const [showPhoto, setShowPhoto] = useState(false);
  const photoOpen = useRef(false);

  const revealBoard = () => {
    if (boardOpen.current) return;
    boardOpen.current = true;
    setShowBoard(true);
  };

  const hideBoard = () => {
    if (!boardOpen.current) return;
    boardOpen.current = false;
    setShowBoard(false);
    setBoardLine((i) => (i + 1) % boardLines.length);
  };

  const revealPhoto = () => {
    if (photoOpen.current) return;
    photoOpen.current = true;
    setShowPhoto(true);
  };

  const hidePhoto = () => {
    if (!photoOpen.current) return;
    photoOpen.current = false;
    setShowPhoto(false);
  };

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const postsRes = await getPublicBlogPosts({ page: 1, limit: 3 });
        if (!active) return;
        if (postsRes.data?.success && postsRes.data.data) {
          setPosts(postsRes.data.data.slice(0, 3));
        }
      } catch {
        // Homepage stays functional without dynamic sections.
      }
    };

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="w-full font-mono text-zinc-600 dark:text-zinc-400">
      {/* HERO */}
      <div className="relative min-h-[calc(100vh-theme(spacing.header-height))] w-full flex items-center justify-center overflow-x-clip snap-start">
        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="container relative z-10 mx-auto px-4 py-12"
        >
          <div className="max-w-4xl mx-auto space-y-8">
            {/* Terminal Header */}
            <div className="flex flex-wrap items-center gap-2 text-zinc-500 dark:text-zinc-600 text-[10px] md:text-xs font-bold tracking-widest">
              <div className="flex gap-1.5 mr-2">
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-800"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-800"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-zinc-300 dark:bg-zinc-800"></span>
              </div>
              <span>guest@shifaul.dev: ~</span>
            </div>

            <div className="space-y-6">
              <div className="flex gap-4">
                <span className="text-green-500 font-bold">$</span>
                <p aria-hidden="true" className="text-3xl md:text-5xl lg:text-6xl font-black text-zinc-950 dark:text-white tracking-tight">
                  <Typewriter text="whoami" />
                </p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 }}
                className="pl-8 space-y-4"
              >
                <h1 className="text-2xl md:text-4xl font-bold leading-tight">
                  <span className="text-zinc-500">{"> "}</span>
                  <span className="relative inline-block">
                    <button
                      type="button"
                      aria-label="Show photo of Shifaul"
                      aria-describedby="hero-photo"
                      className="cursor-help appearance-none border-0 bg-transparent p-0 text-left align-baseline text-inherit [font:inherit] [letter-spacing:inherit] [line-height:inherit] text-zinc-950 underline decoration-dashed decoration-green-500/30 underline-offset-4 outline-none focus-visible:ring-1 focus-visible:ring-green-500/60 dark:text-white"
                      onMouseEnter={revealPhoto}
                      onMouseLeave={hidePhoto}
                      onFocus={revealPhoto}
                      onBlur={hidePhoto}
                      onClick={() => (photoOpen.current ? hidePhoto() : revealPhoto())}
                    >
                      Shifaul Islam
                    </button>
                    <span
                      id="hero-photo"
                      aria-hidden={!showPhoto}
                      className={`absolute left-0 top-full z-20 mt-3 block w-44 overflow-hidden border border-green-500/30 bg-zinc-950/95 p-2 shadow-[0_0_30px_rgba(34,197,94,0.08)] backdrop-blur-sm transition-all duration-200 dark:bg-black/95 sm:w-52 ${showPhoto ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"}`}
                    >
                      <span className="relative block overflow-hidden">
                        <Image
                          src="/images/shifaul-1.png"
                          alt="Shifaul Islam"
                          width={363}
                          height={363}
                          className="block h-auto w-full grayscale contrast-110"
                          priority
                        />
                        <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-8 grid-rows-8">
                          {Array.from({ length: 64 }).map((_, i) => {
                            const col = i % 8;
                            const row = Math.floor(i / 8);
                            const delay = 250 + (col + row) * 45;
                            return (
                              <span
                                key={i}
                                className="block"
                                style={{
                                  backgroundImage: "url(/images/shifaul-0.png)",
                                  backgroundSize: "800% 800%",
                                  backgroundPosition: `${(col / 7) * 100}% ${(row / 7) * 100}%`,
                                  filter: "grayscale(1) contrast(1.1)",
                                  opacity: showPhoto ? 0 : 1,
                                  transform: showPhoto ? "scale(0.45)" : "scale(1)",
                                  transition: showPhoto
                                    ? "opacity 600ms ease, transform 600ms ease"
                                    : "none",
                                  transitionDelay: showPhoto ? `${delay}ms` : "0ms",
                                }}
                              />
                            );
                          })}
                        </span>
                      </span>
                      <span className="mt-2 block text-[10px] font-bold tracking-[0.2em] text-green-500/80">
                        $ whoami --photo
                      </span>
                    </span>
                  </span>
                  <span className="text-green-500 animate-pulse">_</span>
                </h1>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.5 }}
                className="bg-zinc-100/40 dark:bg-zinc-900/40 backdrop-blur-sm p-6 border-l-2 border-green-600 dark:border-green-500/50 text-sm leading-relaxed max-w-2xl">
                <span className="text-green-600 dark:text-green-500 font-bold">$</span> cat intro.txt
                <br />
                <motion.span initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2 }} className="text-zinc-600 dark:text-zinc-500 mt-3 block">
                  Full-stack developer building fast, secure{" "}
                  <s className="decoration-zinc-400/80 dark:decoration-zinc-600 decoration-2">websites</s>{" "}
                  <span className="relative inline-block">
                    <button
                      type="button"
                      aria-describedby="ship-note"
                      className="cursor-help appearance-none border-0 bg-transparent p-0 text-left align-baseline [font:inherit] [letter-spacing:inherit] [line-height:inherit] text-zinc-800 underline decoration-dashed decoration-green-500/40 underline-offset-[4px] outline-none focus-visible:ring-1 focus-visible:ring-green-500/60 dark:text-zinc-300"
                      onMouseEnter={revealBoard}
                      onMouseLeave={hideBoard}
                      onFocus={revealBoard}
                      onBlur={hideBoard}
                      onClick={() => (boardOpen.current ? hideBoard() : revealBoard())}
                    >
                      digital products
                    </button>
                    <output
                      id="ship-note"
                      aria-hidden={!showBoard}
                      className={`absolute left-0 top-full z-20 mt-3 block w-[min(18rem,calc(100vw-3rem))] border border-green-500/30 bg-zinc-950/95 p-4 text-left text-sm font-normal leading-relaxed tracking-normal shadow-[0_0_30px_rgba(34,197,94,0.08)] backdrop-blur-sm transition-all duration-150 dark:bg-black/95 ${showBoard ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-1 opacity-0"}`}
                    >
                      <span className="mb-2 block text-[10px] font-bold tracking-[0.2em] text-green-500/80">
                        $ scope --all
                      </span>
                      <span className="block text-zinc-300">{boardLines[boardLine]}</span>
                    </output>
                  </span>{" "}
                  end-to-end — web, mobile, desktop &amp; AI. For founders shipping MVPs and teams that need a reliable engineer.
                </motion.span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="flex flex-col sm:flex-row gap-8 pt-8 pl-8"
              >
                <Link
                  href={siteConfig.links.about}
                  className="group flex flex-col gap-1"
                >
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-700 font-bold tracking-widest uppercase">EXECUTE</span>
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-500 group-hover:text-green-500 dark:group-hover:text-green-400 transition-colors group-hover:animate-flicker">
                    <FaTerminal className="text-[10px]" />
                    <span className="text-lg font-bold underline decoration-green-500/30 underline-offset-4 decoration-dashed group-hover:decoration-solid transition-all">know_about_me.sh</span>
                  </div>
                </Link>

                <Link
                  href={siteConfig.links.contact}
                  className="group flex flex-col gap-1"
                >
                  <span className="text-[10px] text-zinc-500 dark:text-zinc-700 font-bold tracking-widest uppercase">CONNECT</span>
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-500 group-hover:text-green-500 dark:group-hover:text-green-400 transition-colors group-hover:animate-flicker">
                    <FaTerminal className="text-[10px]" /><span className="text-lg font-bold underline decoration-green-500/30 underline-offset-4 decoration-dashed group-hover:decoration-solid transition-all">init_contact.py</span>
                  </div>
                </Link>
              </motion.div>
            </div>

            {/* Bottom cursor - Fixed TS Error */}
            <motion.div
              animate={{ opacity: [1, 1, 0, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
              className="w-3 h-6 bg-green-500 mt-12 ml-8 shadow-[0_0_10px_rgba(34,197,94,0.5)]"
            />
          </div>
        </motion.section>
      </div>

      {/* WHO I HELP */}
      <section className="relative snap-start border-t border-zinc-200 dark:border-zinc-900/80">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            <SectionPrompt command="cat" path="./who-i-help.txt" />
            <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-500 max-w-2xl mb-10 pl-7 md:pl-8">
              <span className="text-green-600 dark:text-green-500 font-bold mr-2">&gt;</span>
              I build fast, secure web products end-to-end — from the first screen to a reliable launch.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {audienceCards.map((card, i) => (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.08 }}
                  className="group border border-zinc-200 dark:border-zinc-800 bg-zinc-100/40 dark:bg-black/40 backdrop-blur-sm p-6 rounded-sm hover:border-green-500/40 transition-colors flex flex-col"
                >
                  <div className="text-[10px] font-bold tracking-[0.2em] text-green-600/80 dark:text-green-500/70 mb-4">
                    [{String(i + 1).padStart(2, "0")}]
                  </div>
                  <h3 className="text-xl font-black text-zinc-950 dark:text-white mb-3 tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 mb-3 leading-relaxed">
                    {card.need}
                  </p>
                  <p className="text-sm text-zinc-600 dark:text-zinc-500 leading-relaxed mb-6 flex-1">
                    {card.outcome}
                  </p>
                  <Link
                    href={card.href}
                    className="inline-flex items-center gap-2 text-green-600 dark:text-green-500 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm font-bold"
                  >
                    <FaTerminal className="text-[10px]" />
                    <span className="underline decoration-green-500/30 underline-offset-4 decoration-dashed group-hover:decoration-solid">
                      {card.cta}
                    </span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES / WHAT I BUILD */}
      <section className="relative snap-start border-t border-zinc-200 dark:border-zinc-900/80">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            <SectionPrompt command="cat" path="./services.txt" />
            <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-500 max-w-2xl mb-10 pl-7 md:pl-8">
              <span className="text-green-600 dark:text-green-500 font-bold mr-2">&gt;</span>
              Practical services for launching faster, improving performance, and keeping products secure.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {services.map((service, i) => (
                <motion.div
                  key={service.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.06 }}
                  className="group border border-zinc-200 dark:border-zinc-800 bg-zinc-100/40 dark:bg-black/40 backdrop-blur-sm rounded-sm overflow-hidden hover:border-green-500/40 transition-colors"
                >
                  <div className="border-b border-zinc-200 dark:border-zinc-800 px-6 py-4 flex items-center justify-between gap-4 bg-zinc-50/60 dark:bg-zinc-950/40">
                    <div className="flex items-center gap-2 text-[10px] font-bold tracking-[0.2em] text-zinc-500 dark:text-zinc-600">
                      <span className="text-green-600 dark:text-green-500">[{String(i + 1).padStart(2, "0")}]</span>
                      <span>/{service.name}</span>
                    </div>
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-700 font-bold tracking-widest uppercase">
                      service
                    </span>
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-black text-zinc-950 dark:text-white mb-2 tracking-tight">
                      {service.title}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                      {service.description}
                    </p>

                    <div className="space-y-2 mb-6">
                      {service.points.map((point) => (
                        <div key={point} className="flex items-start gap-3 text-sm text-zinc-700 dark:text-zinc-300">
                          <span className="text-green-600 dark:text-green-500 font-bold mt-0.5">+</span>
                          <span className="leading-relaxed">{point}</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-l-2 border-green-600/40 dark:border-green-500/30 pl-4">
                      <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed">
                        <span className="text-green-600 dark:text-green-500 font-bold mr-2">»</span>
                        {service.outcome}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 pl-7 md:pl-8">
              <Link
                href={siteConfig.links.contact}
                className="inline-flex items-center gap-2 text-green-600 dark:text-green-500 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm font-bold"
              >
                <FaTerminal className="text-[10px]" />
                <span className="underline decoration-green-500/30 underline-offset-4 decoration-dashed hover:decoration-solid">
                  discuss_your_project.sh
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* HOW I WORK */}
      <section className="relative snap-start border-t border-zinc-200 dark:border-zinc-900/80">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            <SectionPrompt command="cat" path="./process.log" />
            <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-500 max-w-2xl mb-10 pl-7 md:pl-8">
              <span className="text-green-600 dark:text-green-500 font-bold mr-2">&gt;</span>
              Test-driven, AI-accelerated, and built to stay fast and secure.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {processSteps.map((item, i) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ delay: i * 0.08 }}
                  className="border border-zinc-200 dark:border-zinc-800 bg-zinc-100/40 dark:bg-black/40 backdrop-blur-sm p-6 rounded-sm"
                >
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="text-[10px] font-bold tracking-[0.2em] text-green-600/80 dark:text-green-500/70">
                      STEP_{item.step}
                    </span>
                    <span className="text-xs text-zinc-500 dark:text-zinc-600 truncate">
                      $ {item.command}
                    </span>
                  </div>
                  <h3 className="text-lg font-black text-zinc-950 dark:text-white mb-2 tracking-tight">
                    {item.title.split("»").map((part, i) => (
                      <span key={i}>
                        {i > 0 && (
                          <span className="text-green-600 dark:text-green-500 mx-1.5">»</span>
                        )}
                        {part.trim()}
                      </span>
                    ))}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-500 leading-relaxed">
                    {item.detail}
                  </p>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 border-l-2 border-green-600 dark:border-green-500/50 bg-zinc-100/40 dark:bg-black/40 backdrop-blur-sm px-6 py-4 rounded-sm">
              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                <span className="text-green-600 dark:text-green-500 font-bold mr-2">$</span>
                cat ./guarantees.txt
                <span className="block mt-1 text-zinc-600 dark:text-zinc-500">
                  Tests prove the change. Security is checked. Every step stays reversible.
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* LATEST WRITING */}
      <section className="relative snap-start border-t border-zinc-200 dark:border-zinc-900/80">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 md:mb-10">
              <div>
                <SectionPrompt command="tail" path="./latest-writing.log" />
                <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-500 max-w-2xl pl-7 md:pl-8 -mt-2">
                  <span className="text-green-600 dark:text-green-500 font-bold mr-2">&gt;</span>
                  Notes on building faster, fixing issues, and shipping with confidence.
                </p>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-2 text-green-600 dark:text-green-500 hover:text-green-500 dark:hover:text-green-400 transition-colors text-sm font-bold pl-7 md:pl-0"
              >
                <FaTerminal className="text-[10px]" />
                <span className="underline decoration-green-500/30 underline-offset-4 decoration-dashed hover:decoration-solid">
                  read_all_posts.sh
                </span>
              </Link>
            </div>

            {posts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {posts.map((post, i) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group block h-full border border-zinc-200 dark:border-zinc-800 bg-zinc-100/40 dark:bg-black/40 backdrop-blur-sm rounded-sm overflow-hidden hover:border-green-500/40 transition-colors"
                    >
                      {post.thumbnail && (
                        <div className="relative aspect-[16/9] overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
                          <Image
                            src={post.thumbnail}
                            alt={post.title}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
                          />
                        </div>
                      )}
                      <div className="p-5">
                        <div className="text-[10px] font-bold tracking-[0.15em] text-zinc-500 dark:text-zinc-600 mb-3 flex items-center justify-between gap-3">
                          <span>{new Date(post.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</span>
                          <span className="text-green-600/70 dark:text-green-500/60">{post.views} views</span>
                        </div>
                        <h3 className="text-lg font-black text-zinc-950 dark:text-white mb-3 tracking-tight group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="text-sm text-zinc-600 dark:text-zinc-500 leading-relaxed line-clamp-3 mb-4">
                          {post.content.replace(/#{1,6}\s+/g, "").replace(/\*\*/g, "").replace(/\*/g, "").replace(/`/g, "").slice(0, 140)}
                          {post.content.length > 140 ? "..." : ""}
                        </p>
                        <div className="flex items-center gap-2 text-green-600 dark:text-green-500 text-xs font-bold">
                          <FaTerminal className="text-[10px]" />
                          <span className="underline decoration-green-500/30 underline-offset-4 decoration-dashed group-hover:decoration-solid">
                            read_post.sh
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-100/40 dark:bg-black/40 p-6 rounded-sm">
                <p className="text-sm text-zinc-600 dark:text-zinc-500">
                  <span className="text-green-600 dark:text-green-500 font-bold mr-2">$</span>
                  no posts loaded yet.
                  <span className="block mt-3">
                    <Link href="/blog" className="text-green-600 dark:text-green-500 underline decoration-dashed underline-offset-4">
                      open /blog
                    </Link>
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative snap-start border-t border-zinc-200 dark:border-zinc-900/80">
        <div className="container mx-auto px-4 py-20 md:py-28">
          <div className="max-w-6xl mx-auto">
            <SectionPrompt command="./" path="start.sh" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-0 md:pl-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                className="border border-green-600/30 dark:border-green-500/30 bg-zinc-100/40 dark:bg-black/40 backdrop-blur-sm p-6 md:p-8 rounded-sm"
              >
                <div className="text-[10px] font-bold tracking-[0.2em] text-green-600/80 dark:text-green-500/70 mb-4">
                  [BUILD_WITH_ME]
                </div>
                <h3 className="text-2xl font-black text-zinc-950 dark:text-white mb-3 tracking-tight">
                  Have a product to ship?
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-500 leading-relaxed mb-6">
                  Tell me what you’re building. I’ll help you define the first version and launch it fast, secure, and ready for users.
                </p>
                <Link
                  href={siteConfig.links.contact}
                  className="inline-flex items-center gap-2 text-green-600 dark:text-green-500 hover:text-green-500 dark:hover:text-green-400 transition-colors font-bold"
                >
                  <FaTerminal className="text-[10px]" />
                  <span className="underline decoration-green-500/30 underline-offset-4 decoration-dashed hover:decoration-solid">
                    start_project.sh
                  </span>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: 0.08 }}
                className="border border-zinc-200 dark:border-zinc-800 bg-zinc-100/40 dark:bg-black/40 backdrop-blur-sm p-6 md:p-8 rounded-sm"
              >
                <div className="text-[10px] font-bold tracking-[0.2em] text-zinc-500 dark:text-zinc-600 mb-4">
                  [HIRE_/_COLLABORATE]
                </div>
                <h3 className="text-2xl font-black text-zinc-950 dark:text-white mb-3 tracking-tight">
                  Need a full-stack engineer?
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-500 leading-relaxed mb-6">
                  See my work, how I approach performance and security, then reach out if there’s a fit.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Link
                    href={siteConfig.links.resume}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-green-600 dark:text-green-500 hover:text-green-500 dark:hover:text-green-400 transition-colors font-bold"
                  >
                    <FaTerminal className="text-[10px]" />
                    <span className="underline decoration-green-500/30 underline-offset-4 decoration-dashed hover:decoration-solid">
                      view_resume.pdf
                    </span>
                  </Link>
                  <Link
                    href="/portfolio"
                    className="inline-flex items-center gap-2 text-green-600 dark:text-green-500 hover:text-green-500 dark:hover:text-green-400 transition-colors font-bold"
                  >
                    <FaTerminal className="text-[10px]" />
                    <span className="underline decoration-green-500/30 underline-offset-4 decoration-dashed hover:decoration-solid">
                      see_projects.sh
                    </span>
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
