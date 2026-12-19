import { NextResponse } from 'next/server';
import pool from '@/lib/db';

const FFXIV_PHRASES = [
  'SUCH-DEVASTATION',
  'LAHEE-FOREST-VIBE',
  'DRAGOON-FLOOR-TANK',
  'HEALER-ADJUST-PLZ',
  'PRAY-RETURN-WAKING',
  'PF-TRAP-NO-CLEAR',
  'LB3-TOO-LATE-WIPE',
  'TANK-FORGOT-STANCE',
  'GREED-FOR-UPTIME',
  'MY-PARSE-IS-RUINED',
  'ENRAGE-AT-1-PERCENT',
  'NO-MIT-ON-BUSTER',
  'STANDING-IN-BAD-AOE',
  'RES-MAGE-IN-DUTY',
  'MOOGLE-TAX-EVASION',
  'LALAFELL-NO-KNEECAPS',
  'CHOCOBO-RACING-PRO',
  'AETHERYTE-FEE-SCAM',
  'NAMAZU-YES-YES-NO',
  'BIG-FAT-TACO-SOON',
  'DANCE-PARTNER-DRAMA',
  'WAIT-FOR-CUTSCENE',
  'SKIP-SOAR-OR-DISBAND',
  'CRIT-LOOT-ROLLED-1',
  'TONBERRY-STAB-ZONE',
];

function generateFfxivPin(used: Set<string>) {
  let code = '';
  do {
    const phrase = FFXIV_PHRASES[Math.floor(Math.random() * FFXIV_PHRASES.length)];
    const num = Math.floor(10 + Math.random() * 90);
    code = `${phrase}-${num}`;
  } while (used.has(code));
  used.add(code);
  return code;
}

export async function POST(req: Request) {
  const { names, adminPassword } = await req.json();

  if (!process.env.ADMIN_PASSWORD || adminPassword !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Contraseña de administrador incorrecta' }, { status: 401 });
  }

  const cleanNames: string[] = Array.from(
    new Set((names as string[]).map((n) => n.trim()).filter(Boolean))
  );

  if (cleanNames.length < 3) {
    return NextResponse.json({ error: 'Mínimo 3 participantes' }, { status: 400 });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM participants');

    const usedPins = new Set<string>();
    const inserted = [];
    for (const name of cleanNames) {
      const pin = generateFfxivPin(usedPins);
      const res = await client.query(
        'INSERT INTO participants (name, pin) VALUES ($1, $2) RETURNING id, name, token, pin',
        [name, pin]
      );
      inserted.push(res.rows[0]);
    }

    for (let i = inserted.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [inserted[i], inserted[j]] = [inserted[j], inserted[i]];
    }

    for (let i = 0; i < inserted.length; i++) {
      const giver = inserted[i];
      const receiver = inserted[(i + 1) % inserted.length];
      await client.query(
        'UPDATE participants SET assigned_to_id = $1 WHERE id = $2',
        [receiver.id, giver.id]
      );
    }

    await client.query('COMMIT');
    return NextResponse.json({ participants: inserted });
  } catch (error) {
    await client.query('ROLLBACK');
    return NextResponse.json({ error: 'Error al generar el sorteo' }, { status: 500 });
  } finally {
    client.release();
  }
}