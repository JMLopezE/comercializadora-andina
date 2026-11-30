-- =============================================================
-- Comercializadora Andina S.A.S. - Esquema de base de datos
-- Actividad 4 - Electiva: Desarrollo de Aplicaciones Web
-- Motor: MySQL. Ejecutar con: mysql -u root -p < schema.sql
-- =============================================================

CREATE DATABASE IF NOT EXISTS andina_db
  DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE andina_db;

-- Tabla de usuarios del sistema (administrador / vendedor)
CREATE TABLE IF NOT EXISTS usuarios (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(100) NOT NULL,
  correo        VARCHAR(100) NOT NULL UNIQUE,
  contrasena    VARCHAR(255) NOT NULL,
  rol           ENUM('administrador', 'vendedor') NOT NULL DEFAULT 'vendedor',
  estado        TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

-- Categorías de productos (papelería y útiles escolares)
CREATE TABLE IF NOT EXISTS categorias (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(80) NOT NULL,
  descripcion VARCHAR(255)
) ENGINE=InnoDB;

-- Catálogo de productos con existencias y nivel mínimo
CREATE TABLE IF NOT EXISTS productos (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(120) NOT NULL,
  descripcion   VARCHAR(255),
  categoria_id  INT NOT NULL,
  precio        DECIMAL(12,2) NOT NULL,
  existencias   INT NOT NULL DEFAULT 0,
  nivel_minimo  INT NOT NULL DEFAULT 10,
  estado        TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_productos_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
) ENGINE=InnoDB;

-- Clientes frecuentes de la comercializadora
CREATE TABLE IF NOT EXISTS clientes (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(120) NOT NULL,
  telefono  VARCHAR(30),
  correo    VARCHAR(100),
  direccion VARCHAR(150)
) ENGINE=InnoDB;

-- Pedidos: cabecera con estado y total
CREATE TABLE IF NOT EXISTS pedidos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id  INT NOT NULL,
  fecha       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  estado      ENUM('recibido','en_preparacion','despachado','entregado','cancelado')
              NOT NULL DEFAULT 'recibido',
  total       DECIMAL(14,2) NOT NULL DEFAULT 0,
  CONSTRAINT fk_pedidos_cliente
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
) ENGINE=InnoDB;

-- Detalle de cada pedido (productos y cantidades)
CREATE TABLE IF NOT EXISTS detalle_pedido (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id       INT NOT NULL,
  producto_id     INT NOT NULL,
  cantidad        INT NOT NULL,
  precio_unitario DECIMAL(12,2) NOT NULL,
  subtotal        DECIMAL(14,2) NOT NULL,
  CONSTRAINT fk_detalle_pedido
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  CONSTRAINT fk_detalle_producto
    FOREIGN KEY (producto_id) REFERENCES productos(id)
) ENGINE=InnoDB;

-- Movimientos de inventario (entradas y salidas con trazabilidad)
CREATE TABLE IF NOT EXISTS movimientos_inventario (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  producto_id  INT NOT NULL,
  tipo         ENUM('entrada','salida') NOT NULL,
  cantidad     INT NOT NULL,
  motivo       VARCHAR(150),
  usuario_id   INT NOT NULL,
  fecha        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_mov_producto
    FOREIGN KEY (producto_id) REFERENCES productos(id),
  CONSTRAINT fk_mov_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB;

-- ---------------- Datos iniciales de demostración ----------------
-- Clave de ambos usuarios de prueba: andina2026
INSERT INTO usuarios (nombre, correo, contrasena, rol) VALUES
  ('Administrador Andina', 'admin@andina.com', '$2b$10$/6XiWl3lxCZp0wgRFDftyeYXvZd6NQMf9YfX6ylChfHiq0YN.aoq.', 'administrador'),
  ('Vendedor Andina', 'vendedor@andina.com', '$2b$10$/6XiWl3lxCZp0wgRFDftyeYXvZd6NQMf9YfX6ylChfHiq0YN.aoq.', 'vendedor');

INSERT INTO categorias (nombre, descripcion) VALUES
  ('Escritura', 'Lápices, bolígrafos, marcadores y correctores'),
  ('Papelería', 'Hojas, cuadernos, carpetas y block de notas'),
  ('Arte', 'Colores, acuarelas, pinceles y cartulinas'),
  ('Oficina', 'Grapadoras, cintas, pegantes y organizadores');

INSERT INTO productos (nombre, descripcion, categoria_id, precio, existencias, nivel_minimo) VALUES
  ('Cuaderno universitario 100 hojas', 'Cuadriculado, tapa dura', 2, 12500, 48, 10),
  ('Bolígrafo azul punta fina', 'Tinta de secado rápido', 1, 2500, 8, 15),
  ('Lápiz grafito HB', 'Caja por unidad, mina resistente', 1, 1500, 60, 20),
  ('Block hojas blancas carta', 'Paquete x 100 hojas', 2, 9800, 32, 10),
  ('Colores caja x 12', 'Lápices de color madera suave', 3, 15900, 5, 10),
  ('Carpeta carta con gancho', 'Polipropileno, varios colores', 2, 4200, 27, 10),
  ('Pegante en barra 40 g', 'No tóxico, lavable', 4, 6800, 18, 8),
  ('Marcador permanentes negro', 'Punta redonda', 1, 3900, 9, 12);

INSERT INTO clientes (nombre, telefono, correo, direccion) VALUES
  ('Distribuciones La 14', '3001112233', 'compras@la14.example', 'Bogotá'),
  ('Mercado San Miguel', '3004445566', 'pedidos@sanmiguel.example', 'Bogotá'),
  ('Abarrotes El Parque', '3007778899', 'contacto@elparque.example', 'Bogotá');

INSERT INTO pedidos (cliente_id, estado, total) VALUES
  (1, 'en_preparacion', 625000),
  (2, 'recibido', 142500),
  (3, 'entregado', 344000);

INSERT INTO detalle_pedido (pedido_id, producto_id, cantidad, precio_unitario, subtotal) VALUES
  (1, 1, 50, 12500, 625000),
  (2, 3, 95, 1500, 142500),
  (3, 2, 40, 2500, 100000),
  (3, 8, 20, 3900, 78000),
  (3, 4, 10, 9800, 98000),
  (3, 7, 10, 6800, 68000);
-- Nota: los totales de los pedidos nuevos se calculan en el backend;
-- estos valores corresponden a la carga inicial de demostración.

INSERT INTO movimientos_inventario (producto_id, tipo, cantidad, motivo, usuario_id) VALUES
  (1, 'entrada', 48, 'Carga inicial de inventario', 1),
  (2, 'salida', 12, 'Ventas de la semana', 2),
  (5, 'salida', 5, 'Ventas de la semana', 2);
