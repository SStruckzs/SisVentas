
// Aquí se conecta cada dirección (URL) con su función y se define quién puede usarla
const router = require('express').Router();
const auth = require('../controladores/auth');
const productos = require('../controladores/productos');
const clientes = require('../controladores/clientes');
const ventas = require('../controladores/ventas');
const entregas = require('../controladores/entregas');

// Para que los errores de funciones async lleguen al manejador de errores
const atrapar = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

// Exige haber iniciado sesión
const entrar = (req, res, next) => req.session.usuario ? next() : res.status(401).json({ error: 'Inicia sesión' });

// Exige que el rol del usuario esté en la lista
const solo = (...roles) => (req, res, next) =>
  roles.includes(req.session.usuario.rol) ? next() : res.status(403).json({ error: 'No tienes permiso' });

router.post('/login', atrapar(auth.login));
router.get('/yo', entrar, auth.yo);
router.post('/salir', auth.salir);

router.get('/productos', entrar, atrapar(productos.listar));
router.post('/productos', entrar, solo('Administrador', 'Almacén'), atrapar(productos.crear));
router.put('/productos/:id', entrar, solo('Administrador', 'Almacén'), atrapar(productos.cambiarExistencia));

router.get('/clientes', entrar, solo('Administrador', 'Vendedor'), atrapar(clientes.listar));
router.post('/clientes', entrar, solo('Administrador', 'Vendedor'), atrapar(clientes.crear));

router.get('/ventas', entrar, solo('Administrador', 'Vendedor'), atrapar(ventas.listar));
router.post('/ventas', entrar, solo('Administrador', 'Vendedor'), atrapar(ventas.crear));
router.post('/ventas/:id/pagos', entrar, solo('Administrador', 'Vendedor'), atrapar(ventas.abonar));

router.get('/repartidores', entrar, solo('Administrador'), atrapar(entregas.repartidores));
router.get('/entregas', entrar, solo('Administrador', 'Repartidor'), atrapar(entregas.listar));
router.post('/entregas', entrar, solo('Administrador'), atrapar(entregas.crear));
router.put('/entregas/:id/entregada', entrar, solo('Administrador', 'Repartidor'), atrapar(entregas.marcarEntregada));

module.exports = router;
