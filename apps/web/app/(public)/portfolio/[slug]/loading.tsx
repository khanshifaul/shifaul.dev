// app/(public)/portfolio/[slug]/loading.tsx

export default function Loading() {
  return (
    <div className="min-h-screen text-zinc-600 dark:text-zinc-500 font-mono flex items-center justify-center relative overflow-hidden transition-colors duration-500">
      <div className="relative z-10 flex items-center gap-4">
        <div className="w-4 h-4 bg-green-600 dark:bg-green-500 animate-pulse"></div>
        <span className="text-[10px] font-black tracking-[0.3em] uppercase">INITIALIZING_DATA_STREAM...</span>
      </div>
    </div>
  );
}
