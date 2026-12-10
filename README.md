# Mueble Gestión (versión sencilla)
Sistema web con Node.js + Express + MySQL.

## Cómo ejecutarlo
1. Instala Node.js y MySQL (o XAMPP para MySQL).
2. Importa `base_de_datos/mueble_gestion.sql` (phpMyAdmin o `mysql -u root < base_de_datos/mueble_gestion.sql`).
3. Revisa `.env` (usuario y contraseña de MySQL).
4. En la carpeta del proyecto: `npm install` y luego `npm start`.
5. Abre http://localhost:3000

## Usuarios de prueba (contraseña 123456)
| Correo | Rol | Puede |
|---|---|---|
| admin@mueble.com | Administrador | Todo |
| vendedor@mueble.com | Vendedor | Productos (ver), clientes, ventas y abonos |
| almacen@mueble.com | Almacén | Productos y existencias |
| repartidor@mueble.com | Repartidor | Ver y marcar sus entregas |

## Estructura
`servidor.js` arranca la app · `rutas/` URLs y permisos · `controladores/` lógica · `configuracion/` conexión a MySQL · `base_de_datos/` script SQL · `publico/` pantallas.
