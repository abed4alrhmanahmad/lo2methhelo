-- ============================================================
--  Lo2met Helo — content management expansion (additive only)
--  Adds: media library, promo banners, flexible content blocks,
--  and logo/footer fields on site_settings. No existing table or
--  data is dropped or modified.
-- ============================================================

-- ---- Media library ----
CREATE TABLE IF NOT EXISTS media_assets (
  id            SERIAL PRIMARY KEY,
  url           TEXT NOT NULL UNIQUE,          -- served path, e.g. /images/user/xxx.jpg
  filename      TEXT NOT NULL,                 -- stored filename
  original_name TEXT NOT NULL DEFAULT '',
  mime          TEXT NOT NULL DEFAULT '',
  size_bytes    INTEGER NOT NULL DEFAULT 0,
  width         INTEGER,
  height        INTEGER,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_media_created ON media_assets(created_at DESC);

-- ---- Promotional banners (homepage) ----
CREATE TABLE IF NOT EXISTS promo_banners (
  id          SERIAL PRIMARY KEY,
  heading     TEXT NOT NULL DEFAULT '',
  subtitle    TEXT NOT NULL DEFAULT '',
  button_text TEXT NOT NULL DEFAULT '',
  button_link TEXT NOT NULL DEFAULT '',
  image_url   TEXT,
  is_visible  BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
DROP TRIGGER IF EXISTS trg_promo_banners_updated ON promo_banners;
CREATE TRIGGER trg_promo_banners_updated BEFORE UPDATE ON promo_banners
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---- Flexible content blocks (hero, page content, section config) ----
CREATE TABLE IF NOT EXISTS content_blocks (
  key        TEXT PRIMARY KEY,          -- dotted path, e.g. home.hero, page.about
  data       JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
DROP TRIGGER IF EXISTS trg_content_blocks_updated ON content_blocks;
CREATE TRIGGER trg_content_blocks_updated BEFORE UPDATE ON content_blocks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ---- site_settings: logo + footer blurb ----
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS logo_url TEXT;
ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS footer_about TEXT NOT NULL DEFAULT '';
