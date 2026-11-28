
-- =====================================================
-- SMART SHOPPING MART
-- DATABASE: ecommerce_db
-- DBMS: MySQL
-- =====================================================


-- =====================================================
-- 1. CREATE DATABASE
-- =====================================================

CREATE DATABASE IF NOT EXISTS ecommerce_db;

USE ecommerce_db;


-- =====================================================
-- 2. USERS TABLE
-- Stores customer and admin account details
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    email VARCHAR(150) NOT NULL UNIQUE,

    password VARCHAR(255) NOT NULL,

    role ENUM('user', 'admin') NOT NULL DEFAULT 'user',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =====================================================
-- 3. CATEGORIES TABLE
-- Stores product categories
-- =====================================================

CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL UNIQUE,

    description TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- =====================================================
-- 4. PRODUCTS TABLE
-- Stores product details and stock information
-- =====================================================

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,

    category_id INT NOT NULL,

    name VARCHAR(200) NOT NULL,

    description TEXT,

    image VARCHAR(500),

    price DECIMAL(10,2) NOT NULL,

    old_price DECIMAL(10,2),

    quantity INT NOT NULL DEFAULT 0,

    rating DECIMAL(2,1) DEFAULT 0,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_products_category
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
);


-- =====================================================
-- 5. ORDERS TABLE
-- Stores customer orders and delivery details
-- =====================================================

CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,

    user_id INT NOT NULL,

    customer_name VARCHAR(100) NOT NULL,

    customer_email VARCHAR(150) NOT NULL,

    phone VARCHAR(15) NOT NULL,

    address TEXT NOT NULL,

    city VARCHAR(100) NOT NULL,

    state VARCHAR(100) NOT NULL,

    pincode VARCHAR(10) NOT NULL,

    total_items INT NOT NULL,

    total_amount DECIMAL(10,2) NOT NULL,

    payment_method VARCHAR(30) NOT NULL,

    payment_status VARCHAR(50) NOT NULL DEFAULT 'Pending',

    order_status VARCHAR(50) NOT NULL DEFAULT 'Pending',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_orders_user
    FOREIGN KEY (user_id)
    REFERENCES users(id)
);


-- =====================================================
-- 6. ORDER ITEMS TABLE
-- Stores individual products in each order
-- =====================================================

CREATE TABLE IF NOT EXISTS order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,

    order_id INT NOT NULL,

    product_id INT,

    product_name VARCHAR(200) NOT NULL,

    product_image TEXT,

    quantity INT NOT NULL,

    price DECIMAL(10,2) NOT NULL,

    subtotal DECIMAL(10,2) NOT NULL,

    CONSTRAINT fk_order_items_order
    FOREIGN KEY (order_id)
    REFERENCES orders(id)
    ON DELETE CASCADE
);


-- =====================================================
-- 7. PAYMENTS TABLE
-- Stores payment transaction information
-- =====================================================

CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,

    order_id INT NOT NULL,

    payment_method VARCHAR(30) NOT NULL,

    transaction_reference VARCHAR(100),

    amount DECIMAL(10,2) NOT NULL,

    payment_status VARCHAR(50) NOT NULL,

    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_payments_order
    FOREIGN KEY (order_id)
    REFERENCES orders(id)
);


-- =====================================================
-- 8. INDEXES
-- Improve frequently used database queries
-- =====================================================

CREATE INDEX idx_orders_user_id
ON orders(user_id);

CREATE INDEX idx_orders_created_at
ON orders(created_at);

CREATE INDEX idx_order_items_order_id
ON order_items(order_id);

CREATE INDEX idx_order_items_product_id
ON order_items(product_id);

CREATE INDEX idx_payments_order_id
ON payments(order_id);

CREATE INDEX idx_products_category_id
ON products(category_id);


-- =====================================================
-- 9. INSERT DEFAULT CATEGORIES
-- =====================================================

INSERT IGNORE INTO categories (name, description)
VALUES
('Fashion', 'Fashion and clothing products'),
('Electronics', 'Electronic gadgets and devices'),
('Accessories', 'Lifestyle and personal accessories'),
('Home & Living', 'Home and living products');


-- =====================================================
-- 10. DATABASE VERIFICATION
-- =====================================================

-- Select database
USE ecommerce_db;

-- Display all tables
SHOW TABLES;

-- Count total tables
SELECT COUNT(*) AS total_tables
FROM information_schema.tables
WHERE table_schema = 'ecommerce_db'
AND table_type = 'BASE TABLE';


-- =====================================================
-- 11. DISPLAY TABLE STRUCTURES
-- =====================================================

DESCRIBE users;

DESCRIBE categories;

DESCRIBE products;

DESCRIBE orders;

DESCRIBE order_items;

DESCRIBE payments;


-- =====================================================
-- 12. DISPLAY TABLE RECORDS
-- =====================================================

-- Users (never display password hashes unnecessarily)
SELECT id, name, email, role, created_at
FROM users;

-- Categories
SELECT *
FROM categories;

-- Products
SELECT *
FROM products
ORDER BY id DESC;

-- Orders
SELECT *
FROM orders
ORDER BY id DESC;

-- Order items
SELECT *
FROM order_items
ORDER BY id DESC;

-- Payments
SELECT *
FROM payments
ORDER BY id DESC;


-- =====================================================
-- 13. COUNT RECORDS IN EACH TABLE
-- =====================================================

SELECT 'users' AS table_name, COUNT(*) AS total_records
FROM users

UNION ALL

SELECT 'categories', COUNT(*)
FROM categories

UNION ALL

SELECT 'products', COUNT(*)
FROM products

UNION ALL

SELECT 'orders', COUNT(*)
FROM orders

UNION ALL

SELECT 'order_items', COUNT(*)
FROM order_items

UNION ALL

SELECT 'payments', COUNT(*)
FROM payments;


-- =====================================================
-- 14. CUSTOMER AND ORDER DETAILS
-- JOIN USERS AND ORDERS
-- =====================================================

SELECT
    u.id AS user_id,
    u.name AS customer_name,
    u.email,
    o.id AS order_id,
    o.total_items,
    o.total_amount,
    o.payment_method,
    o.payment_status,
    o.order_status,
    o.created_at

FROM users u

INNER JOIN orders o
ON u.id = o.user_id

ORDER BY o.created_at DESC;


-- =====================================================
-- 15. PRODUCT AND CATEGORY DETAILS
-- JOIN PRODUCTS AND CATEGORIES
-- =====================================================

SELECT
    p.id AS product_id,
    p.name AS product_name,
    c.name AS category_name,
    p.price,
    p.old_price,
    p.quantity,
    p.rating,
    p.image

FROM products p

LEFT JOIN categories c
ON p.category_id = c.id

ORDER BY p.id DESC;


-- =====================================================
-- 16. ORDER AND ORDER ITEM DETAILS
-- JOIN ORDERS AND ORDER ITEMS
-- =====================================================

SELECT
    o.id AS order_id,
    o.customer_name,
    o.customer_email,
    oi.product_name,
    oi.quantity,
    oi.price,
    oi.subtotal,
    o.total_amount

FROM orders o

INNER JOIN order_items oi
ON o.id = oi.order_id

ORDER BY o.id DESC;


-- =====================================================
-- 17. ORDER AND PAYMENT DETAILS
-- JOIN ORDERS AND PAYMENTS
-- =====================================================

SELECT
    o.id AS order_id,
    o.customer_name,
    o.total_amount,
    p.payment_method,
    p.transaction_reference,
    p.amount AS payment_amount,
    p.payment_status,
    p.payment_date

FROM orders o

LEFT JOIN payments p
ON o.id = p.order_id

ORDER BY o.id DESC;


-- =====================================================
-- 18. ADMIN ACCOUNT VERIFICATION
-- =====================================================

SELECT
    id,
    name,
    email,
    role

FROM users

WHERE role = 'admin';


-- =====================================================
-- END OF DATABASE SCRIPT
-- =====================================================
