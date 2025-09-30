-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Apr 18, 2025 at 04:23 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `capstone1`
--

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `ID` int(11) NOT NULL,
  `USERNAME` varchar(255) DEFAULT NULL,
  `PASSWORD` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`ID`, `USERNAME`, `PASSWORD`) VALUES
(1, 'nfsdk', '$2a$10$1i3q3V63UclAex14Xt/nfO1Kn0T6a.XYw.ioZF6vUUKMLxbPU7NCa'),
(2, 'Karen', '$2a$10$px2.sSmZpu3i1nWki99hT.nJlg9i7pxW61GydtNjR.kDXQxnqSKXG');

-- --------------------------------------------------------

--
-- Table structure for table `form`
--

CREATE TABLE `form` (
  `id` int(11) NOT NULL,
  `LAST_NAME` varchar(100) NOT NULL,
  `FIRST_NAME` varchar(100) NOT NULL,
  `MIDDLE_NAME` varchar(100) NOT NULL,
  `CITIZENSHIP` varchar(50) NOT NULL,
  `ADDRESS` text NOT NULL,
  `GENDER` enum('Male','Female','Other') NOT NULL,
  `CIVIL_STATUS` enum('Single','Married','Divorced','Widowed') NOT NULL,
  `PLACE_BIRTH` varchar(255) NOT NULL,
  `DATE_BIRTH` date NOT NULL,
  `HEIGHT` decimal(5,2) DEFAULT NULL,
  `WEIGHT` decimal(5,2) DEFAULT NULL,
  `PBO` varchar(100) DEFAULT NULL,
  `TIN_NUMBER` varchar(20) DEFAULT NULL,
  `GRB` decimal(10,2) DEFAULT NULL,
  `AGI` decimal(10,2) DEFAULT NULL,
  `RPI` decimal(10,2) DEFAULT NULL,
  `TTA` decimal(10,2) DEFAULT NULL,
  `AMOUNT` decimal(10,2) NOT NULL,
  `PLACE_ISSUE` varchar(255) NOT NULL,
  `DATE_ISSUE` date NOT NULL,
  `STATUS` enum('Pending','Approved','Rejected') NOT NULL DEFAULT 'Pending',
  `CREATED_AT` timestamp NOT NULL DEFAULT current_timestamp(),
  `USER_ID` int(11) NOT NULL,
  `YEAR_MONTH_STR` char(7) DEFAULT NULL,
  `reference_number` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `form`
--

INSERT INTO `form` (`id`, `LAST_NAME`, `FIRST_NAME`, `MIDDLE_NAME`, `CITIZENSHIP`, `ADDRESS`, `GENDER`, `CIVIL_STATUS`, `PLACE_BIRTH`, `DATE_BIRTH`, `HEIGHT`, `WEIGHT`, `PBO`, `TIN_NUMBER`, `GRB`, `AGI`, `RPI`, `TTA`, `AMOUNT`, `PLACE_ISSUE`, `DATE_ISSUE`, `STATUS`, `CREATED_AT`, `USER_ID`, `YEAR_MONTH_STR`, `reference_number`) VALUES
(37, 'yagami', 'light', 'yagami', 'Filipino', 'Bucari,Leon,Iloilo', 'Male', 'Single', 'Leon', '0000-00-00', 185.00, 70.00, 'student', '', 432.00, 633.00, 343.00, 534.00, 19.08, 'LEON', '2025-03-23', 'Rejected', '2025-03-23 04:26:18', 47, NULL, 'CTC-533675'),
(38, 'Allones', 'Karen', 'Serado', 'Filipino', 'Bucari,Leon,Iloilo', 'Female', 'Single', 'Leon', '0000-00-00', 50.00, 40.00, 'student', '', 188.00, 0.00, 0.00, 188.00, 6.88, 'LEON', '2025-03-24', 'Approved', '2025-03-24 01:09:15', 48, NULL, 'CTC-299952'),
(39, 'Kwon', 'Ji', 'Yong', 'Filipino', 'Buenavista,Leon,Iloilo', 'Male', 'Single', 'Leon', '1988-08-18', 170.00, 65.00, 'student', '874347', 345.00, 0.00, 0.00, 345.00, 8.45, 'LEON', '2025-03-24', 'Pending', '2025-03-24 15:06:44', 50, NULL, 'CTC-165732');

-- --------------------------------------------------------

--
-- Table structure for table `login`
--

CREATE TABLE `login` (
  `ID` int(11) NOT NULL,
  `EMAIL_ADDRESS` varchar(255) DEFAULT NULL,
  `PASSWORD` varchar(255) DEFAULT NULL,
  `TIME_DATE` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `login`
--

INSERT INTO `login` (`ID`, `EMAIL_ADDRESS`, `PASSWORD`, `TIME_DATE`) VALUES
(41, 'karenallones03@gmail.com', '$2a$10$zf6Xwi3piJJzAwo2JT4QxO.4uVBQQZRKbUGo0YQAUZ1VcBf36jnj2', '2025-02-27 16:01:52');

-- --------------------------------------------------------

--
-- Table structure for table `perinfo`
--

CREATE TABLE `perinfo` (
  `ID` int(11) NOT NULL,
  `FIRST_NAME` varchar(255) DEFAULT NULL,
  `MIDDLE_NAME` varchar(255) NOT NULL,
  `LAST_NAME` varchar(255) NOT NULL,
  `MOBILE` varchar(15) NOT NULL,
  `EMAIL` varchar(255) NOT NULL,
  `DATE_TIME` date NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ptrform`
--

CREATE TABLE `ptrform` (
  `ID` int(11) NOT NULL,
  `PLACE_ISSUED` varchar(255) DEFAULT NULL,
  `DATE_ISSUED` date DEFAULT NULL,
  `LAST_NAME` varchar(255) DEFAULT NULL,
  `FIRST_NAME` varchar(255) DEFAULT NULL,
  `MIDDLE_NAME` varchar(255) DEFAULT NULL,
  `SUFFIX` varchar(255) DEFAULT NULL,
  `ADDRESS` varchar(255) DEFAULT NULL,
  `CONTACT_NUM` varchar(20) DEFAULT NULL,
  `EMAIL` varchar(255) DEFAULT NULL,
  `PROFESSION` varchar(255) DEFAULT NULL,
  `REGISTERED_DATE` date DEFAULT NULL,
  `EX_DATE` date DEFAULT NULL,
  `PRC_NUM` varchar(50) DEFAULT NULL,
  `IMAGE` longblob DEFAULT NULL,
  `STATUS` varchar(255) NOT NULL,
  `USER_ID` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `ptrform`
--

INSERT INTO `ptrform` (`ID`, `PLACE_ISSUED`, `DATE_ISSUED`, `LAST_NAME`, `FIRST_NAME`, `MIDDLE_NAME`, `SUFFIX`, `ADDRESS`, `CONTACT_NUM`, `EMAIL`, `PROFESSION`, `REGISTERED_DATE`, `EX_DATE`, `PRC_NUM`, `IMAGE`, `STATUS`, `USER_ID`) VALUES
(1, 'LEON', '2025-04-18', 'Allones', 'Karen', 'Serado', '', 'Agta,Leon,Iloilo', '09665075794', 'karenallones03@gmail.com', 'Criminologist', '2025-04-17', '2025-04-18', '744754215', 0x313734343938313739363930302d34396538373432662e6a7067, 'Pending', NULL),
(2, 'LEON', '2025-04-18', 'Allones', 'Karen', 'Serado', '', 'Agboy Norte,Leon,Iloilo', '09665075794', 'karenallones03@gmail.com', 'Customs Broker', '2025-04-04', '2025-04-18', '489215', 0x313734343938323235343831342d66383030356638652e6a7067, 'Pending', NULL),
(3, 'LEON', '2025-04-18', 'Allones', 'Karen', 'Serado', '', 'Agta,Leon,Iloilo', '09665075794', 'karenallones03@gmail.com', 'Chemist', '2025-04-05', '2025-04-18', '569975224', 0x313734343938363030363738392d38656465303961312e6a7067, 'Pending', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `register`
--

CREATE TABLE `register` (
  `ID` int(11) NOT NULL,
  `FIRST_NAME` varchar(255) DEFAULT NULL,
  `LAST_NAME` varchar(255) NOT NULL,
  `EMAIL_ADDRESS` varchar(255) DEFAULT NULL,
  `PASSWORD` varchar(255) DEFAULT NULL,
  `CONFIRM_PASSWORD` varchar(255) DEFAULT NULL,
  `TIME_DATE` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `register`
--

INSERT INTO `register` (`ID`, `FIRST_NAME`, `LAST_NAME`, `EMAIL_ADDRESS`, `PASSWORD`, `CONFIRM_PASSWORD`, `TIME_DATE`) VALUES
(38, 'Alh Jane', 'Baricuatro', 'alhjanebaricuatro@gmail.com', '$2a$10$GCwGxJeqUwwKZCbnq.uDmOb4aZCn4lZR7GYc2yFOdnktTp7ZJu5Wq', NULL, '2025-03-02 22:00:13'),
(40, 'Valerie', 'Martinez', 'corn09222001@gmail.com', '$2a$10$iymbOlh8jzX0s/IO0RPqVuHTLjQhX21CTvCvxI0uGkQ07uFjqS28C', NULL, '2025-03-05 14:47:41'),
(41, 'corn', 'martinez', 'valeriemartinez466@gmail.com', '$2a$10$VzZwVQ2.9OXCi4oEcyIw/evLrfxwhXmXFYetogu1SISptV/JLSB.a', NULL, '2025-03-05 16:40:40'),
(42, 'Malyn', 'Gayuna', 'masa.gayuna.ui@phinmaed.com', '$2a$10$mNftQ8p5Z8dzfZdboRUYC.VvoN/65hqTSCXHRwAj5MQu14hL9v5xm', NULL, '2025-03-06 15:39:36'),
(43, 'Lyn', 'Gays', 'lyngayuna2001@gmail.com', '$2a$10$XxyFl37odL70GydoT/CtaeMfmPiUm.232UMWtdzaQK/gXCQ5A2cEC', NULL, '2025-03-06 17:35:23'),
(45, 'Janreb', 'Piad', 'piad@gmail.com', '$2a$10$U4A0u9enjkLRcO4qXaSfv.hE2LNHz26yTAhWJ.Hnb9Fum8YItMKBq', NULL, '2025-03-21 12:16:48'),
(47, 'Karen', 'Allones', 'xxx.gd234@gmail.com', '$2a$10$eQDwTXaDQdP.TEY0BELUnuf0BAmxMaPTNHaiZnSm8D9iFfGoq8oCO', NULL, '2025-03-23 11:39:27'),
(48, 'Karen', 'Allones', 'karen16allones@gmail.com', '$2a$10$a4kriUXF3jzxVk9H8o0I2u.fLRM4ztV./HYOm2CivmtEUcFR3E0xe', NULL, '2025-03-24 09:07:49'),
(50, 'Jiyong', 'Kwon', 'xxx.vvip234@gmail.com', '$2a$10$JGTm7hscFjBr.mfyu7aaTOxuLit0IeN3qfiSLsmo1iFATPj9CXcZO', NULL, '2025-03-24 23:04:20'),
(52, 'karen', 'allones', 'karenallones03@gmail.com', '$2a$10$/IQ8RS/.qKxl4Fh5dJd2uOkG.L4fDyrqOvnBRXptqwCYupMdeMchq', NULL, '2025-03-26 09:20:03');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `session_id` varchar(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `expires` int(11) UNSIGNED NOT NULL,
  `data` mediumtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`session_id`, `expires`, `data`) VALUES
('CBo2AizgLTTCoAvu3N8iS7Rv1BX8yLZb', 1740938810, '{\"cookie\":{\"originalMaxAge\":300000,\"expires\":\"2025-03-02T18:06:31.949Z\",\"secure\":false,\"httpOnly\":true,\"path\":\"/\"},\"otp\":{\"code\":\"195417\",\"expires\":1740938788715},\"user\":{\"email\":\"corn09222001@gmail.com\"}}');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`ID`);

--
-- Indexes for table `form`
--
ALTER TABLE `form`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `reference_number` (`reference_number`),
  ADD KEY `USER_ID` (`USER_ID`);

--
-- Indexes for table `login`
--
ALTER TABLE `login`
  ADD PRIMARY KEY (`ID`);

--
-- Indexes for table `perinfo`
--
ALTER TABLE `perinfo`
  ADD PRIMARY KEY (`ID`);

--
-- Indexes for table `ptrform`
--
ALTER TABLE `ptrform`
  ADD PRIMARY KEY (`ID`);

--
-- Indexes for table `register`
--
ALTER TABLE `register`
  ADD PRIMARY KEY (`ID`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`session_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `form`
--
ALTER TABLE `form`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `login`
--
ALTER TABLE `login`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `perinfo`
--
ALTER TABLE `perinfo`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `ptrform`
--
ALTER TABLE `ptrform`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `register`
--
ALTER TABLE `register`
  MODIFY `ID` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=53;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `form`
--
ALTER TABLE `form`
  ADD CONSTRAINT `form_ibfk_1` FOREIGN KEY (`USER_ID`) REFERENCES `register` (`ID`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
