import pg from 'pg';
import 'dotenv/config';

const { Pool, types } = pg;

// Sin esto, pg convierte las fechas a Date y la zona horaria puede cambiar el día.
const DATE_OID = 1082;
types.setTypeParser(DATE_OID, (value) => value);

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
