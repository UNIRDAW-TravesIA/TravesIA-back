import { pool } from '../db.js';

export async function findUserChat(chatId, userId) {
  const { rows } = await pool.query(
    'SELECT * FROM chats WHERE id = $1 AND usuario_id = $2',
    [chatId, userId],
  );
  return rows[0] ?? null;
}

export async function listUserChats(userId) {
  const { rows } = await pool.query(
    'SELECT * FROM chats WHERE usuario_id = $1 ORDER BY actualizado_en DESC',
    [userId],
  );
  return rows;
}

export async function createChat(userId, { titulo, destino, fecha_inicio, num_dias, presupuesto, ritmo }) {
  const { rows } = await pool.query(
    `INSERT INTO chats (usuario_id, titulo, destino, fecha_inicio, num_dias, presupuesto, ritmo)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [userId, titulo ?? `Viaje a ${destino}`, destino, fecha_inicio, num_dias, presupuesto, ritmo],
  );
  return rows[0];
}
