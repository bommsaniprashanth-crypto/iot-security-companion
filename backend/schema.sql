-- MySQL Schema for IoT Security Dashboard

CREATE DATABASE IF NOT EXISTS iot_security;
USE iot_security;

-- Devices table
CREATE TABLE IF NOT EXISTS devices (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    ip_address VARCHAR(45) NOT NULL,
    manufacturer VARCHAR(100),
    firmware_version VARCHAR(50),
    type ENUM('smart-home', 'healthcare', 'industrial') DEFAULT 'smart-home',
    status ENUM('safe', 'warning', 'critical') DEFAULT 'safe',
    security_score INT DEFAULT 100,
    last_scan TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    user_id VARCHAR(36)
);

-- Activity Logs table
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(36),
    action VARCHAR(255) NOT NULL,
    details TEXT,
    category VARCHAR(50) DEFAULT 'system',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(36),
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE SET NULL
);

-- Alerts Table (Optional, but useful)
CREATE TABLE IF NOT EXISTS alerts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(36),
    message TEXT NOT NULL,
    severity ENUM('safe', 'warning', 'critical') DEFAULT 'warning',
    status ENUM('unread', 'read') DEFAULT 'unread',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(36),
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);

-- Vulnerabilities Table
CREATE TABLE IF NOT EXISTS vulnerabilities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    device_id VARCHAR(36),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    severity ENUM('safe', 'warning', 'critical') NOT NULL,
    category VARCHAR(50),
    recommendation TEXT,
    standard VARCHAR(100),
    detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(36),
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
);

-- Cisco Syslog Logs Table
CREATE TABLE IF NOT EXISTS logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ip VARCHAR(45),
    status VARCHAR(50),
    message TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
