'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Gift, Sparkles, ListChecks, KeyRound } from 'lucide-react';

type RevealData = {
  giver_name: string;
  giver_pin: string;
  receiver_name: string;
  wish_1: string;
  wish_2: string;
  wish_3: string;
};

const SNOWFLAKES = [
  { left: '10%', duration: '13s', delay: '0s', size: '1rem' },
  { left: '25%', duration: '16s', delay: '2s', size: '0.85rem' },
  { left: '50%', duration: '12s', delay: '1s', size: '1.15rem' },
  { left: '75%', duration: '15s', delay: '3s', size: '0.9rem' },
  { left: '88%', duration: '14s', delay: '0.5s', size: '1.2rem' },
];

function RevealContent() {
  const { token } = useParams();
  const [data, setData] = useState<RevealData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!token) return;
    fetch(`/api/reveal/${token}`)
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (ok) setData(json);
        else setError(json.error);
      });
  }, [token]);

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <div className="bg-white/5 backdrop-blur-md border border-red-400/30 rounded-2xl p-8 text-center space-y-3">
          <p className="text-red-300 font-semibold text-lg">{error}</p>
          <Link href="/" className="inline-block text-sm text-amber-300 underline">
            Volver al inicio
          </Link>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <p className="text-amber-200 animate-pulse text-lg">Abriendo tu sobre secreto...</p>
      </main>
    );
  }

  const wishes = [data.wish_1, data.wish_2, data.wish_3].filter(Boolean);

  return (
    <main className="relative min-h-screen overflow-hidden flex items-center justify-center p-6">
      {SNOWFLAKES.map((flake, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: flake.left,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            fontSize: flake.size,
          }}
        >
          ❄
        </span>
      ))}

      <div className="relative z-10 w-full max-w-md space-y-6">
        <h1 className="text-center text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent">
          Santa Navideño Rising Stones
        </h1>

        <div className="bg-white/5 backdrop-blur-md border border-amber-300/30 rounded-3xl p-8 shadow-2xl shadow-black/50 space-y-6 text-center">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-red-600 to-red-800 border border-amber-300/40 flex items-center justify-center shadow-lg">
            <Gift className="w-7 h-7 text-amber-200" />
          </div>

          <p className="text-emerald-100/80 text-base">
            Hola, <span className="text-white font-bold">{data.giver_name}</span>
          </p>

          <div className="py-4 px-5 rounded-2xl bg-black/35 border border-red-500/30 space-y-1">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-300/80 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Te toca regalar a
              <Sparkles className="w-3.5 h-3.5" />
            </p>
            <h2 className="text-4xl font-extrabold text-white tracking-tight">
              {data.receiver_name}
            </h2>
          </div>

          <div className="bg-amber-500/10 border border-amber-400/30 rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-left">
              <KeyRound className="w-5 h-5 text-amber-300 shrink-0" />
              <div>
                <p className="text-xs text-amber-200/80">Tu clave para la lista de deseos</p>
                <p className="text-[11px] text-emerald-100/60">No la compartas</p>
              </div>
            </div>
            <span className="font-mono text-sm font-extrabold tracking-wide text-amber-300 bg-black/40 px-3 py-1.5 rounded-lg border border-amber-400/30 break-all">
              {data.giver_pin}
            </span>
          </div>

          <div className="bg-black/30 border border-emerald-500/25 rounded-2xl p-5 text-left space-y-3">
            <h3 className="text-sm font-bold text-amber-300 flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-emerald-400" />
              Su lista de deseos
            </h3>
            {wishes.length > 0 ? (
              <ul className="space-y-2">
                {wishes.map((w, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-sm text-emerald-50 bg-white/5 px-3 py-2 rounded-lg border border-white/5"
                  >
                    <span className="text-amber-400 font-bold">{i + 1}.</span>
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-emerald-200/50 italic">
                Aún no ha agregado sus deseos. Vuelve a revisar más tarde.
              </p>
            )}
          </div>

          <Link
            href="/wishlist"
            className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-emerald-700/80 hover:bg-emerald-600 border border-emerald-400/30 text-white text-sm font-semibold transition"
          >
            <ListChecks className="w-4 h-4 text-amber-200" />
            Llenar mi propia lista de deseos
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function RevealPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center p-6">
          <p className="text-amber-200 animate-pulse text-lg">Abriendo tu sobre secreto...</p>
        </main>
      }
    >
      <RevealContent />
    </Suspense>
  );
}