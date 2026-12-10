const db = require('../configuracion/db');

exports.listar = async (req, res) => {
  const [filas] = await db.query(
    `SELECT v.id, v.fecha, c.nombre AS cliente, v.total, v.pagado, (v.total - v.pagado) AS saldo
     FROM ventas v JOIN clientes c ON c.id = v.id_cliente ORDER BY v.id DESC`);
  res.json(filas);
};

// Crea una venta: calcula el total, descuenta existencia y guarda el anticipo.
// Todo va en una "transacción": si algo falla, no se guarda nada.
exports.crear = async (req, res) => {
  const { id_cliente, productos, anticipo = 0 } = req.body;
  if (!id_cliente || !productos || !productos.length)
    return res.status(400).json({ error: 'Elige un cliente y agrega al menos un mueble' });
  const con = await db.getConnection();
  try {
    await con.beginTransaction();
    let total = 0;
    const lineas = [];
    for (const item of productos) {
      const [f] = await con.query('SELECT nombre, precio, existencia FROM productos WHERE id = ? FOR UPDATE', [item.id]);
      if (!f.length || !(item.cantidad >= 1)) throw new Error('Producto o cantidad no válidos');
      if (f[0].existencia < item.cantidad) throw new Error('No hay existencia suficiente de ' + f[0].nombre);
      total += f[0].precio * item.cantidad;
      lineas.push([item.id, item.cantidad, f[0].precio]);
    }
    if (anticipo < 0 || anticipo > total) throw new Error('El anticipo no es válido');
    const [venta] = await con.query('INSERT INTO ventas (id_cliente, id_usuario, total, pagado) VALUES (?,?,?,?)',
      [id_cliente, req.session.usuario.id, total, anticipo]);
    for (const [idProducto, cantidad, precio] of lineas) {
      await con.query('INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio) VALUES (?,?,?,?)', [venta.insertId, idProducto, cantidad, precio]);
      await con.query('UPDATE productos SET existencia = existencia - ? WHERE id = ?', [cantidad, idProducto]);
    }
    if (anticipo > 0) await con.query('INSERT INTO pagos (id_venta, monto) VALUES (?,?)', [venta.insertId, anticipo]);
    await con.commit();
    res.json({ id: venta.insertId, total, saldo: total - anticipo });
  } catch (e) {
    await con.rollback();
    res.status(400).json({ error: e.message });
  } finally {
    con.release();
  }
};

// Registra un abono y actualiza lo pagado
exports.abonar = async (req, res) => {
  const monto = Number(req.body.monto);
  const [f] = await db.query('SELECT total, pagado FROM ventas WHERE id = ?', [req.params.id]);
  if (!f.length) return res.status(404).json({ error: 'Venta no encontrada' });
  const saldo = f[0].total - f[0].pagado;
  if (!(monto > 0)) return res.status(400).json({ error: 'Monto no válido' });
  if (monto > saldo) return res.status(400).json({ error: 'El abono es mayor al saldo' });
  await db.query('INSERT INTO pagos (id_venta, monto) VALUES (?,?)', [req.params.id, monto]);
  await db.query('UPDATE ventas SET pagado = pagado + ? WHERE id = ?', [monto, req.params.id]);
  res.json({ saldo: saldo - monto });
};
