const bcrypt = require('bcryptjs');
const db = require('../configuracion/db');

exports.login = async (req, res) => {
  const { correo, contrasena } = req.body;
  const [filas] = await db.query(
    'SELECT u.id, u.nombre, u.contrasena, r.nombre AS rol FROM usuarios u JOIN roles r ON r.id = u.id_rol WHERE u.correo = ?', [correo]);
  // La contraseña se compara contra el hash guardado (nunca se guarda en texto normal)
  if (!filas.length || !bcrypt.compareSync(contrasena || '', filas[0].contrasena))
    return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
  req.session.usuario = { id: filas[0].id, nombre: filas[0].nombre, rol: filas[0].rol };
  res.json(req.session.usuario);
};
exports.yo = (req, res) => res.json(req.session.usuario);
exports.salir = (req, res) => req.session.destroy(() => res.json({ ok: true }));
