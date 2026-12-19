import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const name = searchParams.get('name');
  const pin = searchParams.get('pin');

  if (!name) {
    const all = await pool.query('SELECT name FROM participants ORDER BY name ASC');
    return NextResponse.json({ names: all.rows.map((r) => r.name) });
  }

  if (!pin) {
    return NextResponse.json({ error: 'Ingresa tu contraseña' }, { status: 400 });
  }

  const res = await pool.query(
    'SELECT name, wish_1, wish_2, wish_3 FROM participants WHERE LOWER(name) = LOWER($1) AND pin = $2',
    [name.trim(), pin.trim()]
  );

  if (res.rows.length === 0) {
    return NextResponse.json({ error: 'Nombre o contraseña incorrectos' }, { status: 401 });
  }

  return NextResponse.json(res.rows[0]);
}

export async function POST(req: Request) {
  const { name, pin, wish_1, wish_2, wish_3 } = await req.json();

  if (!pin) {
    return NextResponse.json({ error: 'Ingresa tu contraseña' }, { status: 400 });
  }

  const res = await pool.query(
    `UPDATE participants 
     SET wish_1 = $1, wish_2 = $2, wish_3 = $3
     WHERE LOWER(name) = LOWER($4) AND pin = $5
     RETURNING name, wish_1, wish_2, wish_3`,
    [wish_1 || '', wish_2 || '', wish_3 || '', name.trim(), pin.trim()]
  );

  if (res.rows.length === 0) {
    return NextResponse.json({ error: 'Nombre o contraseña incorrectos' }, { status: 401 });
  }

  return NextResponse.json({ success: true, data: res.rows[0] });
}