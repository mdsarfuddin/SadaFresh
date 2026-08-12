-- SadaFresh Database Schema
-- PostgreSQL

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(15) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
    address TEXT,
    area VARCHAR(100),
    city VARCHAR(100) DEFAULT 'Kolkata',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    category_id BIGINT REFERENCES categories(id),
    name VARCHAR(150) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    unit VARCHAR(50) NOT NULL,
    price_per_unit DECIMAL(10,2) NOT NULL,
    stock_quantity DECIMAL(10,2) DEFAULT 0,
    min_order_quantity DECIMAL(10,2) DEFAULT 1,
    is_available BOOLEAN DEFAULT TRUE,
    is_seasonal BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Daily price overrides
CREATE TABLE IF NOT EXISTS daily_prices (
    id BIGSERIAL PRIMARY KEY,
    product_id BIGINT REFERENCES products(id),
    price DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(product_id, date)
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    order_number VARCHAR(50) UNIQUE NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- PENDING, LOCKED, PAYMENT_PENDING, CONFIRMED, PACKED, OUT_FOR_DELIVERY, DELIVERED, CANCELLED
    total_amount DECIMAL(10,2) NOT NULL,
    delivery_address TEXT NOT NULL,
    delivery_area VARCHAR(100),
    delivery_date DATE,
    delivery_slot VARCHAR(50) DEFAULT '06:00 AM - 09:00 AM',
    notes TEXT,
    locked_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id) ON DELETE CASCADE,
    product_id BIGINT REFERENCES products(id),
    product_name VARCHAR(150) NOT NULL,
    unit VARCHAR(50) NOT NULL,
    quantity DECIMAL(10,2) NOT NULL,
    price_per_unit DECIMAL(10,2) NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id),
    user_id BIGINT REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'PHONEPE_QR',
    status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    -- PENDING, SUBMITTED, VERIFIED, FAILED, REFUNDED
    utr_number VARCHAR(100),
    screenshot_url VARCHAR(255),
    verified_by BIGINT REFERENCES users(id),
    verified_at TIMESTAMP,
    payment_deadline TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Delivery tracking table
CREATE TABLE IF NOT EXISTS deliveries (
    id BIGSERIAL PRIMARY KEY,
    order_id BIGINT REFERENCES orders(id),
    delivery_person_name VARCHAR(100),
    delivery_person_phone VARCHAR(15),
    status VARCHAR(30) DEFAULT 'PENDING',
    -- PENDING, ASSIGNED, PICKED_UP, OUT_FOR_DELIVERY, DELIVERED, FAILED
    estimated_time VARCHAR(50),
    actual_delivery_time TIMESTAMP,
    delivery_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Feedback table
CREATE TABLE IF NOT EXISTS feedback (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    order_id BIGINT REFERENCES orders(id),
    rating INT CHECK (rating >= 1 AND rating <= 5),
    freshness_rating INT CHECK (freshness_rating >= 1 AND freshness_rating <= 5),
    delivery_rating INT CHECK (delivery_rating >= 1 AND delivery_rating <= 5),
    comment TEXT,
    is_public BOOLEAN DEFAULT FALSE,
    admin_reply TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Support tickets / complaints
CREATE TABLE IF NOT EXISTS support_tickets (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    order_id BIGINT REFERENCES orders(id),
    ticket_number VARCHAR(50) UNIQUE NOT NULL,
    type VARCHAR(30) NOT NULL,
    -- COMPLAINT, REFUND_REQUEST, REPLACE_REQUEST, QUERY
    subject VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'OPEN',
    -- OPEN, IN_PROGRESS, RESOLVED, CLOSED
    admin_notes TEXT,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Service areas table
CREATE TABLE IF NOT EXISTS service_areas (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(100) DEFAULT 'Kolkata',
    pincode VARCHAR(10),
    is_active BOOLEAN DEFAULT TRUE,
    delivery_charge DECIMAL(10,2) DEFAULT 0,
    min_order_amount DECIMAL(10,2) DEFAULT 100
);

-- Admin settings
CREATE TABLE IF NOT EXISTS settings (
    id BIGSERIAL PRIMARY KEY,
    key VARCHAR(100) UNIQUE NOT NULL,
    value TEXT NOT NULL,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_payments_order ON payments(order_id);
CREATE INDEX IF NOT EXISTS idx_feedback_user ON feedback(user_id);
CREATE INDEX IF NOT EXISTS idx_support_user ON support_tickets(user_id);

-- Seed: default settings
INSERT INTO settings (key, value, description) VALUES
    ('order_cutoff_time', '19:30', 'Daily order cutoff time (HH:mm 24h)'),
    ('payment_deadline_minutes', '15', 'Minutes after cutoff for payment deadline'),
    ('delivery_start_time', '06:00', 'Morning delivery window start'),
    ('delivery_end_time', '09:00', 'Morning delivery window end'),
    ('phonepe_upi_id', 'sadafresh@ybl', 'PhonePe UPI ID for payments'),
    ('min_order_amount', '100', 'Minimum order amount in INR'),
    ('free_delivery_above', '500', 'Free delivery above this amount')
ON CONFLICT (key) DO NOTHING;

-- Seed: service areas
INSERT INTO service_areas (name, city, pincode, is_active) VALUES
    ('Salt Lake', 'Kolkata', '700091', TRUE),
    ('New Town', 'Kolkata', '700156', TRUE)
ON CONFLICT DO NOTHING;

-- Seed: categories
INSERT INTO categories (name, description, sort_order) VALUES
    ('Vegetables', 'Fresh daily vegetables', 1),
    ('Fruits', 'Seasonal and exotic fruits', 2),
    ('Leafy Greens', 'Spinach, methi, coriander and more', 3),
    ('Dairy', 'Milk, paneer, curd and eggs', 4),
    ('Grains & Pulses', 'Rice, dal, wheat and pulses', 5),
    ('Spices & Masala', 'Fresh and dry spices', 6),
    ('Cooking Essentials', 'Oil, salt, sugar and pantry staples', 7)
ON CONFLICT DO NOTHING;
