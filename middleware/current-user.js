import { verifySessionToken } from '../services/auth.service.js';
import { HttpError } from '../utils/http-error.js';

export function currentUser(req, _res, next) {
  const [type, token] = (req.headers.authorization ?? '').split(' ');

  if (type !== 'Bearer' || !token) {
    throw new HttpError(401, 'Tienes que iniciar sesión');
  }

  req.userId = verifySessionToken(token).sub;
  next();
}
