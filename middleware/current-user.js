// Provisional hasta integrar el login con Google: todas las peticiones actúan como el usuario de prueba.
const TEST_USER_ID = '11111111-1111-1111-1111-111111111111';

export function currentUser(req, _res, next) {
  req.userId = TEST_USER_ID;
  next();
}
