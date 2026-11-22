-- ============================================================================
-- EROPA SILVER - Sistem Informasi Penjualan dan Pemesanan Perhiasan
-- Fase 1: Skema Basis Data Relasional & Seed Data Master (6 November 2026)
-- Menggunakan tipe data DECIMAL(10,2) untuk presisi berat gramasi (PRD Bab 8)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS db_eropa_silver
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_eropa_silver;

-- 1. Tabel Kategori Perhiasan (5 Kategori Utama)
CREATE TABLE IF NOT EXISTS categories (
    category_id VARCHAR(16) PRIMARY KEY,
    category_code CHAR(1) NOT NULL,
    category_name VARCHAR(50) NOT NULL,
    sort_order INT NOT NULL
);

INSERT INTO categories (category_id, category_code, category_name, sort_order) VALUES
('KALUNG',  'A', 'Kalung',  1),
('GELANG',  'B', 'Gelang',  2),
('ANTING',  'C', 'Anting',  3),
('CINCIN',  'D', 'Cincin',  4),
('LIONTIN', 'E', 'Liontin', 5);

-- 2. Tabel Master Katalog Perhiasan (17 Model - 6 November 2026)
-- Rumus: price_rp = ROUND(weight_gr * rate_per_gram) * 1000
CREATE TABLE IF NOT EXISTS jewelry_catalog (
    sku VARCHAR(16) PRIMARY KEY,
    category_id VARCHAR(16) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    weight_gr DECIMAL(10,2) NOT NULL,
    rate_per_gram INT NOT NULL CHECK (rate_per_gram IN (30, 35)),
    price_rp DECIMAL(14,2) NOT NULL,
    stock INT NOT NULL DEFAULT 5,
    reference_date DATE NOT NULL DEFAULT '2026-11-06',
    CONSTRAINT fk_jewelry_category FOREIGN KEY (category_id) REFERENCES categories(category_id)
);

INSERT INTO jewelry_catalog (sku, category_id, model_name, weight_gr, rate_per_gram, price_rp, stock, reference_date) VALUES
-- A. Kategori 1: KALUNG (Subtotal: 4 Model | 26.50 gr | Rp 795.000)
('KLG-01', 'KALUNG',  'Model Italy',             5.60, 30, 168000.00,  8, '2026-11-06'),
('KLG-02', 'KALUNG',  'Model Rantai Nori',       3.20, 30,  96000.00, 12, '2026-11-06'),
('KLG-03', 'KALUNG',  'Model Tambang',          10.00, 30, 300000.00,  5, '2026-11-06'),
('KLG-04', 'KALUNG',  'Model Rantai Paper Klip', 7.70, 30, 231000.00,  7, '2026-11-06'),

-- B. Kategori 2: GELANG (Subtotal: 4 Model | 46.40 gr | Rp 1.440.000)
('GLG-01', 'GELANG',  'Model Rantai Stang',      4.30, 30, 129000.00, 10, '2026-11-06'),
('GLG-02', 'GELANG',  'Model Keroncong',        12.50, 30, 375000.00,  6, '2026-11-06'),
('GLG-03', 'GELANG',  'Model Bangkok',           9.60, 35, 336000.00,  5, '2026-11-06'),
('GLG-04', 'GELANG',  'Model Sisik Naga',       20.00, 30, 600000.00,  4, '2026-11-06'),

-- C. Kategori 3: ANTING (Subtotal: 4 Model | 11.10 gr | Rp 344.000)
('ANT-01', 'ANTING',  'Model Gipsi',             3.20, 30,  96000.00, 14, '2026-11-06'),
('ANT-02', 'ANTING',  'Model Desi',              2.40, 30,  72000.00, 15, '2026-11-06'),
('ANT-03', 'ANTING',  'Model Jepit',             3.40, 30, 102000.00,  9, '2026-11-06'),
('ANT-04', 'ANTING',  'Model Giwang',            2.10, 35,  74000.00, 18, '2026-11-06'),

-- D. Kategori 4: CINCIN (Subtotal: 3 Model | 11.90 gr | Rp 385.000)
('CNC-01', 'CINCIN',  'Model Mojang',            6.30, 30, 189000.00,  9, '2026-11-06'),
('CNC-02', 'CINCIN',  'Model Mata Satu 1',       3.40, 35, 119000.00, 11, '2026-11-06'),
('CNC-03', 'CINCIN',  'Model Full Mata',         2.20, 35,  77000.00, 13, '2026-11-06'),

-- E. Kategori 5: LIONTIN (Subtotal: 2 Model | 3.30 gr | Rp 104.000)
('LNT-01', 'LIONTIN', 'Model Mata 1',            1.00, 35,  35000.00, 20, '2026-11-06'),
('LNT-02', 'LIONTIN', 'Model Full Mata',         2.30, 30,  69000.00, 14, '2026-11-06');

-- 3. Tabel Pesanan Kustom (Custom Order - FR-05 & FR-06)
CREATE TABLE IF NOT EXISTS custom_orders (
    order_no VARCHAR(20) PRIMARY KEY,
    customer_name VARCHAR(100) NOT NULL,
    category_id VARCHAR(16) NOT NULL,
    model_name VARCHAR(120) NOT NULL,
    size_spec VARCHAR(60) NOT NULL,
    engraving_text VARCHAR(100),
    estimated_weight_gr DECIMAL(10,2) NOT NULL,
    rate_per_gram INT NOT NULL,
    estimated_price_rp DECIMAL(14,2) NOT NULL,
    production_stage VARCHAR(40) NOT NULL DEFAULT 'Desain Disetujui',
    created_at DATE NOT NULL DEFAULT '2026-11-06',
    CONSTRAINT fk_custom_category FOREIGN KEY (category_id) REFERENCES categories(category_id)
);
