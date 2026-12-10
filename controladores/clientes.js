const db = require('../configuracion/db');

exports.listar = async (req, res) => {
  const [filas] = await db.query('SELECT * FROM clientes ORDER BY nombre');
  res.json(filas);
};

exports.crear = async (req, res) => {
  const { nombre, telefono, direccion } = req.body;
  if (!nombre || !telefono) return res.status(400).json({ error: 'Nombre y teléfono son obligatorios' });
  await db.query('INSERT INTO clientes (nombre, telefono, direccion) VALUES (?,?,?)', [nombre, telefono, direccion || '']);
  res.json({ ok: true });
};
