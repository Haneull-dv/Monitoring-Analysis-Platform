-- Supabase Row Level Security 비활성화
-- Supabase Dashboard > SQL Editor에서 실행하세요

-- 기존 테이블의 RLS 비활성화
ALTER TABLE IF EXISTS customers DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS contracts DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS orders DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS monthly_revenue DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS monthly_arr_snapshot DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS order_backlog DISABLE ROW LEVEL SECURITY;

-- 또는, RLS를 유지하면서 anon 역할에 모든 권한 부여
-- (보안을 위해서는 이 방법을 권장)
/*
CREATE POLICY "Enable all for anon" ON customers FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for anon" ON contracts FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for anon" ON orders FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for anon" ON monthly_revenue FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for anon" ON monthly_arr_snapshot FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Enable all for anon" ON order_backlog FOR ALL TO anon USING (true) WITH CHECK (true);
*/
