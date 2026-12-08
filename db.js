import pg from 'pg';
import 'dotenv/config';

const { Pool, types } = pg;

// Las columnas DATE se devuelven como texto (YYYY-MM-DD): convertirlas a Date
// las desplaza según la zona horaria del servidor y cambia el día.
const DATE_OID = 1082;
types.setTypeParser(DATE_OID, (value) => value);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
