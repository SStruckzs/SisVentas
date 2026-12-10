// Lógica de la pantalla (JavaScript sencillo, sin librerías)
const MENU = {
  Administrador: ['Productos', 'Clientes', 'Ventas', 'Entregas'],
  Vendedor: ['Productos', 'Clientes', 'Ventas'],
  'Almacén': ['Productos'],
  Repartidor: ['Entregas']
};
let yo = null;        // usuario que inició sesión
let carrito = [];     // muebles de la venta actual
let listaProductos = [];

const $ = id => document.getElementById(id);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dinero = n => '$' + Number(n).toLocaleString('es-MX', { minimumFractionDigits: 2 });

// Llama al servidor y devuelve la respuesta (o lanza el error)
async function api(url, metodo = 'GET', datos) {
  const r = await fetch('/api' + url, { method: metodo, headers: { 'Content-Type': 'application/json' }, body: datos ? JSON.stringify(datos) : undefined });
  const d = await r.json();
  if (!r.ok) throw new Error(d.error);
  return d;
}
const intentar = f => f().catch(e => alert(e.message));

function entrar() {
  intentar(async () => { yo = await api('/login', 'POST', { correo: $('correo').value, contrasena: $('clave').value }); iniciar(); });
}
function salir() { api('/salir', 'POST').then(() => location.reload()); }
function iniciar() {
  $('login').hidden = true; $('app').hidden = false;
  $('quien').textContent = yo.nombre + ' (' + yo.rol + ')';
  $('menu').innerHTML = MENU[yo.rol].map(m => `<button onclick="ir('${m}')">${m}</button>`).join('');
  ir(MENU[yo.rol][0]);
}
function ir(seccion) {
  const pantallas = { Productos: verProductos, Clientes: verClientes, Ventas: verVentas, Entregas: verEntregas };
  intentar(pantallas[seccion]);
}

// ---------- PRODUCTOS ----------
async function verProductos() {
  const lista = await api('/productos');
  const puede = ['Administrador', 'Almacén'].includes(yo.rol);
  $('contenido').innerHTML = '<h2>Productos</h2>' + (puede ? `
    <div class="form"><input id="pc" placeholder="Código"><input id="pn" placeholder="Nombre">
    <input id="pp" type="number" placeholder="Precio"><input id="pe" type="number" placeholder="Existencia">
    <button onclick="guardarProducto()">Agregar</button></div>` : '') +
    '<table><tr><th>Código</th><th>Nombre</th><th>Precio</th><th>Existencia</th><th>Estado</th><th></th></tr>' +
    lista.map(p => `<tr><td>${esc(p.codigo)}</td><td>${esc(p.nombre)}</td><td>${dinero(p.precio)}</td><td>${p.existencia}</td>
      <td>${p.existencia == 0 ? 'Agotado' : p.existencia <= 2 ? 'Pocas piezas' : 'Disponible'}</td>
      <td>${puede ? `<button onclick="cambiarExistencia(${p.id})">Cambiar existencia</button>` : ''}</td></tr>`).join('') + '</table>';
}
function guardarProducto() {
  intentar(async () => {
    await api('/productos', 'POST', { codigo: $('pc').value, nombre: $('pn').value, precio: +$('pp').value, existencia: +$('pe').value });
    verProductos();
  });
}
function cambiarExistencia(id) {
  const n = prompt('Nueva existencia:');
  if (n !== null) intentar(async () => { await api('/productos/' + id, 'PUT', { existencia: +n }); verProductos(); });
}

// ---------- CLIENTES ----------
async function verClientes() {
  const lista = await api('/clientes');
  $('contenido').innerHTML = `<h2>Clientes</h2>
    <div class="form"><input id="cn" placeholder="Nombre"><input id="ct" placeholder="Teléfono"><input id="cd" placeholder="Dirección">
    <button onclick="guardarCliente()">Agregar</button></div>
    <table><tr><th>Nombre</th><th>Teléfono</th><th>Dirección</th></tr>` +
    lista.map(c => `<tr><td>${esc(c.nombre)}</td><td>${esc(c.telefono)}</td><td>${esc(c.direccion)}</td></tr>`).join('') + '</table>';
}
function guardarCliente() {
  intentar(async () => {
    await api('/clientes', 'POST', { nombre: $('cn').value, telefono: $('ct').value, direccion: $('cd').value });
    verClientes();
  });
}

// ---------- VENTAS ----------
async function verVentas() {
  const [clientes, productos, ventas] = await Promise.all([api('/clientes'), api('/productos'), api('/ventas')]);
  listaProductos = productos; carrito = [];
  $('contenido').innerHTML = `<h2>Nueva venta</h2><div class="form">
    Cliente: <select id="vc">${clientes.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select><br>
    <select id="vp">${productos.map(p => `<option value="${p.id}">${esc(p.nombre)} (${dinero(p.precio)}, quedan ${p.existencia})</option>`).join('')}</select>
    <input id="vq" type="number" value="1" min="1" style="width:60px"><button onclick="agregarAlCarrito()">Agregar</button>
    <div id="carrito"></div>
    Anticipo: <input id="va" type="number" value="0"><button onclick="guardarVenta()">Guardar venta</button></div>
    <h2>Ventas</h2><table><tr><th>Folio</th><th>Fecha</th><th>Cliente</th><th>Total</th><th>Pagado</th><th>Saldo</th><th></th></tr>` +
    ventas.map(v => `<tr><td>${v.id}</td><td>${new Date(v.fecha).toLocaleDateString('es-MX')}</td><td>${esc(v.cliente)}</td><td>${dinero(v.total)}</td>
      <td>${dinero(v.pagado)}</td><td>${dinero(v.saldo)}</td><td>${v.saldo > 0 ? `<button onclick="abonar(${v.id})">Abonar</button>` : 'Pagada'}</td></tr>`).join('') + '</table>';
  mostrarCarrito();
}
function agregarAlCarrito() {
  carrito.push({ id: +$('vp').value, cantidad: +$('vq').value });
  mostrarCarrito();
}
function mostrarCarrito() {
  let total = 0;
  const filas = carrito.map(i => {
    const p = listaProductos.find(x => x.id === i.id);
    total += p.precio * i.cantidad;
    return `<li>${esc(p.nombre)} x ${i.cantidad} = ${dinero(p.precio * i.cantidad)}</li>`;
  }).join('');
  $('carrito').innerHTML = `<ul>${filas}</ul><b>Total: ${dinero(total)}</b><br>`;
}
function guardarVenta() {
  intentar(async () => {
    const r = await api('/ventas', 'POST', { id_cliente: +$('vc').value, productos: carrito, anticipo: +$('va').value || 0 });
    alert('Venta registrada. Saldo: ' + dinero(r.saldo));
    verVentas();
  });
}
function abonar(id) {
  const m = prompt('Monto del abono:');
  if (m) intentar(async () => { await api('/ventas/' + id + '/pagos', 'POST', { monto: +m }); verVentas(); });
}

// ---------- ENTREGAS ----------
async function verEntregas() {
  const entregas = await api('/entregas');
  let formulario = '';
  if (yo.rol === 'Administrador') {
    const [ventas, repartidores] = await Promise.all([api('/ventas'), api('/repartidores')]);
    formulario = `<div class="form">Venta: <select id="ev">${ventas.map(v => `<option value="${v.id}">Folio ${v.id} - ${esc(v.cliente)}</option>`).join('')}</select>
      Repartidor: <select id="er">${repartidores.map(r => `<option value="${r.id}">${esc(r.nombre)}</option>`).join('')}</select><br>
      <input id="ed" placeholder="Dirección" size="30"><input id="ef" type="datetime-local">
      <button onclick="guardarEntrega()">Programar</button></div>`;
  }
  $('contenido').innerHTML = '<h2>Entregas</h2>' + formulario +
    '<table><tr><th>Folio</th><th>Repartidor</th><th>Dirección</th><th>Fecha</th><th>Estado</th><th></th></tr>' +
    entregas.map(e => `<tr><td>${e.id_venta}</td><td>${esc(e.repartidor)}</td><td>${esc(e.direccion)}</td>
      <td>${new Date(e.fecha).toLocaleString('es-MX')}</td><td>${e.estado}</td>
      <td>${e.estado === 'Pendiente' ? `<button onclick="entregada(${e.id})">Marcar entregada</button>` : ''}</td></tr>`).join('') + '</table>';
}
function guardarEntrega() {
  intentar(async () => {
    await api('/entregas', 'POST', { id_venta: +$('ev').value, id_repartidor: +$('er').value, direccion: $('ed').value, fecha: $('ef').value.replace('T', ' ') + ':00' });
    verEntregas();
  });
}
function entregada(id) { intentar(async () => { await api('/entregas/' + id + '/entregada', 'PUT'); verEntregas(); }); }

// Si ya había sesión abierta, entra directo
api('/yo').then(u => { yo = u; iniciar(); }).catch(() => {});
