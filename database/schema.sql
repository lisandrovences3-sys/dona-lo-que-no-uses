-- ============================================================================
-- Red Solidaria - Esquema de Base de Datos MySQL
-- Proyecto Integrador · Universidad Tecnológica de Morelia · 2026
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `red_solidaria`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `red_solidaria`;

CREATE TABLE IF NOT EXISTS `donaciones` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tipo_prenda` VARCHAR(80) NOT NULL,
  `talla` VARCHAR(40) NOT NULL,
  `cantidad` INT UNSIGNED NOT NULL DEFAULT 1,
  `estado_prenda` VARCHAR(50) NOT NULL,
  `descripcion` TEXT NULL,
  `estado_seguimiento` ENUM('Disponible', 'Solicitada', 'En proceso', 'Entregada') NOT NULL DEFAULT 'Disponible',
  `fecha_registro` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `fecha_actualizacion` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_tipo_prenda` (`tipo_prenda`),
  INDEX `idx_talla` (`talla`),
  INDEX `idx_estado_seguimiento` (`estado_seguimiento`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `solicitudes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `donacion_id` INT UNSIGNED NOT NULL,
  `organizacion` VARCHAR(120) NOT NULL,
  `cantidad_solicitada` INT UNSIGNED NOT NULL,
  `comentarios` TEXT NULL,
  `fecha_solicitud` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  INDEX `idx_donacion_id` (`donacion_id`),
  CONSTRAINT `fk_solicitudes_donacion`
    FOREIGN KEY (`donacion_id`) REFERENCES `donaciones` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
