-- Tablas para la seccion de Blog.
-- El servidor las crea solo al arrancar (config/initDb.js), este archivo queda como referencia
-- o para correrlo a mano en la base de datos.

CREATE TABLE IF NOT EXISTS `blog_posts` (
  `post_id` int unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(150) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `content` text NOT NULL,
  `cover_img_url` varchar(255) DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`post_id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `blog_images` (
  `image_id` int unsigned NOT NULL AUTO_INCREMENT,
  `post_id` int unsigned NOT NULL,
  `img_url` varchar(255) NOT NULL,
  `position` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`image_id`),
  KEY `fk_blog_images_posts` (`post_id`),
  CONSTRAINT `fk_blog_images_posts` FOREIGN KEY (`post_id`) REFERENCES `blog_posts` (`post_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
