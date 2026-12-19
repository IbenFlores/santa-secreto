'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Gift, Sparkles, ArrowLeft, CheckCircle2 } from 'lucide-react';

const SNOWFLAKES = [
  { left: '8%', duration: '14s', delay: '0s', size: '1rem' },
  { left: '22%', duration: '12s', delay: '2s', size: '0.85rem' },
  { left: '48%', duration: '15s', delay: '1s', size: '1.15rem' },
  { left: '70%', duration: '13s', delay: '3s', size: '0.9rem' },
  { left: '90%', duration: '16s', delay: '0.5s', size: '1.2rem' },
];

export default function WishlistPage() {
  const [names, setNames] = useState<string[]>([]);
  const [selectedName, setSelectedName] = useState('');
  const [wishes, setWishes] = useState({ wish_1: '', wish_2: '', wish_3: '' });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch('/api/wishlist')
      .then((res) => res.json())
      .then((data) => setNames(data.names || []));
  }, []);

  const loadWishes = async (name: string) => {
    setSelectedName(name);
    setSaved(false);
    if (!name) return;
    const res = await fetch(`/api/wishlist?name=${encodeURIComponent(name)}`);
    if (res.ok) {
      const data = await res.json();
      setWishes({
        wish_1: data.wish_1 || '',
        wish_2: data.wish_2 || '',
        wish_3: data.wish_3 || '',
      });
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: selectedName, ...wishes }),
    });
    if (res.ok) setSaved(true);
  };

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-12 flex flex-col items-center">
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
        <header className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent">
            Santa Navideño Rising Stones
          </h1>
          <p className="text-emerald-100/75 text-sm flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Carta de Deseos
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          </p>
        </header>

        <div className="flex justify-start">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-emerald-200/80 hover:text-amber-300 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al inicio
          </Link>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-white/5 backdrop-blur-md border border-amber-200/20 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-5"
        >
          <div className="space-y-1.5">
            <label className="block text-sm font-semibold text-amber-200">
              Selecciona tu nombre
            </label>
            <select
              value={selectedName}
              onChange={(e) => loadWishes(e.target.value)}
              required
              className="w-full rounded-xl bg-black/50 border border-emerald-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none p-3 text-white transition"
            >
              <option value="" className="bg-slate-900">-- Elegir --</option>
              {names.map((n) => (
                <option key={n} value={n} className="bg-slate-900">
                  {n}
                </option>
              ))}
            </select>
          </div>

          {selectedName && (
            <div className="space-y-3 pt-2 border-t border-white/10">
              <p className="text-xs text-emerald-100/70 flex items-center gap-1.5">
                <Gift className="w-3.5 h-3.5 text-red-400" />
                Escribe hasta 3 opciones de regalo para tu Santa Secreto:
              </p>
              <input
                type="text"
                placeholder="Opción 1"
                value={wishes.wish_1}
                onChange={(e) => setWishes({ ...wishes, wish_1: e.target.value })}
                className="w-full rounded-xl bg-black/40 border border-emerald-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none p-3 text-white placeholder-emerald-200/30 transition"
              />
              <input
                type="text"
                placeholder="Opción 2"
                value={wishes.wish_2}
                onChange={(e) => setWishes({ ...wishes, wish_2: e.target.value })}
                className="w-full rounded-xl bg-black/40 border border-emerald-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none p-3 text-white placeholder-emerald-200/30 transition"
              />
              <input
                type="text"
                placeholder="Opción 3"
                value={wishes.wish_3}
                onChange={(e) => setWishes({ ...wishes, wish_3: e.target.value })}
                className="w-full rounded-xl bg-black/40 border border-emerald-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none p-3 text-white placeholder-emerald-200/30 transition"
              />

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-emerald-700 hover:from-emerald-600 hover:via-emerald-500 hover:to-emerald-600 border border-emerald-400/40 text-white font-bold shadow-lg shadow-emerald-950/60 transition cursor-pointer"
              >
                Guardar mis 3 deseos
              </button>

              {saved && (
                <div className="flex items-center justify-center gap-2 text-sm text-emerald-300 bg-emerald-500/10 border border-emerald-400/30 rounded-xl p-3">
                  <CheckCircle2 className="w-4 h-4" />
                  Lista guardada correctamente.
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </main>
  );
}