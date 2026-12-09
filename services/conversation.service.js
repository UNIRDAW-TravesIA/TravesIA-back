import { pool } from '../db.js';
import { requestTripReply } from './llm/index.js';
import { parseTripReply } from '../schemas/trip-reply.schema.js';
import { HttpError } from '../utils/http-error.js';

export async function listMessages(chatId) {
  const { rows } = await pool.query(
    'SELECT id, rol, contenido, creado_en FROM mensajes WHERE chat_id = $1 ORDER BY creado_en',
    [chatId],
  );
  return rows;
}

export async function findLatestItinerary(chatId) {
  const { rows } = await pool.query(
    'SELECT id, version, datos, creado_en FROM itinerarios WHERE chat_id = $1 ORDER BY version DESC LIMIT 1',
    [chatId],
  );
  return rows[0] ?? null;
}

export async function processUserMessage(chat, content) {
  const userMessage = await insertMessage(pool, chat.id, 'usuario', content);
  const history = await listMessages(chat.id);

  const generation = await requestTripReply({ chat, history });
  const reply = parseTripReply(generation.text);

  if (!reply.success) {
    await saveGeneration(pool, chat.id, generation, false);
    throw new HttpError(502, 'La IA ha devuelto una respuesta no válida');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const aiMessage = await insertMessage(client, chat.id, 'ia', reply.data.mensaje);
    let itinerary = null;
    if (reply.data.itinerario) {
      itinerary = await insertItinerary(client, chat.id, reply.data.itinerario);
    }
    await client.query('UPDATE chats SET actualizado_en = now() WHERE id = $1', [chat.id]);
    await saveGeneration(client, chat.id, generation, true);

    await client.query('COMMIT');
    return { mensajes: [userMessage, aiMessage], itinerario: itinerary };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function insertMessage(db, chatId, role, content) {
  const { rows } = await db.query(
    `INSERT INTO mensajes (chat_id, rol, contenido)
     VALUES ($1, $2, $3)
     RETURNING id, rol, contenido, creado_en`,
    [chatId, role, content],
  );
  return rows[0];
}

async function insertItinerary(db, chatId, data) {
  const { rows: [last] } = await db.query(
    'SELECT MAX(version) AS version FROM itinerarios WHERE chat_id = $1',
    [chatId],
  );
  const nextVersion = (last.version ?? 0) + 1;

  const { rows } = await db.query(
    `INSERT INTO itinerarios (chat_id, version, datos)
     VALUES ($1, $2, $3)
     RETURNING id, version, datos, creado_en`,
    [chatId, nextVersion, data],
  );
  return rows[0];
}

async function saveGeneration(db, chatId, generation, isValid) {
  await db.query(
    `INSERT INTO generaciones (chat_id, tokens_entrada, tokens_salida, duracion_ms, correcta)
     VALUES ($1, $2, $3, $4, $5)`,
    [chatId, generation.inputTokens, generation.outputTokens, generation.durationMs, isValid],
  );
}
