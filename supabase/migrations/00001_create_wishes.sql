-- Guest wishes wall: public birthday messages for the keepsake site.
-- Wishes are immutable after submission: no UPDATE/DELETE policy or grant exists for any client,
-- so updated_at/is_deleted are platform-mandated columns that never change for a submitted wish.
-- Business objects are created unqualified; the platform binds the tenant schema.
CREATE OR REPLACE FUNCTION fn_update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$;
CREATE TABLE IF NOT EXISTS wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name TEXT NOT NULL,
  message TEXT NOT NULL,
  relationship TEXT,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_deleted BOOLEAN NOT NULL DEFAULT false,
  CONSTRAINT wishes_display_name_length CHECK (length(trim(display_name)) BETWEEN 1 AND 40),
  CONSTRAINT wishes_message_length CHECK (length(trim(message)) BETWEEN 1 AND 280),
  CONSTRAINT wishes_relationship_length CHECK (relationship IS NULL OR length(trim(relationship)) BETWEEN 1 AND 40)
);
COMMENT ON TABLE wishes IS '{"chinese_title":"生日祝福墙","english_title":"Guest Wishes Wall","chinese_description":"存储访客为寿星留下的公开生日祝福，按创建时间倒序展示，无需登录或邮箱","english_description":"Stores public birthday wishes that visitors leave for the honoree, displayed newest first with no login or email required"}';
COMMENT ON COLUMN wishes.id IS '{"chinese_title":"祝福ID","english_title":"Wish ID","chinese_description":"祝福的唯一标识符，采用UUID格式自动生成","english_description":"Unique identifier of the wish, auto-generated as UUID","format":"uuid"}';
COMMENT ON COLUMN wishes.display_name IS '{"chinese_title":"留言者昵称","english_title":"Display Name","chinese_description":"访客提交祝福时填写的展示昵称，必填，去除首尾空格后长度1到40字符","english_description":"Nickname the visitor provides for display on their wish, required, 1 to 40 characters after trimming"}';
COMMENT ON COLUMN wishes.message IS '{"chinese_title":"祝福内容","english_title":"Message","chinese_description":"访客写给寿星的生日祝福正文，必填，去除首尾空格后长度1到280字符","english_description":"The birthday message the visitor wrote for the honoree, required, 1 to 280 characters after trimming"}';
COMMENT ON COLUMN wishes.relationship IS '{"chinese_title":"与寿星关系","english_title":"Relationship","chinese_description":"留言者与寿星的关系，如朋友、家人、同事，可选，填写时去除首尾空格后长度1到40字符","english_description":"How the visitor relates to the honoree, such as friend, family, or colleague, optional, 1 to 40 characters after trimming when provided"}';
COMMENT ON COLUMN wishes.is_visible IS '{"chinese_title":"是否公开展示","english_title":"Is Visible","chinese_description":"祝福是否在公开祝福墙上展示，默认公开，访客提交时固定为公开","english_description":"Whether the wish is shown on the public wishes wall, publicly visible by default and set to visible when visitors submit"}';
COMMENT ON COLUMN wishes.created_at IS '{"chinese_title":"提交时间","english_title":"Created At","chinese_description":"祝福提交的时间戳，采用ISO 8601格式并包含时区信息，用于倒序排列","english_description":"Timestamp when the wish was submitted, in ISO 8601 format with timezone, used for newest-first ordering","format":"date-time"}';
COMMENT ON COLUMN wishes.updated_at IS '{"chinese_title":"更新时间","english_title":"Updated At","chinese_description":"祝福记录最后更新的时间戳，由平台字段维护；祝福提交后不可编辑，该值不随访客操作变化","english_description":"Timestamp when the wish record was last updated, maintained by the platform field; wishes are not editable after submission so this value does not change from visitor actions","format":"date-time"}';
COMMENT ON COLUMN wishes.is_deleted IS '{"chinese_title":"删除状态","english_title":"Is Deleted","chinese_description":"软删除标记，默认false；访客无删除权限，正常祝福始终为false","english_description":"Soft delete flag, defaults to false; visitors have no delete permission so a normal wish always stays false"}';
DROP TRIGGER IF EXISTS trigger_update_wishes_updated_at ON wishes;
CREATE TRIGGER trigger_update_wishes_updated_at BEFORE UPDATE ON wishes
  FOR EACH ROW EXECUTE FUNCTION fn_update_updated_at();
CREATE INDEX IF NOT EXISTS idx_wishes_created_at_desc ON wishes (created_at DESC);
ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wishes_select_anon" ON wishes;
CREATE POLICY "wishes_select_anon" ON wishes FOR SELECT TO anon USING (is_visible = true AND is_deleted = false);
DROP POLICY IF EXISTS "wishes_insert_anon" ON wishes;
CREATE POLICY "wishes_insert_anon" ON wishes FOR INSERT TO anon WITH CHECK (is_visible = true AND is_deleted = false);
DROP POLICY IF EXISTS "wishes_select_authenticated" ON wishes;
CREATE POLICY "wishes_select_authenticated" ON wishes FOR SELECT TO authenticated USING (is_visible = true AND is_deleted = false);
DROP POLICY IF EXISTS "wishes_insert_authenticated" ON wishes;
CREATE POLICY "wishes_insert_authenticated" ON wishes FOR INSERT TO authenticated WITH CHECK (is_visible = true AND is_deleted = false);
GRANT SELECT, INSERT ON wishes TO anon;
GRANT SELECT, INSERT ON wishes TO authenticated;