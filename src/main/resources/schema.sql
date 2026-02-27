-- ==========================================
-- MedBook - Online Appointment Booking System
-- Database Initialization Script
-- ==========================================

-- Create database
CREATE DATABASE IF NOT EXISTS appointment_db;
USE appointment_db;

-- Note: The tables will be auto-created by Spring Boot JPA (ddl-auto=update)
-- This script provides sample data for demonstration

-- ==========================================
-- Sample Data (inserted via DataInitializer.java on first startup)
-- ==========================================
--
-- Credentials:
-- Admin:   admin@hospital.com    / Admin@123
-- Doctor:  dr.smith@hospital.com / Doctor@123
-- Doctor:  dr.jones@hospital.com / Doctor@123
-- Patient: john.doe@email.com    / Patient@123
-- Patient: jane.wilson@email.com / Patient@123
--
-- The DataInitializer.java CommandLineRunner will seed all data on first boot.
