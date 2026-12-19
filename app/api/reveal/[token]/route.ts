import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  try {
    const res = await pool.query(
      `SELECT 
         giver.name AS giver_name,
         giver.pin AS giver_pin,
         receiver.name AS receiver_name,
         receiver.wish_1,
         receiver.wish_2,
         receiver.wish_3
       FROM participants giver
       LEFT JOIN participants receiver ON giver.assigned_to_id = receiver.id
       WHERE giver.token = $1`,
      [token]
    );

    if (res.rows.length === 0) {
      return NextResponse.json({ error: 'Link no válido' }, { status: 404 });
    }

    return NextResponse.json(res.rows[0]);
  } catch (error) {
    return NextResponse.json({ error: 'Error de servidor' }, { status: 500 });
  }
}