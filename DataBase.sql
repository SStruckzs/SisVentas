
-- Base de datos Mueble Gestión (8 tablas)
CREATE DATABASE IF NOT EXISTS mueble_gestion CHARACTER SET utf8mb4;
USE mueble_gestion;

CREATE TABLE roles (id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(30) NOT NULL UNIQUE);
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(80) NOT NULL, correo VARCHAR(100) NOT NULL UNIQUE,
  contrasena VARCHAR(100) NOT NULL, id_rol INT NOT NULL, FOREIGN KEY (id_rol) REFERENCES roles(id));
CREATE TABLE productos (
  id INT AUTO_INCREMENT PRIMARY KEY, codigo VARCHAR(20) NOT NULL UNIQUE, nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10,2) NOT NULL CHECK (precio > 0), existencia INT NOT NULL DEFAULT 0 CHECK (existencia >= 0));
CREATE TABLE clientes (id INT AUTO_INCREMENT PRIMARY KEY, nombre VARCHAR(80) NOT NULL, telefono VARCHAR(20) NOT NULL, direccion VARCHAR(150));
CREATE TABLE ventas (
  id INT AUTO_INCREMENT PRIMARY KEY, id_cliente INT NOT NULL, id_usuario INT NOT NULL, fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  total DECIMAL(10,2) NOT NULL, pagado DECIMAL(10,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (id_cliente) REFERENCES clientes(id), FOREIGN KEY (id_usuario) REFERENCES usuarios(id));
CREATE TABLE detalle_ventas (
  id INT AUTO_INCREMENT PRIMARY KEY, id_venta INT NOT NULL, id_producto INT NOT NULL, cantidad INT NOT NULL, precio DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (id_venta) REFERENCES ventas(id), FOREIGN KEY (id_producto) REFERENCES productos(id));
CREATE TABLE pagos (
  id INT AUTO_INCREMENT PRIMARY KEY, id_venta INT NOT NULL, monto DECIMAL(10,2) NOT NULL, fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_venta) REFERENCES ventas(id));
CREATE TABLE entregas (
  id INT AUTO_INCREMENT PRIMARY KEY, id_venta INT NOT NULL, id_repartidor INT NOT NULL, direccion VARCHAR(150) NOT NULL,
  fecha DATETIME NOT NULL, estado VARCHAR(20) NOT NULL DEFAULT 'Pendiente',
  FOREIGN KEY (id_venta) REFERENCES ventas(id), FOREIGN KEY (id_repartidor) REFERENCES usuarios(id));

-- Datos de prueba (contraseña de todos los usuarios: 123456)
INSERT INTO roles (nombre) VALUES ('Administrador'), ('Vendedor'), ('Almacén'), ('Repartidor');
INSERT INTO usuarios (nombre, correo, contrasena, id_rol) VALUES
 ('Administrador', 'admin@mueble.com', '$2a$10$WEeuroue0axPVYqDcYciQeu4nGVPz.Mfuph5kPOcbSDnrJuJBpcyO', 1),
 ('Vendedor', 'vendedor@mueble.com', '$2a$10$WEeuroue0axPVYqDcYciQeu4nGVPz.Mfuph5kPOcbSDnrJuJBpcyO', 2),
 ('Almacenista', 'almacen@mueble.com', '$2a$10$WEeuroue0axPVYqDcYciQeu4nGVPz.Mfuph5kPOcbSDnrJuJBpcyO', 3),
 ('Repartidor', 'repartidor@mueble.com', '$2a$10$WEeuroue0axPVYqDcYciQeu4nGVPz.Mfuph5kPOcbSDnrJuJBpcyO', 4);
INSERT INTO productos (codigo, nombre, precio, existencia) VALUES
 ('SAL-001', 'Sala 3-2-1 Milán gris', 12500, 4), ('COM-001', 'Comedor 6 sillas Roma', 9800, 3),
 ('REC-001', 'Recámara matrimonial Oslo', 11300, 1),
 ('COL-001', 'Colchón King Confort', 7900, 6),
 ('MES-001', 'Mesa de centro Lira', 2100, 2);
INSERT INTO clientes (nombre, telefono, direccion) VALUES
 ('María López', '7716000000', 'Calle Hidalgo 12'),
 ('Carlos Ruiz', '7716111111', 'Col. Centro 8');
