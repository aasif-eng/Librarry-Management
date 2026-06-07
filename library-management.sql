-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: library_management
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `activity_log`
--

DROP TABLE IF EXISTS `activity_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `activity_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int DEFAULT NULL,
  `action` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entity` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entity_id` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `details` json DEFAULT NULL,
  `ip_address` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `admin_id` (`admin_id`),
  CONSTRAINT `activity_log_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `activity_log`
--

LOCK TABLES `activity_log` WRITE;
/*!40000 ALTER TABLE `activity_log` DISABLE KEYS */;
INSERT INTO `activity_log` VALUES (1,1,'login','admins','1','{\"ip\": \"::1\"}',NULL,'2026-06-06 16:55:03'),(2,1,'login','admins','1','{\"ip\": \"::1\"}',NULL,'2026-06-06 18:06:42'),(3,1,'create','seats','11','{\"seat_number\": \"G-01\"}','::1','2026-06-06 18:20:02'),(4,1,'create','seats','12','{\"seat_number\": \"G-02\"}','::1','2026-06-06 18:22:10'),(5,1,'create','seats','13','{\"seat_number\": \"G-03\"}','::1','2026-06-06 18:22:16'),(6,1,'create','seats','14','{\"seat_number\": \"G-04\"}','::1','2026-06-06 18:22:19'),(7,1,'checkin','attendance','1','{\"student_id\": 1}','::1','2026-06-06 18:23:00'),(8,1,'checkin','attendance','2','{\"student_id\": 2}','::1','2026-06-06 18:23:06'),(9,1,'checkout','attendance','1','{}','::1','2026-06-06 18:23:13'),(10,1,'checkout','attendance','2','{}','::1','2026-06-06 18:23:16'),(11,1,'create','payments','3','{\"amount\": 500, \"month_year\": \"2026-06\", \"student_id\": 3}','::1','2026-06-06 18:28:05'),(12,1,'create','students','4','{\"student_id\": \"LIB-2026-0004\"}','::1','2026-06-06 22:06:50'),(13,1,'create','admissions','4','{\"seat_id\": 4, \"student_id\": 4}','::1','2026-06-06 22:06:50'),(14,1,'create','seats','15','{\"seat_number\": \"G-05\"}','::1','2026-06-06 22:07:31'),(15,1,'checkin','attendance','3','{\"student_id\": 4}','::1','2026-06-06 22:07:53'),(16,1,'checkout','attendance','3','{}','::1','2026-06-06 22:07:59'),(17,1,'create','payments','4','{\"amount\": 1000, \"month_year\": \"2026-06\", \"student_id\": 4}','::1','2026-06-06 22:08:23'),(18,1,'issue','book_issues','1','{\"book_id\": 1, \"student_id\": 4}','::1','2026-06-06 22:09:06'),(19,1,'suspend','students','4','{}','::1','2026-06-06 22:09:39');
/*!40000 ALTER TABLE `activity_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admins` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('super_admin','admin','receptionist') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'admin',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `last_login` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES (1,'Super Admin','admin@library.com','$2a$10$1Qz6YfumNFtF/.ftGCZTpOndsuPRPP7gRIQGSU9uaA7RByfYiRoLy','super_admin',1,'2026-06-06 18:06:42','2026-06-06 11:23:58');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `admissions`
--

DROP TABLE IF EXISTS `admissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `seat_id` int NOT NULL,
  `admission_date` date NOT NULL,
  `expiry_date` date NOT NULL,
  `shift` enum('morning','afternoon','evening','full_day') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'full_day',
  `shift_start` time DEFAULT NULL,
  `shift_end` time DEFAULT NULL,
  `monthly_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `status` enum('active','cancelled','expired') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_admissions_student` (`student_id`),
  KEY `idx_admissions_seat` (`seat_id`),
  CONSTRAINT `admissions_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `admissions_ibfk_2` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admissions`
--

LOCK TABLES `admissions` WRITE;
/*!40000 ALTER TABLE `admissions` DISABLE KEYS */;
INSERT INTO `admissions` VALUES (1,1,1,'2026-05-07','2027-05-07','full_day','08:00:00','20:00:00',1500.00,'active',NULL,'2026-06-06 11:23:58'),(2,2,2,'2026-04-07','2027-04-07','morning','08:00:00','12:00:00',1200.00,'active',NULL,'2026-06-06 11:23:58'),(3,3,3,'2026-05-27','2027-05-27','evening','16:00:00','20:00:00',1000.00,'active',NULL,'2026-06-06 11:23:58'),(4,4,4,'2026-06-06','2027-06-06','morning','08:00:00','12:00:00',1000.00,'active','','2026-06-06 22:06:50');
/*!40000 ALTER TABLE `admissions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `seat_id` int DEFAULT NULL,
  `date` date NOT NULL,
  `check_in` datetime DEFAULT NULL,
  `check_out` datetime DEFAULT NULL,
  `duration_mins` int GENERATED ALWAYS AS (if(((`check_in` is not null) and (`check_out` is not null)),timestampdiff(MINUTE,`check_in`,`check_out`),NULL)) VIRTUAL,
  `status` enum('present','absent','late','half_day','leave') COLLATE utf8mb4_unicode_ci DEFAULT 'absent',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_attendance_student_date` (`student_id`,`date`),
  KEY `seat_id` (`seat_id`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `attendance_ibfk_2` FOREIGN KEY (`seat_id`) REFERENCES `seats` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` (`id`, `student_id`, `seat_id`, `date`, `check_in`, `check_out`, `status`, `notes`, `created_at`) VALUES (1,1,1,'2026-06-06','2026-06-06 18:23:01','2026-06-06 18:23:14','present',NULL,'2026-06-06 18:23:00'),(2,2,2,'2026-06-06','2026-06-06 18:23:07','2026-06-06 18:23:17','present',NULL,'2026-06-06 18:23:06'),(3,4,4,'2026-06-06','2026-06-06 22:07:54','2026-06-06 22:08:00','present',NULL,'2026-06-06 22:07:53');
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `book_issues`
--

DROP TABLE IF EXISTS `book_issues`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `book_issues` (
  `id` int NOT NULL AUTO_INCREMENT,
  `book_id` int NOT NULL,
  `student_id` int NOT NULL,
  `issue_date` date NOT NULL,
  `due_date` date NOT NULL,
  `return_date` date DEFAULT NULL,
  `fine_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `fine_paid` tinyint(1) NOT NULL DEFAULT '0',
  `status` enum('issued','returned','overdue','lost') COLLATE utf8mb4_unicode_ci DEFAULT 'issued',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `book_id` (`book_id`),
  KEY `student_id` (`student_id`),
  KEY `idx_book_issues_due` (`due_date`),
  CONSTRAINT `book_issues_ibfk_1` FOREIGN KEY (`book_id`) REFERENCES `books` (`id`) ON DELETE CASCADE,
  CONSTRAINT `book_issues_ibfk_2` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `book_issues`
--

LOCK TABLES `book_issues` WRITE;
/*!40000 ALTER TABLE `book_issues` DISABLE KEYS */;
INSERT INTO `book_issues` VALUES (1,1,4,'2026-06-06','2026-06-20',NULL,0.00,0,'issued','2026-06-06 22:09:06');
/*!40000 ALTER TABLE `book_issues` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `books`
--

DROP TABLE IF EXISTS `books`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `books` (
  `id` int NOT NULL AUTO_INCREMENT,
  `isbn` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `title` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `author` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `publisher` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `total_copies` int NOT NULL DEFAULT '1',
  `available_copies` int NOT NULL DEFAULT '1',
  `shelf_location` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `isbn` (`isbn`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `books`
--

LOCK TABLES `books` WRITE;
/*!40000 ALTER TABLE `books` DISABLE KEYS */;
INSERT INTO `books` VALUES (1,'978-0140449136','Meditations','Marcus Aurelius','Penguin','Philosophy',3,2,'Shelf A1','2026-06-06 11:23:58'),(2,'978-0199535569','Pride and Prejudice','Jane Austen','Oxford','Fiction',2,2,'Shelf B2','2026-06-06 11:23:58');
/*!40000 ALTER TABLE `books` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_requests`
--

DROP TABLE IF EXISTS `leave_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `from_date` date NOT NULL,
  `to_date` date NOT NULL,
  `reason` text COLLATE utf8mb4_unicode_ci,
  `status` enum('pending','approved','rejected') COLLATE utf8mb4_unicode_ci DEFAULT 'pending',
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `student_id` (`student_id`),
  KEY `reviewed_by` (`reviewed_by`),
  CONSTRAINT `leave_requests_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `leave_requests_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_requests`
--

LOCK TABLES `leave_requests` WRITE;
/*!40000 ALTER TABLE `leave_requests` DISABLE KEYS */;
/*!40000 ALTER TABLE `leave_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `library_config`
--

DROP TABLE IF EXISTS `library_config`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `library_config` (
  `id` int NOT NULL AUTO_INCREMENT,
  `library_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_seats` int NOT NULL DEFAULT '0',
  `open_time` time NOT NULL,
  `close_time` time NOT NULL,
  `monthly_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `address` text COLLATE utf8mb4_unicode_ci,
  `contact` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `library_config`
--

LOCK TABLES `library_config` WRITE;
/*!40000 ALTER TABLE `library_config` DISABLE KEYS */;
INSERT INTO `library_config` VALUES (1,'Central City Library',100,'08:00:00','20:00:00',1500.00,'123 Library St, City','+92-300-0000000','2026-06-06 11:23:58','2026-06-06 11:23:58');
/*!40000 ALTER TABLE `library_config` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `notices`
--

DROP TABLE IF EXISTS `notices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `body` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` enum('general','urgent','fee','holiday','event') COLLATE utf8mb4_unicode_ci DEFAULT 'general',
  `target` enum('all','active','shift_morning','shift_evening') COLLATE utf8mb4_unicode_ci DEFAULT 'all',
  `published` tinyint(1) DEFAULT '0',
  `expires_at` date DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notices`
--

LOCK TABLES `notices` WRITE;
/*!40000 ALTER TABLE `notices` DISABLE KEYS */;
INSERT INTO `notices` VALUES (1,'Welcome Back','<p>Library is open for the new term.</p>','general','all',1,'2026-07-06','2026-06-06 11:23:58');
/*!40000 ALTER TABLE `notices` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `payments`
--

DROP TABLE IF EXISTS `payments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` int NOT NULL,
  `admission_id` int DEFAULT NULL,
  `amount` decimal(10,2) NOT NULL,
  `payment_date` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `payment_method` enum('cash','bank_transfer','online','cheque') COLLATE utf8mb4_unicode_ci DEFAULT 'cash',
  `reference_no` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `month_year` varchar(7) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('paid','pending','overdue','refunded') COLLATE utf8mb4_unicode_ci DEFAULT 'paid',
  `collected_by` int DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `student_id` (`student_id`),
  KEY `admission_id` (`admission_id`),
  KEY `collected_by` (`collected_by`),
  KEY `idx_payments_month` (`month_year`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `payments_ibfk_2` FOREIGN KEY (`admission_id`) REFERENCES `admissions` (`id`) ON DELETE SET NULL,
  CONSTRAINT `payments_ibfk_3` FOREIGN KEY (`collected_by`) REFERENCES `admins` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `payments`
--

LOCK TABLES `payments` WRITE;
/*!40000 ALTER TABLE `payments` DISABLE KEYS */;
INSERT INTO `payments` VALUES (1,1,1,1500.00,'2026-05-27 11:23:58','cash','REF1001','2026-05','paid',1,NULL,'2026-06-06 11:23:58'),(2,2,2,1200.00,'2026-04-27 11:23:58','bank_transfer','REF1002','2026-04','pending',1,NULL,'2026-06-06 11:23:58'),(3,3,NULL,500.00,'2026-06-06 18:28:06','cash','','2026-06','paid',1,'','2026-06-06 18:28:05'),(4,4,NULL,1000.00,'2026-06-06 22:08:23','cash','','2026-06','paid',1,'','2026-06-06 22:08:23');
/*!40000 ALTER TABLE `payments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `seats`
--

DROP TABLE IF EXISTS `seats`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `seats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `seat_number` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `section` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `seat_type` enum('regular','premium','disabled_friendly') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'regular',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `seat_number` (`seat_number`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `seats`
--

LOCK TABLES `seats` WRITE;
/*!40000 ALTER TABLE `seats` DISABLE KEYS */;
INSERT INTO `seats` VALUES (1,'A-01','Ground Floor','regular',1,'2026-06-06 11:23:58'),(2,'A-02','Ground Floor','regular',1,'2026-06-06 11:23:58'),(3,'A-03','Ground Floor','regular',1,'2026-06-06 11:23:58'),(4,'A-04','Ground Floor','regular',1,'2026-06-06 11:23:58'),(5,'A-05','Ground Floor','premium',1,'2026-06-06 11:23:58'),(6,'A-06','Ground Floor','regular',1,'2026-06-06 11:23:58'),(7,'A-07','Ground Floor','regular',1,'2026-06-06 11:23:58'),(8,'A-08','Ground Floor','regular',1,'2026-06-06 11:23:58'),(9,'A-09','Ground Floor','disabled_friendly',1,'2026-06-06 11:23:58'),(10,'A-10','Ground Floor','premium',1,'2026-06-06 11:23:58'),(11,'G-01','Ground Floor','regular',1,'2026-06-06 18:20:02'),(12,'G-02','Ground Floor','regular',1,'2026-06-06 18:22:10'),(13,'G-03','Ground Floor','regular',1,'2026-06-06 18:22:16'),(14,'G-04','Ground Floor','regular',1,'2026-06-06 18:22:19'),(15,'G-05','Ground Floor','regular',1,'2026-06-06 22:07:31');
/*!40000 ALTER TABLE `seats` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `students`
--

DROP TABLE IF EXISTS `students`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `students` (
  `id` int NOT NULL AUTO_INCREMENT,
  `student_id` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `full_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `cnic` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `date_of_birth` date DEFAULT NULL,
  `gender` enum('male','female','other') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `photo_url` varchar(1024) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `guardian_name` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `guardian_phone` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `education_level` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `institution` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `purpose` text COLLATE utf8mb4_unicode_ci,
  `status` enum('active','suspended','expired','pending') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `student_id` (`student_id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `students`
--

LOCK TABLES `students` WRITE;
/*!40000 ALTER TABLE `students` DISABLE KEYS */;
INSERT INTO `students` VALUES (1,'LIB-2026-0001','Ali Khan','ali@example.com','+92-300-1111111','12345-1234567-1','2000-05-15','male',NULL,'House 1, Street A','Mr. Khan','+92-300-2222222','Undergraduate','City College','Study','active','2026-06-06 11:23:58','2026-06-06 11:23:58'),(2,'LIB-2026-0002','Sara Ahmed','sara@example.com','+92-300-3333333','23456-2345678-2','2001-07-20','female',NULL,'House 2, Street B','Mrs. Ahmed','+92-300-4444444','Undergraduate','City College','Research','active','2026-06-06 11:23:58','2026-06-06 11:23:58'),(3,'LIB-2026-0003','Zain Malik','zain@example.com','+92-300-5555555','34567-3456789-3','1999-11-30','male',NULL,'House 3, Street C','Mr. Malik','+92-300-6666666','Graduate','State University','Study','active','2026-06-06 11:23:58','2026-06-06 11:23:58'),(4,'LIB-2026-0004','Jillian Sweet','test@yopmail.com','909067964','Test','2009-11-19','male',NULL,'test','test','999999999','12th','TESt','Study','suspended','2026-06-06 22:06:50','2026-06-06 22:09:39');
/*!40000 ALTER TABLE `students` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vw_available_seats`
--

DROP TABLE IF EXISTS `vw_available_seats`;
/*!50001 DROP VIEW IF EXISTS `vw_available_seats`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_available_seats` AS SELECT 
 1 AS `id`,
 1 AS `seat_number`,
 1 AS `section`,
 1 AS `seat_type`,
 1 AS `is_active`,
 1 AS `created_at`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_overdue_books`
--

DROP TABLE IF EXISTS `vw_overdue_books`;
/*!50001 DROP VIEW IF EXISTS `vw_overdue_books`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_overdue_books` AS SELECT 
 1 AS `id`,
 1 AS `book_id`,
 1 AS `student_id`,
 1 AS `issue_date`,
 1 AS `due_date`,
 1 AS `return_date`,
 1 AS `fine_amount`,
 1 AS `fine_paid`,
 1 AS `status`,
 1 AS `created_at`,
 1 AS `title`,
 1 AS `full_name`,
 1 AS `student_code`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_overdue_fees`
--

DROP TABLE IF EXISTS `vw_overdue_fees`;
/*!50001 DROP VIEW IF EXISTS `vw_overdue_fees`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_overdue_fees` AS SELECT 
 1 AS `id`,
 1 AS `student_id`,
 1 AS `admission_id`,
 1 AS `amount`,
 1 AS `payment_date`,
 1 AS `payment_method`,
 1 AS `reference_no`,
 1 AS `month_year`,
 1 AS `status`,
 1 AS `collected_by`,
 1 AS `notes`,
 1 AS `created_at`,
 1 AS `student_code`,
 1 AS `full_name`,
 1 AS `seat_id`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `vw_today_attendance`
--

DROP TABLE IF EXISTS `vw_today_attendance`;
/*!50001 DROP VIEW IF EXISTS `vw_today_attendance`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vw_today_attendance` AS SELECT 
 1 AS `student_id`,
 1 AS `student_code`,
 1 AS `full_name`,
 1 AS `admission_status`,
 1 AS `attendance_status`,
 1 AS `check_in`,
 1 AS `check_out`*/;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `vw_available_seats`
--

/*!50001 DROP VIEW IF EXISTS `vw_available_seats`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_available_seats` AS select `s`.`id` AS `id`,`s`.`seat_number` AS `seat_number`,`s`.`section` AS `section`,`s`.`seat_type` AS `seat_type`,`s`.`is_active` AS `is_active`,`s`.`created_at` AS `created_at` from (`seats` `s` left join `admissions` `a` on(((`a`.`seat_id` = `s`.`id`) and (`a`.`status` = 'active') and (curdate() between `a`.`admission_date` and `a`.`expiry_date`)))) where ((`a`.`id` is null) and (`s`.`is_active` = 1)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_overdue_books`
--

/*!50001 DROP VIEW IF EXISTS `vw_overdue_books`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_overdue_books` AS select `bi`.`id` AS `id`,`bi`.`book_id` AS `book_id`,`bi`.`student_id` AS `student_id`,`bi`.`issue_date` AS `issue_date`,`bi`.`due_date` AS `due_date`,`bi`.`return_date` AS `return_date`,`bi`.`fine_amount` AS `fine_amount`,`bi`.`fine_paid` AS `fine_paid`,`bi`.`status` AS `status`,`bi`.`created_at` AS `created_at`,`b`.`title` AS `title`,`s`.`full_name` AS `full_name`,`s`.`student_id` AS `student_code` from ((`book_issues` `bi` join `books` `b` on((`b`.`id` = `bi`.`book_id`))) join `students` `s` on((`s`.`id` = `bi`.`student_id`))) where ((`bi`.`status` = 'issued') and (`bi`.`due_date` < curdate())) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_overdue_fees`
--

/*!50001 DROP VIEW IF EXISTS `vw_overdue_fees`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_overdue_fees` AS select `p`.`id` AS `id`,`p`.`student_id` AS `student_id`,`p`.`admission_id` AS `admission_id`,`p`.`amount` AS `amount`,`p`.`payment_date` AS `payment_date`,`p`.`payment_method` AS `payment_method`,`p`.`reference_no` AS `reference_no`,`p`.`month_year` AS `month_year`,`p`.`status` AS `status`,`p`.`collected_by` AS `collected_by`,`p`.`notes` AS `notes`,`p`.`created_at` AS `created_at`,`s`.`student_id` AS `student_code`,`s`.`full_name` AS `full_name`,`a`.`seat_id` AS `seat_id` from ((`payments` `p` left join `students` `s` on((`s`.`id` = `p`.`student_id`))) left join `admissions` `a` on((`a`.`id` = `p`.`admission_id`))) where ((`p`.`status` in ('pending','overdue')) and (str_to_date(concat(`p`.`month_year`,'-01'),'%Y-%m-%d') < date_format(curdate(),'%Y-%m-01'))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vw_today_attendance`
--

/*!50001 DROP VIEW IF EXISTS `vw_today_attendance`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_unicode_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `vw_today_attendance` AS select `st`.`id` AS `student_id`,`st`.`student_id` AS `student_code`,`st`.`full_name` AS `full_name`,`a`.`status` AS `admission_status`,`att`.`status` AS `attendance_status`,`att`.`check_in` AS `check_in`,`att`.`check_out` AS `check_out` from ((`students` `st` left join `admissions` `a` on(((`a`.`student_id` = `st`.`id`) and (`a`.`status` = 'active') and (curdate() between `a`.`admission_date` and `a`.`expiry_date`)))) left join `attendance` `att` on(((`att`.`student_id` = `st`.`id`) and (`att`.`date` = curdate())))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-06-07 19:47:03
