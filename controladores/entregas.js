const db = require('../configuracion/db');

exports.repartidores = async (req, res) => {
  const [filas] = await db.query(
    "SELECT u.id, u.nombre FROM usuarios u JOIN roles r ON r.id = u.id_rol WHERE r.nombre = 'Repartidor'");
  res.json(filas);
};

// El administrador ve todas; el repartidor solo las suyas
exports.listar = async (req, res) => {
  const sql = `SELECT e.id, e.id_venta, u.nombre AS repartidor, e.direccion, e.fecha, e.estado
               FROM entregas e JOIN usuarios u ON u.id = e.id_repartidor`;
  const u = req.session.usuario;
  const [filas] = u.rol === 'Repartidor'
    ? await db.query(sql + ' WHERE e.id_repartidor = ? ORDER BY e.fecha', [u.id])
    : await db.query(sql + ' ORDER BY e.fecha');
  res.json(filas);
};

exports.crear = async (req, res) => {
  const { id_venta, id_repartidor, direccion, fecha } = req.body;
  if (!id_venta || !id_repartidor || !direccion || !fecha)
    return res.status(400).json({ error: 'Completa todos los campos' });
  // Evita que un repartidor tenga dos entregas a la misma hora
  const [ocupado] = await db.query("SELECT id FROM entregas WHERE id_repartidor = ? AND fecha = ? AND estado = 'Pendiente'", [id_repartidor, fecha]);
  if (ocupado.length) return res.status(400).json({ error: 'El repartidor ya tiene otra entrega a esa hora' });
  await db.query('INSERT INTO entregas (id_venta, id_repartidor, direccion, fecha) VALUES (?,?,?,?)', [id_venta, id_repartidor, direccion, fecha]);
  res.json({ ok: true });
};

exports.marcarEntregada = async (req, res) => {
  const u = req.session.usuario;
  const [f] = await db.query('SELECT id_repartidor FROM entregas WHERE id = ?', [req.params.id]);
  if (!f.length) return res.status(404).json({ error: 'Entrega no encontrada' });
  if (u.rol === 'Repartidor' && f[0].id_repartidor !== u.id) return res.status(403).json({ error: 'Esa entrega no es tuya' });
  await db.query("UPDATE entregas SET estado = 'Entregada' WHERE id = ?", [req.params.id]);
  res.json({ ok: true });
};
