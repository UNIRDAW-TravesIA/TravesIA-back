import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db.js';
import { BUDGET_LEVELS, MAX_TRIP_DAYS, TRIP_PACES } from '../constants/trip.js';

export const chatsRouter = Router();

// Provisional: hasta tener autenticación (Google OAuth) todos los chats son de este usuario.
const TEST_USER_ID = '11111111-1111-1111-1111-111111111111';

const createChatSchema = z.object({
  titulo: z.string().trim().min(1).optional(),
  destino: z
    .string({ error: 'El destino es obligatorio' })
    .trim()
    .min(2, 'El destino debe tener al menos 2 caracteres'),
  fecha_inicio: z.iso.date({ error: 'La fecha de inicio debe tener el formato AAAA-MM-DD' }),
  num_dias: z.coerce
    .number({ error: 'El número de días no es válido' })
    .int('El número de días debe ser entero')
    .positive('Debe ser al menos 1 día')
    .max(MAX_TRIP_DAYS, `El viaje no puede superar los ${MAX_TRIP_DAYS} días`),
  presupuesto: z.enum(BUDGET_LEVELS, {
    error: `El presupuesto debe ser: ${BUDGET_LEVELS.join(', ')}`,
  }),
  ritmo: z.enum(TRIP_PACES, {
    error: `El ritmo debe ser: ${TRIP_PACES.join(', ')}`,
  }),
});

chatsRouter.post('/', async (req, res) => {
  const parsed = createChatSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: 'Datos inválidos',
      detalles: z.flattenError(parsed.error).fieldErrors,
    });
  }

  const { titulo, destino, fecha_inicio, num_dias, presupuesto, ritmo } = parsed.data;

  try {
    const { rows } = await pool.query(
      `INSERT INTO chats (usuario_id, titulo, destino, fecha_inicio, num_dias, presupuesto, ritmo)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [TEST_USER_ID, titulo ?? `Viaje a ${destino}`, destino, fecha_inicio, num_dias, presupuesto, ritmo],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al crear el chat:', error);
    res.status(500).json({ error: 'Error interno al crear el chat' });
  }
});

chatsRouter.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM chats WHERE usuario_id = $1 ORDER BY actualizado_en DESC',
      [TEST_USER_ID],
    );
    res.json(rows);
  } catch (error) {
    console.error('Error al listar los chats:', error);
    res.status(500).json({ error: 'Error interno al listar los chats' });
  }
});
