/**
 * 엑셀 데이터를 Supabase로 마이그레이션하는 스크립트
 *
 * 사용법:
 * 1. .env.local 파일에 Supabase 연결 정보 설정
 * 2. npx tsx scripts/migrate-excel-to-supabase.ts
 */

import * as XLSX from 'xlsx';
import { createClient } from '@supabase/supabase-js';
import * as path from 'path';
import * as dotenv from 'dotenv';

// .env.local 파일 로드
dotenv.config({ path: '.env.local' });

// Supabase 클라이언트 설정
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase 환경 변수가 설정되지 않았습니다.');
  console.error('   NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl);
  console.error('   NEXT_PUBLIC_SUPABASE_ANON_KEY:', supabaseKey ? '설정됨' : '미설정');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// 엑셀 파일 경로
const EXCEL_FILE_PATH = path.join(__dirname, '../../수주관리_전략실_vd 20260507.xlsx');

// 날짜 변환 헬퍼 함수
function parseExcelDate(value: any): string | null {
  if (!value) return null;

  try {
    // Excel 날짜는 1900-01-01부터의 일수로 저장됨
    if (typeof value === 'number') {
      const date = XLSX.SSF.parse_date_code(value);
      if (date) {
        return `${date.y}-${String(date.m).padStart(2, '0')}-${String(date.d).padStart(2, '0')}`;
      }
    }

    // 문자열로 된 날짜
    if (typeof value === 'string') {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
    }

    // Date 객체
    if (value instanceof Date && !isNaN(value.getTime())) {
      return value.toISOString().split('T')[0];
    }

    return null;
  } catch (e) {
    console.warn('날짜 변환 실패:', value);
    return null;
  }
}

async function migrateCustomers() {
  console.log('고객사 데이터 마이그레이션 시작...');

  const workbook = XLSX.readFile(EXCEL_FILE_PATH);
  const sheet = workbook.Sheets['고객등록'];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

  // 헤더 제외하고 데이터 추출 (첫 행은 헤더이므로 제외)
  const customers = data.slice(1)
    .filter(row => {
      // 필수 필드 검증: EU ID와 법인명이 있어야 함
      const hasEuId = row[0] && typeof row[0] === 'string' && row[0].startsWith('EU');
      const hasCompanyName = row[1] && typeof row[1] === 'string' && row[1].trim().length > 0;
      return hasEuId && hasCompanyName;
    })
    .map((row) => ({
      eu_id: row[0],
      company_name: row[1],
      business_number: row[2] || null,
      domestic_international: row[3] || null,
      country_code: row[4] || null,
      industry: row[5] || null,
      customer_size: row[6] || null,
      first_contract_date: parseExcelDate(row[7]),
      customer_status: row[8] || 'Active',
      registration_date: parseExcelDate(row[9]) || new Date().toISOString().split('T')[0],
      notes: row[10] || null,
    }));

  console.log(`  처리할 고객 수: ${customers.length}`);

  // RLS 우회를 위해 upsert 사용
  const { data: insertedData, error } = await supabase
    .from('customers')
    .upsert(customers, { onConflict: 'eu_id', ignoreDuplicates: false });

  if (error) {
    console.error('고객사 데이터 삽입 오류:', error);
    console.error('  첫 번째 고객 샘플:', customers[0]);
  } else {
    console.log(`✓ ${customers.length}개의 고객사 데이터 마이그레이션 완료`);
  }
}

async function migrateOrders() {
  console.log('수주 데이터 마이그레이션 시작...');

  const workbook = XLSX.readFile(EXCEL_FILE_PATH);
  const sheet = workbook.Sheets['수주입력'];
  const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

  // 헤더 제외하고 데이터 추출 (ORD로 시작하는 ID만)
  const orders = data.slice(1)
    .filter(row => {
      // 필수 필드 검증
      const hasOrdId = row[0] && typeof row[0] === 'string' && row[0].startsWith('ORD');
      const hasCompanyName = row[4] && typeof row[4] === 'string';
      const hasContractEndDate = row[12]; // contract_end_date는 NOT NULL
      return hasOrdId && hasCompanyName && hasContractEndDate;
    })
    .map((row) => ({
      ord_id: row[0],
      cnt_id: row[1],
      revision: row[2] || null,
      eu_id: row[3],
      company_name: row[4],
      sales_method: row[5] || null,
      distributor_name: row[6] || null,
      product_type: row[7],
      revenue_type: row[8],
      contract_amount: typeof row[9] === 'number' ? row[9] : 0,
      order_date: parseExcelDate(row[10]),
      contract_start_date: parseExcelDate(row[11]),
      contract_end_date: parseExcelDate(row[12]),
      contract_months: typeof row[13] === 'number' ? row[13] : null,
      monthly_amount: typeof row[14] === 'number' ? row[14] : null,
      arr: typeof row[15] === 'number' ? row[15] : null,
      revenue_recognition_basis: row[16] || null,
      sales_representative: row[17] || null,
      domestic_international: row[18] || null,
      country_code: row[19] || null,
      change_reason: row[20] || null,
      notes: row[21] || null,
    }));

  console.log(`  처리할 수주 수: ${orders.length}`);

  // 먼저 마스터계약 데이터 추출 및 삽입 (중복 제거)
  const uniqueContracts = Array.from(
    new Map(orders.map(o => [
      o.cnt_id,
      {
        cnt_id: o.cnt_id,
        eu_id: o.eu_id,
        product_type: o.product_type,
        revenue_type: o.revenue_type,
      }
    ])).values()
  ).filter(c => c.cnt_id); // cnt_id가 있는 것만

  console.log(`  처리할 마스터계약 수: ${uniqueContracts.length}`);

  const { error: contractError } = await supabase
    .from('contracts')
    .upsert(uniqueContracts, { onConflict: 'cnt_id', ignoreDuplicates: false });

  if (contractError) {
    console.error('마스터계약 데이터 삽입 오류:', contractError);
    console.error('  첫 번째 계약 샘플:', uniqueContracts[0]);
  } else {
    console.log(`✓ ${uniqueContracts.length}개의 마스터계약 데이터 마이그레이션 완료`);
  }

  // 수주 데이터 삽입
  const { data: insertedData, error: orderError } = await supabase
    .from('orders')
    .upsert(orders, { onConflict: 'ord_id', ignoreDuplicates: false });

  if (orderError) {
    console.error('수주 데이터 삽입 오류:', orderError);
    console.error('  첫 번째 수주 샘플:', orders[0]);
  } else {
    console.log(`✓ ${orders.length}개의 수주 데이터 마이그레이션 완료`);
  }
}

async function migrateMonthlyRevenue() {
  console.log('월별 매출 데이터 마이그레이션 시작...');

  const workbook = XLSX.readFile(EXCEL_FILE_PATH);
  const sheet = workbook.Sheets['분석_raw'];
  const data = XLSX.utils.sheet_to_json(sheet) as any[];

  const monthlyRevenue = data.map((row) => ({
    ord_id: 'ORD-UNKNOWN', // 실제로는 수주ID 매핑 필요
    year: row.year,
    month: row.month,
    amount: row.amt,
    company_name: row['법인명'],
    product_type: row['제품구분'],
    revenue_type: row['매출형태'] || null,
    sales_method: row['판매방법'],
    domestic_international: row['국내외'],
  })).filter(r => r.year && r.month);

  // 주의: 이 데이터는 수주ID가 없어서 직접 매핑이 필요합니다.
  console.log('⚠ 월별 매출 데이터는 수주ID 매핑이 필요하여 스킵합니다.');
  console.log(`  총 ${monthlyRevenue.length}개 레코드 확인됨`);
}

async function main() {
  console.log('=== 엑셀 → Supabase 마이그레이션 시작 ===\n');

  try {
    await migrateCustomers();
    await migrateOrders();
    await migrateMonthlyRevenue();

    console.log('\n=== 마이그레이션 완료 ===');
  } catch (error) {
    console.error('마이그레이션 중 오류 발생:', error);
  }
}

main();
