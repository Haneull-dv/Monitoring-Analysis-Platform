import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

async function showSampleData() {
  console.log('📋 샘플 데이터 조회\n');
  console.log('='.repeat(80));

  // 고객 샘플 5개
  console.log('\n[고객사 샘플 5개]');
  const { data: customers } = await supabase
    .from('customers')
    .select('eu_id, company_name, domestic_international, first_contract_date')
    .limit(5);

  customers?.forEach((c, i) => {
    console.log(`${i + 1}. ${c.eu_id} - ${c.company_name} (${c.domestic_international}, 첫계약: ${c.first_contract_date})`);
  });

  console.log('\n' + '='.repeat(80));

  // 수주 샘플 5개
  console.log('\n[수주 샘플 5개]');
  const { data: orders } = await supabase
    .from('orders')
    .select('ord_id, cnt_id, company_name, product_type, contract_amount, contract_start_date, contract_end_date, arr')
    .limit(5);

  orders?.forEach((o, i) => {
    console.log(`\n${i + 1}. 수주ID: ${o.ord_id}`);
    console.log(`   계약ID: ${o.cnt_id}`);
    console.log(`   고객사: ${o.company_name}`);
    console.log(`   제품: ${o.product_type}`);
    console.log(`   계약금액: ${o.contract_amount?.toLocaleString()}원`);
    console.log(`   계약기간: ${o.contract_start_date} ~ ${o.contract_end_date}`);
    console.log(`   ARR: ${o.arr?.toLocaleString()}원`);
  });

  console.log('\n' + '='.repeat(80));
}

showSampleData();
