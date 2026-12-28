import React from 'react';

export const MeshBackground: React.FC = () => (
  <div
    className="fixed inset-0 -z-10 overflow-hidden pointer-events-none no-print"
    aria-hidden="true"
  >
    <div className="absolute inset-0 bg-gradient-to-br from-slate-100 via-indigo-50/60 to-cyan-50/70 dark:from-[#060916] dark:via-[#0d1028] dark:to-[#071922]" />
    <div className="absolute -top-28 -left-24 w-[420px] h-[420px] rounded-full bg-indigo-500/25 dark:bg-indigo-600/28 blur-[110px] animate-blobA" />
    <div className="absolute top-1/4 -right-28 w-[380px] h-[380px] rounded-full bg-violet-500/22 dark:bg-violet-600/24 blur-[120px] animate-blobB" />
    <div className="absolute bottom-0 left-1/4 w-[460px] h-[460px] rounded-full bg-cyan-400/22 dark:bg-cyan-500/18 blur-[120px] animate-blobA" />
    <div className="absolute -bottom-24 right-1/4 w-[360px] h-[360px] rounded-full bg-emerald-400/20 dark:bg-emerald-500/16 blur-[110px] animate-blobB" />
  </div>
);
