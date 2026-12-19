'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Gift, Sparkles, Copy, Check, ListChecks, ShieldCheck } from 'lucide-react';

type ParticipantLink = {
  id: string;
  name: string;
  token: string;
  pin: string;
};

const SNOWFLAKES = [
  { left: '5%', duration: '12s', delay: '0s', size: '1rem' },
  { left: '15%', duration: '15s', delay: '2s', size: '0.8rem' },
  { left: '28%', duration: '11s', delay: '4s', size: '1.2rem' },
  { left: '42%', duration: '16s', delay: '1s', size: '0.9rem' },
  { left: '58%', duration: '13s', delay: '3s', size: '1.1rem' },
  { left: '72%', duration: '14s', delay: '5s', size: '0.85rem' },
  { left: '84%', duration: '12s', delay: '0.5s', size: '1.25rem' },
  { left: '93%', duration: '17s', delay: '2.5s', size: '0.9rem' },
];

export default function HomePage() {
  const [input, setInput] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [links, setLinks] = useState<ParticipantLink[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleDraw = async () => {
    setLoading(true);
    const names = input.split('\n').map((n) => n.trim()).filter(Boolean);
    const res = await fetch('/api/draw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ names, adminPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      setLinks(data.participants);
    } else {
      alert(data.error);
    }
    setLoading(false);
  };

  const copyLink = (id: string, token: string) => {
    const url = `${window.location.origin}/reveal/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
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

      <div className="relative z-10 w-full max-w-xl space-y-8">
        <header className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            Edición Navidad 2026
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 bg-clip-text text-transparent drop-shadow-sm">
            Santa Navideño Rising Stones
          </h1>
          <p className="text-emerald-100/70 text-sm">
            Registra a los participantes, realiza el sorteo y reparte los links secretos.
          </p>
        </header>

        <div className="flex justify-center">
          <Link
            href="/wishlist"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-900/60 hover:bg-emerald-800/70 border border-emerald-500/40 text-emerald-200 text-sm font-medium transition shadow-lg shadow-emerald-950/50"
          >
            <ListChecks className="w-4 h-4 text-amber-300" />
            Ir a mi Lista de Deseos
          </Link>
        </div>

        <section className="bg-white/5 backdrop-blur-md border border-amber-200/20 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-5">
          <div className="flex items-center gap-2 text-amber-200 font-semibold">
            <Gift className="w-5 h-5 text-red-400" />
            <span>Participantes (uno por línea)</span>
          </div>
          <textarea
            rows={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ana&#10;Carlos&#10;Lucia"
            className="w-full rounded-xl bg-black/40 border border-emerald-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none p-4 text-white placeholder-emerald-200/30 transition"
          />

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-sm font-semibold text-amber-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Contraseña de Administrador
            </label>
            <input
              type="password"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              placeholder="Solo tú puedes generar o reiniciar el sorteo"
              className="w-full rounded-xl bg-black/40 border border-emerald-500/30 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 outline-none p-3 text-white placeholder-emerald-200/30 transition"
            />
          </div>

          <button
            onClick={handleDraw}
            disabled={loading || !adminPassword}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-red-700 hover:from-red-600 hover:via-red-500 hover:to-red-600 border border-red-400/40 text-white font-bold tracking-wide shadow-lg shadow-red-950/60 transition transform active:scale-[0.99] disabled:opacity-50 cursor-pointer"
          >
            {loading ? 'Generando magia navideña...' : 'Generar Sorteo y Links Secretos'}
          </button>
        </section>

        {links.length > 0 && (
          <section className="bg-white/5 backdrop-blur-md border border-amber-200/20 rounded-2xl p-6 shadow-2xl shadow-black/40 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-amber-300 flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Links generados
              </h2>
              <span className="text-xs text-emerald-200/70">{links.length} participantes</span>
            </div>
            <div className="space-y-2.5">
              {links.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between bg-black/35 border border-emerald-500/20 px-4 py-3 rounded-xl"
                >
                  <div>
                    <span className="font-semibold text-white block">{p.name}</span>
                    <span className="text-xs font-mono text-amber-300/80">Clave: {p.pin}</span>
                  </div>
                  <button
                    onClick={() => copyLink(p.id, p.token)}
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg border transition cursor-pointer ${
                      copiedId === p.id
                        ? 'bg-emerald-600/80 border-emerald-400 text-white'
                        : 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-400/30 text-amber-200'
                    }`}
                  >
                    {copiedId === p.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copiar link
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}