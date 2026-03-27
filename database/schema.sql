-- ============================================================
-- ExamMaster AI — MySQL Database Schema
-- Database: exammaster_ai
-- ============================================================

CREATE DATABASE IF NOT EXISTS exammaster_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE exammaster_ai;

-- Users
CREATE TABLE IF NOT EXISTS users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(100)  NOT NULL,
  email           VARCHAR(150)  NOT NULL UNIQUE,
  password        VARCHAR(255)  NOT NULL,
  exam_name       VARCHAR(150),
  exam_date       DATE,
  daily_study_hours DECIMAL(4,1) DEFAULT 4.0,
  xp_points       INT           DEFAULT 0,
  streak_days     INT           DEFAULT 0,
  last_active     DATE,
  theme           ENUM('light','dark') DEFAULT 'dark',
  created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Study Plans (AI-generated)
CREATE TABLE IF NOT EXISTS study_plans (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT  NOT NULL,
  title        VARCHAR(200),
  plan_content LONGTEXT,
  subjects     TEXT,
  exam_date    DATE,
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  subject     VARCHAR(100),
  topic       VARCHAR(200) NOT NULL,
  description TEXT,
  date        DATE,
  priority    ENUM('low','medium','high') DEFAULT 'medium',
  status      ENUM('pending','in_progress','completed') DEFAULT 'pending',
  xp_reward   INT DEFAULT 10,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Pomodoro Sessions
CREATE TABLE IF NOT EXISTS pomodoro_sessions (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  user_id        INT NOT NULL,
  work_minutes   INT DEFAULT 25,
  break_minutes  INT DEFAULT 5,
  completed      TINYINT(1) DEFAULT 0,
  subject        VARCHAR(100),
  session_date   DATE,
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Mock Tests
CREATE TABLE IF NOT EXISTS mock_tests (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  subject     VARCHAR(100) NOT NULL,
  score       DECIMAL(6,2) NOT NULL,
  total_marks DECIMAL(6,2) NOT NULL DEFAULT 100,
  percentage  DECIMAL(5,2) GENERATED ALWAYS AS (score / total_marks * 100) STORED,
  notes       TEXT,
  test_date   DATE,
  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- AI Chat History
CREATE TABLE IF NOT EXISTS chat_history (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  role       ENUM('user','assistant') NOT NULL,
  content    TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Indexes
CREATE INDEX idx_tasks_user_date   ON tasks(user_id, date);
CREATE INDEX idx_tasks_status      ON tasks(user_id, status);
CREATE INDEX idx_mock_user         ON mock_tests(user_id, subject);
CREATE INDEX idx_pomodoro_user     ON pomodoro_sessions(user_id, session_date);
