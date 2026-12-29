CREATE DATABASE IF NOT EXISTS uang_tracker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE uang_tracker;

CREATE TABLE IF NOT EXISTS users (
  id             CHAR(36)     NOT NULL PRIMARY KEY,
  name           VARCHAR(100) NOT NULL,
  email          VARCHAR(190) NOT NULL UNIQUE,
  password_hash  VARCHAR(100) NOT NULL,
  avatar         TEXT         NULL,
  created_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS wallets (
  id              CHAR(36)     NOT NULL PRIMARY KEY,
  user_id         CHAR(36)     NOT NULL,
  name            VARCHAR(50)  NOT NULL,
  provider        VARCHAR(30)  NOT NULL,
  account_number  VARCHAR(30)  NOT NULL DEFAULT '',
  initial_balance BIGINT       NOT NULL DEFAULT 0,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_wallet_user (user_id),
  CONSTRAINT fk_wallet_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id          CHAR(36)     NOT NULL PRIMARY KEY,
  user_id     CHAR(36)     NULL,
  wallet_id   CHAR(36)     NULL,
  type        ENUM('income', 'expense') NOT NULL,
  amount      BIGINT UNSIGNED NOT NULL,
  category    VARCHAR(50)  NOT NULL,
  note        VARCHAR(255) NOT NULL DEFAULT '',
  tx_date     DATE         NOT NULL,
  created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_date (user_id, tx_date),
  INDEX idx_tx_wallet (wallet_id),
  CONSTRAINT fk_tx_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_tx_wallet FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS budgets (
  user_id        CHAR(36)     NOT NULL,
  category       VARCHAR(50)  NOT NULL,
  monthly_limit  BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (user_id, category),
  CONSTRAINT fk_budget_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS goals (
  id            CHAR(36)        NOT NULL PRIMARY KEY,
  user_id       CHAR(36)        NOT NULL,
  name          VARCHAR(60)     NOT NULL,
  target_amount BIGINT UNSIGNED NOT NULL,
  saved_amount  BIGINT UNSIGNED NOT NULL DEFAULT 0,
  deadline      DATE            NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_goal_user (user_id),
  CONSTRAINT fk_goal_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS debts (
  id          CHAR(36)        NOT NULL PRIMARY KEY,
  user_id     CHAR(36)        NOT NULL,
  kind        ENUM('debt', 'receivable') NOT NULL,
  person      VARCHAR(80)     NOT NULL,
  amount      BIGINT UNSIGNED NOT NULL,
  due_date    DATE            NULL,
  note        VARCHAR(255)    NOT NULL DEFAULT '',
  paid        TINYINT(1)      NOT NULL DEFAULT 0,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_debt_user (user_id),
  CONSTRAINT fk_debt_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recurring (
  id          CHAR(36)        NOT NULL PRIMARY KEY,
  user_id     CHAR(36)        NOT NULL,
  wallet_id   CHAR(36)        NULL,
  type        ENUM('income', 'expense') NOT NULL,
  title       VARCHAR(60)     NOT NULL,
  amount      BIGINT UNSIGNED NOT NULL,
  category    VARCHAR(50)     NOT NULL,
  day_of_month TINYINT UNSIGNED NOT NULL DEFAULT 1,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_rec_user (user_id),
  CONSTRAINT fk_rec_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_rec_wallet FOREIGN KEY (wallet_id) REFERENCES wallets (id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS assets (
  id          CHAR(36)        NOT NULL PRIMARY KEY,
  user_id     CHAR(36)        NOT NULL,
  name        VARCHAR(60)     NOT NULL,
  kind        VARCHAR(30)     NOT NULL,
  amount      BIGINT UNSIGNED NOT NULL,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_asset_user (user_id),
  CONSTRAINT fk_asset_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS wishlists (
  id          CHAR(36)        NOT NULL PRIMARY KEY,
  user_id     CHAR(36)        NOT NULL,
  name        VARCHAR(80)     NOT NULL,
  price       BIGINT UNSIGNED NOT NULL,
  priority    ENUM('low', 'medium', 'high') NOT NULL DEFAULT 'medium',
  note        VARCHAR(255)    NOT NULL DEFAULT '',
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_wish_user (user_id),
  CONSTRAINT fk_wish_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;
