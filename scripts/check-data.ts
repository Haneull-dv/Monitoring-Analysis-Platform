import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

async function checkData() {
  console.log('🔍 Supabase 데이터 확인 중...\n');

  // 고객사 수 확인
  const { count: customerCount, error: customerError } = await supabase
    .from('customers')
    .select('*', { count: 'exact', head: true });

  if (customerError) {
    console.log('❌ 고객사 테이블 오류:', customerError.message);
  } else {
    console.log(`✓ 고객사: ${customerCount}개`);
  }

  // 수주 수 확인
  const { count: orderCount, error: orderError } = await supabase
    .from('orders')
    .select('*', { count: 'exact', head: true });

  if (orderError) {
    console.log('❌ 수주 테이블 오류:', orderError.message);
  } else {
    console.log(`✓ 수주: ${orderCount}개`);
  }

  // 샘플 데이터 1개 조회
  const { data: sampleCustomer } = await supabase
    .from('customers')
    .select('*')
    .limit(1);

  if (sampleCustomer && sampleCustomer.length > 0) {
    console.log('\n📋 샘플 고객 데이터:');
    console.log(sampleCustomer[0]);
  }
}

checkData();
