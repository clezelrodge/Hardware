CREATE DATABASE IF NOT EXISTS sensor_db;
USE sensor_db;

CREATE TABLE devices (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ps_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100),
    location VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE sensor_readings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    ps_id VARCHAR(50) NOT NULL,
    sensor_id VARCHAR(50) NOT NULL,
    value1 INT NOT NULL,
    value2 INT DEFAULT 0,
    value3 INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_ps_sensor (ps_id, sensor_id),
    INDEX idx_created_at (created_at),

    FOREIGN KEY (ps_id)
        REFERENCES devices(ps_id)
        ON DELETE CASCADE
);

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('Admin','User') DEFAULT 'User',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);