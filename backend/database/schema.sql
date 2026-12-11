CREATE DATABASE IF NOT EXISTS athar_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE athar_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(320) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin', 'editor') NOT NULL DEFAULT 'editor',
  status ENUM('active', 'disabled') NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sessions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_sessions_expiry (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(190) NOT NULL UNIQUE,
  eyebrow VARCHAR(255) NOT NULL DEFAULT '',
  summary TEXT NOT NULL,
  content MEDIUMTEXT NOT NULL,
  status ENUM('published', 'draft') NOT NULL DEFAULT 'draft',
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_pages_status_order (status, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS services (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(190) NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  description MEDIUMTEXT NOT NULL,
  image_url VARCHAR(2048) NOT NULL DEFAULT '',
  icon VARCHAR(100) NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  status ENUM('published', 'draft') NOT NULL DEFAULT 'draft',
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_services_status_order (status, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS partners (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(190) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  website_url VARCHAR(2048) NOT NULL DEFAULT '',
  logo_url VARCHAR(2048) NOT NULL DEFAULT '',
  status ENUM('published', 'draft') NOT NULL DEFAULT 'draft',
  sort_order INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_partners_status_order (status, sort_order)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS news (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(190) NOT NULL UNIQUE,
  excerpt TEXT NOT NULL,
  content MEDIUMTEXT NOT NULL,
  cover_url VARCHAR(2048) NOT NULL DEFAULT '',
  published_at DATETIME NOT NULL,
  status ENUM('published', 'draft') NOT NULL DEFAULT 'draft',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_news_status_date (status, published_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_messages (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(320) NOT NULL,
  phone VARCHAR(50) NOT NULL DEFAULT '',
  subject VARCHAR(500) NOT NULL,
  message TEXT NOT NULL,
  status ENUM('new', 'in_progress', 'closed') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_messages_status_date (status, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS site_settings (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(190) NOT NULL UNIQUE,
  setting_value TEXT NOT NULL,
  description VARCHAR(500) NOT NULL DEFAULT '',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS media (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  file_name VARCHAR(255) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(2048) NOT NULL,
  url VARCHAR(2048) NOT NULL,
  mime_type VARCHAR(150) NOT NULL,
  size_bytes BIGINT UNSIGNED NOT NULL,
  alt_text VARCHAR(500) NOT NULL DEFAULT '',
  caption VARCHAR(1000) NOT NULL DEFAULT '',
  uploaded_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_media_user FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

INSERT INTO site_settings (setting_key, setting_value, description) VALUES
('site_name', 'أثر', 'اسم الموقع'),
('tagline', 'نحوّل الحكاية إلى أثرٍ يُقتنى', 'الشعار النصي'),
('description', 'استوديو ثقافي يحوّل الفن والصور والقصص إلى منتجات فنية ملموسة، تحمل معناها إلى الحياة اليومية.', 'وصف الشركة'),
('email', 'hello@athar.art', 'البريد العام — حدّثه بالبريد الرسمي'),
('phone', '+966 11 000 0000', 'الهاتف العام — حدّثه بالرقم الرسمي'),
('location', 'الرياض، المملكة العربية السعودية', 'الموقع — حدّثه بالعنوان الرسمي'),
('instagram', '', 'رابط إنستغرام'),
('twitter', '', 'رابط منصة إكس')
ON DUPLICATE KEY UPDATE setting_key = VALUES(setting_key);

INSERT INTO pages (title, slug, eyebrow, summary, content, status, sort_order) VALUES
('عن أثر', 'about', 'حكايتنا', 'نرى في كل حكاية مادةً للجمال، وفي كل تفصيل ثقافي فرصةً لأثر جديد.', 'أثر شركة إبداعية تجمع البحث الثقافي بالتصميم والحرفة. نستلهم من الصورة والمكان والذاكرة، ثم نطوّرها إلى أعمال ومنتجات فنية قابلة للاقتناء والاستخدام.', 'published', 1),
('رؤيتنا', 'vision', 'ما نطمح إليه', 'أن تصبح الثقافة جزءًا حيًّا من تفاصيل الحياة اليومية.', 'نبني جسورًا بين الفنان والحرفي والجمهور، ونصنع منتجات تحمل قيمة جمالية وثقافية تدوم.', 'published', 2),
('رسالتنا', 'mission', 'كيف نعمل', 'نصمّم بفضول، وننتج بعناية، ونروي بصدق.', 'نوثّق القصة، ونطوّر فكرتها البصرية، ونختار المواد والحرف المناسبة، ثم نقدّمها في منتج أصيل ومعاصر.', 'published', 3)
ON DUPLICATE KEY UPDATE slug = VALUES(slug);

INSERT INTO services (title, slug, summary, description, image_url, icon, featured, status, sort_order) VALUES
('تطوير المنتجات الفنية', 'art-products', 'من الفكرة والقصة إلى قطعة فنية يمكن اقتناؤها ومشاركتها.', 'نبحث في مرجعية الفكرة، ونبني اتجاهها البصري، ونطوّر النماذج الأولية بالتعاون مع فنانين وحرفيين، حتى تصل إلى منتج نهائي متقن يحمل شخصية القصة ووظيفة القطعة.', '', 'shapes', TRUE, 'published', 1),
('الهدايا المؤسسية ذات المعنى', 'cultural-gifts', 'هدايا مصمّمة خصيصًا تعبّر عن هوية الجهة ومناسبتها وثقافتها.', 'نصمّم برامج هدايا مؤسسية تبدأ من المناسبة والجمهور، وتجمع بين الهوية والحكاية المحلية وجودة التنفيذ، مع خيارات للإصدارات المحدودة والتغليف وبطاقات السرد.', '', 'gift', TRUE, 'published', 2),
('تنسيق المساحات بالفن', 'art-spaces', 'أعمال وقطع منتقاة تضيف للمكان طبقة من المعنى والجمال.', 'نعمل مع المصممين والجهات على اختيار أو ابتكار أعمال فنية للمساحات العامة والمكاتب والضيافة، ونوازن بين السرد الثقافي ومقاسات المكان ومواده وإضاءته.', '', 'frame', TRUE, 'published', 3)
ON DUPLICATE KEY UPDATE slug = VALUES(slug);

INSERT INTO partners (name, slug, description, website_url, logo_url, status, sort_order) VALUES
('بيت الحرفة', 'craft-house', 'شراكة إنتاج مع حرفيين مستقلين وورش محلية.', '', '', 'published', 1),
('مدار الفنون', 'madar-arts', 'تعاون في البرامج الفنية والمعارض النوعية.', '', '', 'published', 2),
('مساحة سرد', 'sarad-space', 'شراكة بحثية لتوثيق القصص والصور الثقافية.', '', '', 'published', 3),
('استوديو مادة', 'madda-studio', 'تطوير مواد وتقنيات إنتاج أكثر استدامة.', '', '', 'published', 4)
ON DUPLICATE KEY UPDATE slug = VALUES(slug);

INSERT INTO news (title, slug, excerpt, content, cover_url, published_at, status, featured) VALUES
('إصدارات تحكي المكان', 'place-inspired-editions', 'مجموعة بحثية جديدة تنظر إلى تفاصيل العمارة والحرفة بوصفها بداية لمنتج معاصر.', 'بدأ فريق أثر العمل على سلسلة من الإصدارات المستوحاة من تفاصيل المكان؛ من ظلال الأقواس إلى نسيج الأبواب القديمة. تجمع كل مرحلة بين البحث الميداني والرسم والنمذجة، لتتحول الملاحظة الصغيرة إلى عمل فني متكامل.\n\nسنوثّق رحلة كل إصدار ونشارك قصص الأشخاص والمواد التي تقف خلفه.', '', '2026-11-18 10:00:00', 'published', TRUE),
('حين تصبح الهدية حكاية', 'a-gift-with-a-story', 'كيف نبني هدية مؤسسية تحافظ على معناها بعد انتهاء المناسبة؟', 'الهدية الجيدة لا تكتفي بحمل الشعار؛ بل تعبّر عن علاقة وقيمة ومناسبة. لذلك تبدأ عمليتنا بسؤال بسيط: ما الذي نريد أن يتذكره من يتلقاها؟\n\nمن هذا السؤال نختار الحرفة والمادة واللغة البصرية، ونصمّم تجربة كاملة تمتد من فتح العلبة إلى الاحتفاظ بالقطعة.', '', '2026-10-27 10:00:00', 'published', FALSE),
('من الورق إلى عملٍ يُلمس', 'paper-to-object', 'تجارب ملمسية في الاستوديو تستكشف حدود الورق ولونه وظلاله.', 'تخضع المواد في أثر لتجارب مستمرة. في هذه الجلسة استكشف الفريق طبقات الورق المصنوع يدويًا، وتفاعله مع الضوء والقص والتداخل.\n\nتساعدنا هذه التجارب على اكتشاف إمكانات جديدة للأسطح الفنية وبطاقات السرد والتغليف، مع تقليل الهدر وإعادة استخدام العينات.', '', '2026-09-12 10:00:00', 'published', FALSE)
ON DUPLICATE KEY UPDATE slug = VALUES(slug);
