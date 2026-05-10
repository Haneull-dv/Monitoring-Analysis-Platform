import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

async function explainContract() {
  console.log('📘 마스터 계약 vs 수주 차이점 설명\n');
  console.log('='.repeat(80));

  // 1068부대의 모든 수주 조회
  console.log('\n예시 1: 1068부대 (EU-00063)의 계약 히스토리');
  console.log('-'.repeat(80));

  const { data: orders1 } = await supabase
    .from('orders')
    .select('ord_id, cnt_id, company_name, contract_amount, contract_start_date, contract_end_date, change_reason, arr')
    .eq('eu_id', 'EU-00063')
    .order('order_date', { ascending: true });

  if (orders1 && orders1.length > 0) {
    console.log(`\n🏢 고객사: ${orders1[0].company_name}`);
    console.log(`📋 마스터 계약 ID: ${orders1[0].cnt_id}`);
    console.log(`\n총 ${orders1.length}개의 수주 (매년 갱신):\n`);

    orders1.forEach((o, i) => {
      console.log(`${i + 1}번째 수주:`);
      console.log(`   수주ID: ${o.ord_id}`);
      console.log(`   계약기간: ${o.contract_start_date} ~ ${o.contract_end_date}`);
      console.log(`   계약금액: ${o.contract_amount.toLocaleString()}원`);
      console.log(`   ARR: ${o.arr?.toLocaleString()}원`);
      console.log(`   변경사유: ${o.change_reason || '없음'}`);
      console.log('');
    });

    console.log('💡 설명:');
    console.log('   - 마스터 계약(CNT ID)는 하나지만, 매년 갱신하면서 수주(ORD ID)는 3개');
    console.log('   - 마스터 계약 = "1068부대와의 기본 계약 프레임"');
    console.log('   - 수주 = "실제로 돈이 오가는 개별 계약 건"');
  }

  console.log('\n' + '='.repeat(80));

  // 다른 예시: 여러 고객의 계약 개수 확인
  console.log('\n예시 2: 마스터 계약당 수주 개수 (갱신이 많은 순)');
  console.log('-'.repeat(80));

  const { data: contractStats } = await supabase
    .from('orders')
    .select('cnt_id, company_name, eu_id')
    .order('cnt_id');

  if (contractStats) {
    // cnt_id별로 그룹화
    const grouped = contractStats.reduce((acc: any, order: any) => {
      if (!acc[order.cnt_id]) {
        acc[order.cnt_id] = {
          cnt_id: order.cnt_id,
          company_name: order.company_name,
          eu_id: order.eu_id,
          count: 0
        };
      }
      acc[order.cnt_id].count++;
      return acc;
    }, {});

    const sorted = Object.values(grouped)
      .sort((a: any, b: any) => b.count - a.count)
      .slice(0, 10);

    console.log('\n');
    (sorted as any[]).forEach((item, i) => {
      console.log(`${i + 1}. ${item.company_name} (${item.eu_id})`);
      console.log(`   마스터 계약: ${item.cnt_id}`);
      console.log(`   총 수주 횟수: ${item.count}번 (${item.count - 1}번 갱신)`);
      console.log('');
    });
  }

  console.log('='.repeat(80));
  console.log('\n📌 요약:');
  console.log('   • 마스터 계약(CNT ID) = 고객사와의 "기본 계약 틀"');
  console.log('   • 수주(ORD ID) = 실제 "매출이 발생하는 개별 계약 건"');
  console.log('   • 고객이 매년 갱신 → 마스터 계약은 그대로, 새 수주 추가');
  console.log('   • 같은 마스터 계약 아래 여러 수주가 존재 가능\n');
}

explainContract();
