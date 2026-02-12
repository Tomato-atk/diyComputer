-- 硬件相关表

-- 硬件分类表
CREATE TABLE IF NOT EXISTS hardware_category (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    category_name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 硬件信息表
CREATE TABLE IF NOT EXISTS hardware_info (
    hardware_id INT PRIMARY KEY AUTO_INCREMENT,
    category_id INT NOT NULL,
    brand VARCHAR(50) NOT NULL,
    model VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    parameters TEXT,
    compatible_specs TEXT,
    image_url VARCHAR(255),
    status ENUM('online', 'offline') DEFAULT 'online',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES hardware_category(category_id)
);

-- 硬件兼容规则表
CREATE TABLE IF NOT EXISTS hardware_compatibility_rule (
    rule_id INT PRIMARY KEY AUTO_INCREMENT,
    source_category_id INT NOT NULL,
    target_category_id INT NOT NULL,
    `condition` TEXT NOT NULL,  -- 关键修改：反引号包裹保留字condition
    description VARCHAR(255),
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (source_category_id) REFERENCES hardware_category(category_id),
    FOREIGN KEY (target_category_id) REFERENCES hardware_category(category_id)
);

-- 装配方案相关表

-- 方案表
CREATE TABLE IF NOT EXISTS assembly_plan (
    plan_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    plan_name VARCHAR(100) NOT NULL,
    description TEXT,
    total_price DECIMAL(10,2) NOT NULL,
    is_official BOOLEAN DEFAULT FALSE,
    is_recommended BOOLEAN DEFAULT FALSE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'approved',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 方案硬件关联表
CREATE TABLE IF NOT EXISTS plan_hardware (
    plan_hardware_id INT PRIMARY KEY AUTO_INCREMENT,
    plan_id INT NOT NULL,
    hardware_id INT NOT NULL,
    quantity INT DEFAULT 1,
    FOREIGN KEY (plan_id) REFERENCES assembly_plan(plan_id),
    FOREIGN KEY (hardware_id) REFERENCES hardware_info(hardware_id)
);

-- 方案标签表
CREATE TABLE IF NOT EXISTS plan_tag (
    tag_id INT PRIMARY KEY AUTO_INCREMENT,
    tag_name VARCHAR(50) NOT NULL UNIQUE,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 方案标签关联表
CREATE TABLE IF NOT EXISTS plan_tag_relation (
    plan_tag_relation_id INT PRIMARY KEY AUTO_INCREMENT,
    plan_id INT NOT NULL,
    tag_id INT NOT NULL,
    FOREIGN KEY (plan_id) REFERENCES assembly_plan(plan_id),
    FOREIGN KEY (tag_id) REFERENCES plan_tag(tag_id)
);

-- 用户相关表

-- 用户表
CREATE TABLE IF NOT EXISTS user (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    nickname VARCHAR(50),
    phone VARCHAR(20),
    email VARCHAR(100),
    status ENUM('active', 'disabled') DEFAULT 'active',
    registration_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_time TIMESTAMP
);

-- 收货地址表
CREATE TABLE IF NOT EXISTS shipping_address (
    address_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    receiver_name VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    province VARCHAR(50) NOT NULL,
    city VARCHAR(50) NOT NULL,
    district VARCHAR(50) NOT NULL,
    detail_address VARCHAR(255) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(user_id)
);

-- 订单相关表

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
    order_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    plan_id INT,
    total_price DECIMAL(10,2) NOT NULL,
    order_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status_id INT NOT NULL,
    shipping_address_id INT NOT NULL,
    payment_method VARCHAR(50),
    payment_time TIMESTAMP,
    delivery_time TIMESTAMP,
    completion_time TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(user_id),
    FOREIGN KEY (plan_id) REFERENCES assembly_plan(plan_id),
    FOREIGN KEY (shipping_address_id) REFERENCES shipping_address(address_id)
);

-- 订单硬件关联表
CREATE TABLE IF NOT EXISTS order_hardware (
    order_hardware_id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    hardware_id INT NOT NULL,
    quantity INT DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id),
    FOREIGN KEY (hardware_id) REFERENCES hardware_info(hardware_id)
);

-- 订单状态表
CREATE TABLE IF NOT EXISTS order_status (
    status_id INT PRIMARY KEY AUTO_INCREMENT,
    status_name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255)
);

-- 库存表
CREATE TABLE IF NOT EXISTS inventory (
    inventory_id INT PRIMARY KEY AUTO_INCREMENT,
    hardware_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    min_threshold INT DEFAULT 10,
    last_update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hardware_id) REFERENCES hardware_info(hardware_id)
);

-- 系统相关表

-- 管理员表
CREATE TABLE IF NOT EXISTS admin (
    admin_id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL,
    nickname VARCHAR(50),
    status ENUM('active', 'disabled') DEFAULT 'active',
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_login_time TIMESTAMP
);

-- 权限表
CREATE TABLE IF NOT EXISTS permission (
    permission_id INT PRIMARY KEY AUTO_INCREMENT,
    permission_name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 管理员权限关联表
CREATE TABLE IF NOT EXISTS admin_permission (
    admin_permission_id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    permission_id INT NOT NULL,
    FOREIGN KEY (admin_id) REFERENCES admin(admin_id),
    FOREIGN KEY (permission_id) REFERENCES permission(permission_id)
);

-- 公告表
CREATE TABLE IF NOT EXISTS announcement (
    announcement_id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    publish_time TIMESTAMP,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 系统日志表
CREATE TABLE IF NOT EXISTS system_log (
    log_id INT PRIMARY KEY AUTO_INCREMENT,
    operator VARCHAR(50),
    operation_type VARCHAR(50),
    operation_content TEXT,
    ip_address VARCHAR(50),
    operation_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 其他辅助表

-- 评价表
CREATE TABLE IF NOT EXISTS evaluation (
    evaluation_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    content TEXT,
    image_url VARCHAR(255),
    evaluation_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(user_id),
    FOREIGN KEY (order_id) REFERENCES orders(order_id)
);

-- 消息通知表
CREATE TABLE IF NOT EXISTS notification (
    notification_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type VARCHAR(50),
    title VARCHAR(100) NOT NULL,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(user_id)
);

-- 收藏表
CREATE TABLE IF NOT EXISTS collection (
    collection_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    plan_id INT NOT NULL,
    collect_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(user_id),
    FOREIGN KEY (plan_id) REFERENCES assembly_plan(plan_id)
);

-- 装配记录表
CREATE TABLE IF NOT EXISTS assembly_record (
    record_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    plan_id INT NOT NULL,
    assembly_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES user(user_id),
    FOREIGN KEY (plan_id) REFERENCES assembly_plan(plan_id)
);

-- 初始化数据

-- 硬件分类初始化
INSERT INTO hardware_category (category_name, description) VALUES
('CPU', '中央处理器'),
('主板', '计算机主板'),
('显卡', '图形处理器'),
('内存', '内存条'),
('硬盘', '存储设备'),
('电源', '电脑电源'),
('机箱', '电脑机箱');

-- 订单状态初始化
INSERT INTO order_status (status_name, description) VALUES
('待处理', '订单已提交，等待处理'),
('已备货', '硬件已准备就绪'),
('已装配', '电脑已装配完成'),
('已发货', '订单已发货'),
('已完成', '订单已完成'),
('已取消', '订单已取消');

-- 权限初始化
INSERT INTO permission (permission_name, description) VALUES
('hardware_manage', '硬件管理权限'),
('plan_manage', '方案管理权限'),
('user_manage', '用户管理权限'),
('order_manage', '订单管理权限'),
('system_setting', '系统设置权限');

-- 管理员初始化
INSERT INTO admin (username, password, nickname) VALUES
('admin', 'admin123', '超级管理员');

-- 管理员权限关联初始化
INSERT INTO admin_permission (admin_id, permission_id) VALUES
(1, 1),
(1, 2),
(1, 3),
(1, 4),
(1, 5);

-- 硬件信息初始化
INSERT INTO hardware_info (category_id, brand, model, price, stock, parameters, image_url, status) VALUES
-- CPU
(1, 'Intel', 'i5-12400F', 1299, 50, '10核心12线程，基础频率2.5GHz', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Intel%20i5-12400F%20CPU%20processor&image_size=square', 'online'),
(1, 'AMD', 'R5 5600X', 1399, 40, '6核心12线程，基础频率3.7GHz', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=AMD%20Ryzen%205%205600X%20CPU%20processor&image_size=square', 'online'),
-- 主板
(2, '华硕', 'B660M-K', 899, 30, 'LGA1700接口，支持12代CPU', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ASUS%20B660M-K%20motherboard&image_size=square', 'online'),
(2, '微星', 'B550M-A PRO', 799, 25, 'AM4接口，支持AMD Ryzen处理器', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=MSI%20B550M-A%20PRO%20motherboard&image_size=square', 'online'),
-- 显卡
(3, 'NVIDIA', 'RTX 3060', 2199, 20, '12GB显存，支持光线追踪', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=NVIDIA%20RTX%203060%20graphics%20card&image_size=square', 'online'),
(3, 'AMD', 'RX 6600 XT', 1999, 15, '8GB显存，支持光线追踪', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=AMD%20RX%206600%20XT%20graphics%20card&image_size=square', 'online'),
-- 内存
(4, '金士顿', 'DDR4 16GB 3200', 399, 60, '16GB单条，频率3200MHz', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Kingston%20DDR4%2016GB%20RAM%20memory%20module&image_size=square', 'online'),
(4, '芝奇', 'DDR4 32GB 3600', 799, 45, '32GB单条，频率3600MHz', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=G.Skill%20DDR4%2032GB%20RAM%20memory%20module&image_size=square', 'online'),
-- 硬盘
(5, '三星', '970 EVO Plus 500GB', 499, 35, 'NVMe协议，读取速度3500MB/s', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Samsung%20970%20EVO%20Plus%20SSD%20hard%20drive&image_size=square', 'online'),
(5, '西部数据', 'SN750 1TB', 699, 30, 'NVMe协议，读取速度3400MB/s', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Western%20Digital%20SN750%20SSD%20hard%20drive&image_size=square', 'online'),
-- 电源
(6, '航嘉', 'GX500', 299, 40, '500W额定功率，80PLUS铜牌认证', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huntkey%20GX500%20power%20supply&image_size=square', 'online'),
(6, '长城', 'G5 550W', 349, 35, '550W额定功率，80PLUS铜牌认证', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20G5%20power%20supply&image_size=square', 'online'),
-- 机箱
(7, '先马', '黑洞7', 299, 25, 'ATX机箱，支持水冷', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=SAMA%20Black%20Hole%207%20computer%20case&image_size=square', 'online'),
(7, 'TT', '启航者A1', 199, 30, 'MATX机箱，支持背线', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Thermaltake%20Commander%20A1%20computer%20case&image_size=square', 'online');

-- 装配方案初始化
INSERT INTO assembly_plan (plan_name, description, total_price, is_official, is_recommended, status) VALUES
('入门办公配置', '适合日常办公、网页浏览和轻度娱乐', 3599, TRUE, TRUE, 'approved'),
('电竞游戏配置', '适合主流游戏，流畅运行3A大作', 6999, TRUE, TRUE, 'approved'),
('设计渲染配置', '适合平面设计、视频剪辑和3D渲染', 8999, TRUE, TRUE, 'approved');

-- 方案硬件关联初始化
INSERT INTO plan_hardware (plan_id, hardware_id, quantity) VALUES
-- 入门办公配置
(1, 1, 1), -- Intel i5-12400F
(1, 3, 1), -- 华硕 B660M-K
(1, 5, 1), -- NVIDIA RTX 3060
(1, 7, 1), -- 金士顿 DDR4 16GB 3200
(1, 9, 1), -- 三星 970 EVO Plus 500GB
(1, 11, 1), -- 航嘉 GX500
(1, 14, 1), -- TT 启航者A1
-- 电竞游戏配置
(2, 2, 1), -- AMD R5 5600X
(2, 4, 1), -- 微星 B550M-A PRO
(2, 6, 1), -- AMD RX 6600 XT
(2, 8, 1), -- 芝奇 DDR4 32GB 3600
(2, 10, 1), -- 西部数据 SN750 1TB
(2, 12, 1), -- 长城 G5 550W
(2, 13, 1), -- 先马 黑洞7
-- 设计渲染配置
(3, 2, 1), -- AMD R5 5600X
(3, 4, 1), -- 微星 B550M-A PRO
(3, 6, 1), -- AMD RX 6600 XT
(3, 8, 1), -- 芝奇 DDR4 32GB 3600
(3, 10, 1), -- 西部数据 SN750 1TB
(3, 12, 1), -- 长城 G5 550W
(3, 13, 1); -- 先马 黑洞7

-- 方案标签初始化
INSERT INTO plan_tag (tag_name) VALUES
('办公'),
('入门'),
('性价比'),
('游戏'),
('电竞'),
('高性能'),
('设计'),
('渲染'),
('专业');

-- 方案标签关联初始化
INSERT INTO plan_tag_relation (plan_id, tag_id) VALUES
(1, 1), -- 入门办公配置 - 办公
(1, 2), -- 入门办公配置 - 入门
(1, 3), -- 入门办公配置 - 性价比
(2, 4), -- 电竞游戏配置 - 游戏
(2, 5), -- 电竞游戏配置 - 电竞
(2, 6), -- 电竞游戏配置 - 高性能
(3, 7), -- 设计渲染配置 - 设计
(3, 8), -- 设计渲染配置 - 渲染
(3, 9); -- 设计渲染配置 - 专业

-- 用户初始化
INSERT INTO user (username, password, nickname, phone, email, status) VALUES
('user1', '123456', '张三', '13800138001', 'user1@example.com', 'active'),
('user2', '123456', '李四', '13800138002', 'user2@example.com', 'active');

-- 收货地址初始化
INSERT INTO shipping_address (user_id, receiver_name, phone, province, city, district, detail_address, is_default) VALUES
(1, '张三', '13800138001', '北京市', '北京市', '海淀区', '中关村大街1号', TRUE),
(2, '李四', '13800138002', '上海市', '上海市', '浦东新区', '张江高科技园区', TRUE);

-- 订单初始化
INSERT INTO orders (user_id, plan_id, total_price, status_id, shipping_address_id, order_time) VALUES
(1, 1, 3599, 5, 1, '2026-02-01 10:00:00'),
(2, 2, 6999, 4, 2, '2026-02-02 14:30:00');

-- 订单硬件关联初始化
INSERT INTO order_hardware (order_id, hardware_id, quantity, price) VALUES
-- 订单1
(1, 1, 1, 1299),
(1, 3, 1, 899),
(1, 5, 1, 2199),
(1, 7, 1, 399),
(1, 9, 1, 499),
(1, 11, 1, 299),
(1, 14, 1, 199),
-- 订单2
(2, 2, 1, 1399),
(2, 4, 1, 799),
(2, 6, 1, 1999),
(2, 8, 1, 799),
(2, 10, 1, 699),
(2, 12, 1, 349),
(2, 13, 1, 299);

-- 库存初始化
INSERT INTO inventory (hardware_id, quantity, min_threshold) VALUES
(1, 50, 10),
(2, 40, 10),
(3, 30, 10),
(4, 25, 10),
(5, 20, 10),
(6, 15, 10),
(7, 60, 10),
(8, 45, 10),
(9, 35, 10),
(10, 30, 10),
(11, 40, 10),
(12, 35, 10),
(13, 25, 10),
(14, 30, 10);

-- 公告初始化
INSERT INTO announcement (title, content, is_published, publish_time) VALUES
('系统上线公告', '电脑DIY装配选配系统正式上线，欢迎使用！', TRUE, '2026-01-01 00:00:00'),
('硬件促销活动', '春节期间，部分硬件产品享受8折优惠，欢迎选购！', TRUE, '2026-02-01 00:00:00');

-- 系统日志初始化
INSERT INTO system_log (operator, operation_type, operation_content, ip_address) VALUES
('admin', '登录', '管理员登录系统', '127.0.0.1'),
('admin', '硬件管理', '添加新硬件', '127.0.0.1'),
('admin', '方案管理', '发布新方案', '127.0.0.1');
