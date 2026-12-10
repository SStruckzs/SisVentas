const db = require('../configuracion/db');

exports.listar = async (req, res) => {
  const [filas] = await db.query('SELECT * FROM productos ORDER BY nombre');
  res.json(filas);
};

exports.crear = async (req, res) => {
  const { codigo, nombre, precio, existencia } = req.body;
  if (!codigo || !nombre || !(precio > 0) || !(existencia >= 0))
    return res.status(400).json({ error: 'Revisa los datos: código, nombre, precio mayor a 0 y existencia' });
  try {
    await db.query('INSERT INTO productos (codigo, nombre, precio, existencia) VALUES (?,?,?,?)', [codigo, nombre, precio, existencia]);
    res.json({ ok: true });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Ese código ya existe' });
    throw e;
  }
};

exports.cambiarExistencia = async (req, res) => {
  const { existencia } = req.body;
  if (!(existencia >= 0)) return res.status(400).json({ error: 'La existencia no puede ser negativa' });
  await db.query('UPDATE productos SET existencia = ? WHERE id = ?', [existencia, req.params.id]);
  res.json({ ok: true });
};
