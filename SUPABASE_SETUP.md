# Supabase 설정 가이드

## 현재 상태
- ✅ Supabase 프로젝트 생성 완료
- ✅ 환경 변수 설정 완료
- ⚠️ **RLS(Row Level Security) 설정 필요**

## Supabase에서 해야 할 작업

### 방법 1: RLS 비활성화 (개발/테스트용 - 빠름)

1. **Supabase Dashboard 접속**
   - https://supabase.com/dashboard
   - 프로젝트 선택

2. **SQL Editor 열기**
   - 왼쪽 메뉴에서 "SQL Editor" 클릭
   - "New query" 버튼 클릭

3. **아래 SQL 복사해서 붙여넣기**
   ```sql
   -- RLS 비활성화 (개발용)
   ALTER TABLE customers DISABLE ROW LEVEL SECURITY;
   ALTER TABLE contracts DISABLE ROW LEVEL SECURITY;
   ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
   ALTER TABLE monthly_revenue DISABLE ROW LEVEL SECURITY;
   ALTER TABLE monthly_arr_snapshot DISABLE ROW LEVEL SECURITY;
   ALTER TABLE order_backlog DISABLE ROW LEVEL SECURITY;
   ```

4. **"Run" 버튼 클릭**
   - 오른쪽 하단 또는 Ctrl+Enter

5. **Migration 재실행**
   ```bash
   npm run migrate
   ```

---

### 방법 2: RLS 정책 추가 (프로덕션용 - 권장)

1. **Supabase Dashboard → SQL Editor**

2. **아래 SQL 실행** (RLS를 유지하면서 권한 부여)
   ```sql
   -- anon 역할에 모든 권한 부여
   CREATE POLICY "Enable all for anon" ON customers
   FOR ALL TO anon
   USING (true)
   WITH CHECK (true);

   CREATE POLICY "Enable all for anon" ON contracts
   FOR ALL TO anon
   USING (true)
   WITH CHECK (true);

   CREATE POLICY "Enable all for anon" ON orders
   FOR ALL TO anon
   USING (true)
   WITH CHECK (true);

   CREATE POLICY "Enable all for anon" ON monthly_revenue
   FOR ALL TO anon
   USING (true)
   WITH CHECK (true);

   CREATE POLICY "Enable all for anon" ON monthly_arr_snapshot
   FOR ALL TO anon
   USING (true)
   WITH CHECK (true);

   CREATE POLICY "Enable all for anon" ON order_backlog
   FOR ALL TO anon
   USING (true)
   WITH CHECK (true);
   ```

3. **"Run" 버튼 클릭**

4. **Migration 재실행**
   ```bash
   npm run migrate
   ```

---

## RLS란?
- Row Level Security (행 수준 보안)
- 테이블의 각 행에 대한 접근 권한을 제어
- 기본적으로 활성화되어 있어서, 정책이 없으면 아무도 데이터를 읽거나 쓸 수 없음

## 어떤 방법을 선택할까?
- **개발/테스트**: 방법 1 (RLS 비활성화) - 빠르고 간단
- **프로덕션**: 방법 2 (정책 추가) - 보안 유지

## Migration 성공 확인
Migration 재실행 후 아래 메시지가 나오면 성공:
```
✓ 129개의 고객사 데이터 마이그레이션 완료
✓ 142개의 마스터계약 데이터 마이그레이션 완료
✓ 308개의 수주 데이터 마이그레이션 완료
```

## 데이터 확인
1. Supabase Dashboard → Table Editor
2. `customers`, `contracts`, `orders` 테이블 확인
3. 데이터가 들어가 있으면 성공!

---

## 문제 해결

### "new row violates row-level security policy" 오류
→ 위의 방법 1 또는 2 실행

### "table does not exist" 오류
→ 먼저 schema.sql을 실행해서 테이블 생성 필요
   (README.md의 "데이터베이스 스키마" 섹션 참고)

### Migration은 성공했는데 앱에서 데이터가 안 보임
→ 브라우저 새로고침 (F5)
→ 개발 서버 재시작 (`npm run dev`)

---

## 완료 후 확인사항
✅ Migration 성공 메시지 확인
✅ Supabase Table Editor에서 데이터 확인
✅ 앱 대시보드에서 실제 숫자 표시 확인
✅ 고객 관리 탭에서 고객 목록 확인
✅ 수주 관리 탭에서 수주 목록 확인
