import { NextResponse } from 'next/server';
import pool from '@/lib/db';

function generatePin() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export async function POST(req: Request) {
  const { names } = await req.json();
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

    const inserted = [];
    for (const name of cleanNames) {
      const pin = generatePin();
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