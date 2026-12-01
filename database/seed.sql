-- ============================================================================
-- Red Solidaria - Datos iniciales de ejemplo
-- ============================================================================

USE `red_solidaria`;

INSERT INTO `donaciones` (`tipo_prenda`, `talla`, `cantidad`, `estado_prenda`, `descripcion`, `estado_seguimiento`) VALUES
  ('Playeras', 'M, L', 12, 'Buen estado', 'Playeras de algodón en colores blanco y azul marino, limpias y listas para entregar.', 'Disponible'),
  ('Chamarras', 'M, G', 5, 'Como nueva', 'Chamarras acolchadas para temporada de frío en excelente estado.', 'Disponible'),
  ('Suéteres', 'S, M, L', 8, 'Buen estado', 'Suéteres tejidos de punto en tonos neutros, ideales para invierno.', 'Disponible'),
  ('Chamarras', 'G', 5, 'Buen estado', 'Lote de chamarras deportivas solicitadas para brigada comunitaria.', 'Solicitada'),
  ('Suéteres', 'M, L', 8, 'Como nueva', 'Suéteres abrigadores en proceso de coordinación para entrega.', 'En proceso'),
  ('Pantalones', 'M', 6, 'Buen estado', 'Pantalones de mezclilla en buen estado entregados a organización local.', 'Entregada');

INSERT INTO `solicitudes` (`donacion_id`, `organizacion`, `cantidad_solicitada`, `comentarios`) VALUES
  (4, 'Fundación Abrigo Morelia', 5, 'Recolección programada para esta semana.'),
  (5, 'Casa Hogar Esperanza', 8, 'En coordinación de entrega con voluntariado.'),
  (6, 'Centro Comunitario Vasco de Quiroga', 6, 'Entrega confirmada y distribuida.');
