-- ============================================================
--  Lo2met Helo — customer accounts (migration 003)
--  ADDITIVE ONLY. No existing table is dropped, renamed, truncated
--  or destructively altered. Existing admin_users, sessions, orders,
--  order_items and all other data are preserved untouched.
-- ============================================================

-- ---- Customers (distinct identity model, separate from admin_users) ----
CREATE TABLE IF NOT EXISTS customers (
  id            SERIAL PRIMARY KEY,
  email         TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  name          TEXT NOT NULL DEFAULT '',
  phone         TEXT NOT NULL DEFAULT '',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Case-insensitive unique email.
CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_email ON customers(LOWER(email));
DROP TRIGGER IF EXISTS trg_customers_updated ON customers;
CREATE TRIGGER trg_customers_updated BEFORE UPDATE ON customers
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---- Customer sessions (separate boundary from admin `sessions`) ----
CREATE TABLE IF NOT EXISTS customer_sessions (
  id          TEXT PRIMARY KEY,                 -- opaque random token (SHA-256 hashed)
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_customer_sessions_customer ON customer_sessions(customer_id);
CREATE INDEX IF NOT EXISTS idx_customer_sessions_expires ON customer_sessions(expires_at);

-- ---- Customer delivery addresses ----
CREATE TABLE IF NOT EXISTS customer_addresses (
  id             SERIAL PRIMARY KEY,
  customer_id    INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  label          TEXT NOT NULL DEFAULT 'home',     -- home | work | other
  recipient_name TEXT NOT NULL DEFAULT '',
  phone          TEXT NOT NULL DEFAULT '',
  city           TEXT NOT NULL DEFAULT '',
  street         TEXT NOT NULL DEFAULT '',         -- street / building details
  instructions   TEXT NOT NULL DEFAULT '',
  is_default     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_addresses_customer ON customer_addresses(customer_id);
-- At most one default address per customer.
CREATE UNIQUE INDEX IF NOT EXISTS idx_addresses_one_default
  ON customer_addresses(customer_id) WHERE is_default = TRUE;
DROP TRIGGER IF EXISTS trg_addresses_updated ON customer_addresses;
CREATE TRIGGER trg_addresses_updated BEFORE UPDATE ON customer_addresses
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---- Password reset tokens (only a hash is stored) ----
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id          SERIAL PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  token_hash  TEXT NOT NULL,                      -- SHA-256(token + secret)
  expires_at  TIMESTAMPTZ NOT NULL,
  used_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_reset_tokens_customer ON password_reset_tokens(customer_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_reset_tokens_hash ON password_reset_tokens(token_hash);

-- ---- Link orders to a customer (nullable; guest orders stay NULL) ----
ALTER TABLE orders ADD COLUMN IF NOT EXISTS customer_id INTEGER
  REFERENCES customers(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
