import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
import { HttpError } from '../utils/http-error.js';

const googleClient = new OAuth2Client();
const DEFAULT_SESSION_DURATION = '7d';

export async function verifyGoogleCredential(credential) {
  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    throw new HttpError(401, 'El token de Google no es válido');
  }

  if (!payload.email_verified) {
    throw new HttpError(401, 'El email de Google no está verificado');
  }
  return payload;
}

export async function saveGoogleUser({ sub, email, name, picture }) {
  const { rows } = await pool.query(
    `INSERT INTO usuarios (email, nombre, avatar_url, proveedor, proveedor_id)
     VALUES ($1, $2, $3, 'google', $4)
     ON CONFLICT (email) DO UPDATE
       SET nombre = EXCLUDED.nombre,
           avatar_url = EXCLUDED.avatar_url,
           proveedor_id = EXCLUDED.proveedor_id
     RETURNING id, email, nombre, avatar_url`,
    [email, name ?? null, picture ?? null, sub],
  );
  return rows[0];
}

export async function findUserById(userId) {
  const { rows } = await pool.query(
    'SELECT id, email, nombre, avatar_url FROM usuarios WHERE id = $1',
    [userId],
  );
  return rows[0] ?? null;
}

export function createSessionToken(user) {
  return jwt.sign({ sub: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN ?? DEFAULT_SESSION_DURATION,
  });
}

export function verifySessionToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'La sesión no es válida o ha caducado');
  }
}
