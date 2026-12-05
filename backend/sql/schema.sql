CREATE DATABASE IF NOT EXISTS ecommerce_db;
USE ecommerce_db;

CREATE TABLE category (
  category_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  category_name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255),
  active TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE product (
  product_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(50) NOT NULL UNIQUE,
  product_name VARCHAR(150) NOT NULL,
  category_id BIGINT NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  stock_quantity INT NOT NULL,
  description VARCHAR(500),
  active TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (category_id) REFERENCES category(category_id)
) ENGINE=InnoDB;

CREATE TABLE customer (
  customer_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  customer_code VARCHAR(30) NOT NULL UNIQUE,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  billing_address VARCHAR(255),
  shipping_address VARCHAR(255)
) ENGINE=InnoDB;

CREATE TABLE sales_order (
  order_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_number VARCHAR(40) NOT NULL UNIQUE,
  customer_id BIGINT NOT NULL,
  order_date DATETIME NOT NULL,
  order_status VARCHAR(20) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL,
  tax_amount DECIMAL(12,2) NOT NULL,
  grand_total DECIMAL(12,2) NOT NULL,
  status_history TEXT,
  FOREIGN KEY (customer_id) REFERENCES customer(customer_id)
) ENGINE=InnoDB;

CREATE TABLE order_item (
  order_item_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT NOT NULL,
  product_id BIGINT NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  line_total DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES sales_order(order_id),
  FOREIGN KEY (product_id) REFERENCES product(product_id)
) ENGINE=InnoDB;

INSERT INTO category (category_name, description) VALUES ('Electronics','Gadgets'),('Stationery','Office supplies');
INSERT INTO product (sku, product_name, category_id, unit_price, stock_quantity, description) VALUES
 ('EL-001','Wireless Mouse',1,799.00,50,'2.4GHz mouse'),
 ('EL-002','USB-C Hub',1,1999.00,20,'6-in-1 hub'),
 ('ST-001','A4 Notebook',2,120.00,200,'200 pages');
INSERT INTO customer (customer_code, full_name, email, phone, billing_address, shipping_address) VALUES
 ('CUST-001','Asha Rao','asha@example.com','9876543210','12 MG Road, Bengaluru','12 MG Road, Bengaluru');
