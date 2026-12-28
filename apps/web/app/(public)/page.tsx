"use client";
import { siteConfig } from "@/config/site.config";
import { motion } from "motion/react";
import Link from "next/link";
import { Backgrounds } from "@/components/common/Backgrounds";

import { Globe, type GlobeMarker } from "@/components/common/Globe";
import { useEffect, useState } from "react";

import { FaTerminal } from "react-icons/fa6";
import { RadarSweep } from "@/components/common/RadarSweep";
import { getPublicBlogPosts, type BlogPost } from "@/lib/actions/blogApi";

const HOME_GLOBE_MARKERS: GlobeMarker[] = [
  {
    lat: 23.8103,
    lng: 90.4125,
    label: "Shifaul Islam",
    avatar: "/images/shifaul-1.png",
  },
];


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
      "I handle the full build — interface, backend, database, deployment — so you can launch with one engineer owning the whole stack.",
    cta: "discuss_your_project.sh",
    href: siteConfig.links.contact,
  },
  {
    id: "teams",
    title: "Teams & Hiring Managers",
    need: "You need a full-stack engineer who can pick up real work and ship.",
    outcome:
      "I work across Next.js, NestJS, and TypeScript — building features, fixing issues, and handing over clean, production-ready code.",
    cta: "see_my_work.sh",
    href: "/portfolio",
  },
  {
    id: "agencies",
    title: "Agencies & Studios",
    need: "You need reliable overflow capacity for client delivery.",
    outcome:
      "I plug into your workflow to ship Next.js/NestJS features, integrations, and fixes on deadline.",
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
      "Full-stack build with Next.js + NestJS",
      "Auth, data, and payment-ready foundations",
      "Deployment and production handoff",
    ],
    outcome: "Launch something real users can use.",
  },
  {
    name: "web-apps-dashboards",
    title: "Web Apps & Dashboards",
    description: "Fast, maintainable interfaces for real workflows.",
    points: [
      "Next.js App Router interfaces",
      "Admin panels, dashboards, and internal tools",
      "API integration and data-driven UI",
      "Responsive, accessible, SEO-ready pages",
    ],
    outcome: "A product interface your users can rely on.",
  },
  {
    name: "backend-apis-integrations",
    title: "Backend, APIs & Integrations",
    description: "The business logic behind your product, built to hold up.",
    points: [
      "NestJS APIs and service architecture",
      "Database design and data modeling",
      "Third-party integrations and webhooks",
      "Background jobs and automation",
    ],
    outcome: "A backend that’s stable and easy to extend.",
  },
  {
    name: "fixes-performance-shipping",
    title: "Fixes, Performance & Shipping",
    description: "Unblock a product that’s stuck, slow, or unfinished.",
    points: [
      "Bug investigation and root-cause fixes",
      "Performance and loading-speed improvements",
      "Feature completion and cleanup",
      "Deployment and release support",
    ],
    outcome: "Fewer regressions, faster pages, shipped work.",
  },
];

const processSteps = [
  {
    step: "01",
    command: "spec --tests",
    title: "Spec & Tests",
    detail: "Define behavior, edge cases, and acceptance tests before code.",
  },
  {
    step: "02",
    command: "tdd --ai",
    title: "Red → Green with AI",
    detail: "Build in small slices. AI accelerates; tests prove correctness. CI gates every push.",
  },
  {
    step: "03",
    command: "harden --secure",
    title: "Harden & Secure",
    detail: "Check auth, validation, secrets, data integrity, performance, and observability.",
  },
  {
    step: "04",
    command: "ship --future-safe",
    title: "Future-Safe Delivery",
    detail: "Typed contracts, migrations, docs, and monitoring keep it safe to change.",
  },
];

export default function Home() {
  const [posts, setPosts] = useState<BlogPost[]>([]);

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
      {/* FIXED BACKGROUND */}
      <Backgrounds />

      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 bottom-0 top-[var(--header-height)] -z-10 overflow-hidden"
      >
        <RadarSweep />
      </div>

      {/* FIXED INTERACTIVE GLOBE — pauses on hover, drag with inertia, arrow keys rotate */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 top-[var(--header-height)] -z-10 overflow-hidden lg:z-20">
        <Globe
          markers={HOME_GLOBE_MARKERS}
          center={[23.8103, 135]}
          className="pointer-events-none right-4 opacity-20 lg:pointer-events-auto lg:opacity-50"
        />
      </div>

      {/* HERO - unchanged */}
      <div className="relative min-h-[calc(100vh-theme(spacing.header-height))] w-full flex items-center justify-center overflow-hidden snap-start">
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
              <span>guest@shifaul.dev: ~ (zsh)</span>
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
                  <span className="text-zinc-950 dark:text-white">
                    Shifaul Islam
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
                  {`Full-stack developer building production web applications end-to-end with Next.js, NestJS, and TypeScript. For founders shipping MVPs and teams that need a reliable engineer.`}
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
              I build production web applications end-to-end — from interface to backend to deployment.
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
              Practical services for shipping, improving, and scaling web products.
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
                        <span className="text-green-600 dark:text-green-500 font-bold mr-2">→</span>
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
              Test-driven, AI-accelerated, and safe to change.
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
                    {item.title.split("→").map((part, i) => (
                      <span key={i}>
                        {i > 0 && (
                          <span className="text-green-600 dark:text-green-500 mx-1.5">→</span>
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
                  Notes on building, debugging, and shipping.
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
                        <div className="aspect-[16/9] overflow-hidden border-b border-zinc-200 dark:border-zinc-800">
                          <img
                            src={post.thumbnail}
                            alt={post.title}
                            className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-500"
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
                  Tell me what you’re building. I’ll help you scope it and ship the right first version.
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
                  See my work and experience, then reach out if there’s a fit.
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
