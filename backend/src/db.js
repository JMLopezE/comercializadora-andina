// Conexión a MySQL con pool de conexiones (mysql2).
// El pool reutiliza conexiones en lugar de abrir una por petición,
// lo que mejora el rendimiento de la API bajo varias solicitudes.
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'andina_db',
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
});

// Verifica la conexión al arrancar el servidor
export async function probarConexion() {
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
}
