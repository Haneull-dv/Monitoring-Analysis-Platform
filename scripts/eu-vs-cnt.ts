import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

async function compareEuIdAndCntId() {
  console.log('🔍 EU ID vs 마스터 계약 ID 차이점\n');
  console.log('='.repeat(80));

  // 한 고객사가 여러 마스터 계약을 가진 경우 찾기
  console.log('\n핵심: 한 고객사(EU ID)가 여러 마스터 계약(CNT ID)을 가질 수 있다!\n');
  console.log('-'.repeat(80));

  // 국가정보원A의 모든 마스터 계약 조회
  const { data: orders1 } = await supabase
    .from('orders')
    .select('eu_id, company_name, cnt_id, product_type, revenue_type, ord_id, contract_start_date, contract_amount')
    .eq('eu_id', 'EU-00001')
    .order('cnt_id')
    .order('order_date');

  if (orders1) {
    console.log(`\n예시 1: ${orders1[0].company_name} (${orders1[0].eu_id})`);

    // cnt_id별로 그룹화
    const grouped = orders1.reduce((acc: any, order: any) => {
      if (!acc[order.cnt_id]) {
        acc[order.cnt_id] = [];
      }
      acc[order.cnt_id].push(order);
      return acc;
    }, {});

    const cntIds = Object.keys(grouped);
    console.log(`\n이 고객사는 총 ${cntIds.length}개의 마스터 계약을 보유!\n`);

    cntIds.forEach((cntId, i) => {
      const ordersInContract = grouped[cntId];
      console.log(`\n${i + 1}번째 마스터 계약: ${cntId}`);
      console.log(`   제품: ${ordersInContract[0].product_type}`);
      console.log(`   매출형태: ${ordersInContract[0].revenue_type}`);
      console.log(`   수주 횟수: ${ordersInContract.length}번\n`);

      ordersInContract.forEach((o: any, j: number) => {
        console.log(`   ${j + 1}. ${o.ord_id} (${o.contract_start_date}) - ${o.contract_amount.toLocaleString()}원`);
      });
    });

    console.log('\n💡 해석:');
    console.log(`   - ${orders1[0].company_name}는 "1개의 고객사(EU ID)"이지만`);
    console.log(`   - "${cntIds.length}개의 다른 마스터 계약(CNT ID)"을 체결`);
    console.log(`   - 각 마스터 계약은 다른 제품이나 다른 용도일 수 있음`);
  }

  console.log('\n' + '='.repeat(80));

  // 다른 예시들
  console.log('\n예시 2: 여러 마스터 계약을 가진 고객사들\n');
  console.log('-'.repeat(80));

  const { data: allOrders } = await supabase
    .from('orders')
    .select('eu_id, company_name, cnt_id')
    .order('eu_id');

  if (allOrders) {
    // EU ID별로 고유한 CNT ID 개수 계산
    const euStats = allOrders.reduce((acc: any, order: any) => {
      if (!acc[order.eu_id]) {
        acc[order.eu_id] = {
          eu_id: order.eu_id,
          company_name: order.company_name,
          cntIds: new Set()
        };
      }
      acc[order.eu_id].cntIds.add(order.cnt_id);
      return acc;
    }, {});

    const multiContractCustomers = Object.values(euStats)
      .map((stat: any) => ({
        ...stat,
        contractCount: stat.cntIds.size,
        cntIds: Array.from(stat.cntIds)
      }))
      .filter((stat: any) => stat.contractCount > 1)
      .sort((a: any, b: any) => b.contractCount - a.contractCount)
      .slice(0, 10);

    console.log('');
    multiContractCustomers.forEach((customer: any, i: number) => {
      console.log(`${i + 1}. ${customer.company_name} (${customer.eu_id})`);
      console.log(`   마스터 계약 수: ${customer.contractCount}개`);
      customer.cntIds.forEach((cntId: string, j: number) => {
        console.log(`   ${j + 1}) ${cntId}`);
      });
      console.log('');
    });
  }

  console.log('='.repeat(80));
  console.log('\n📌 결론:');
  console.log('\n   EU ID (고객사)        = 회사 자체 (예: 삼성전자, 네이버)');
  console.log('   CNT ID (마스터 계약)  = 특정 제품/서비스에 대한 계약 (예: Xarvis 계약, Quaxar 계약)');
  console.log('   ORD ID (수주)         = 개별 거래 (예: 2023년 계약, 2024년 갱신)');
  console.log('\n   관계: EU ID (1) : CNT ID (N) : ORD ID (M)');
  console.log('         한 고객사는 여러 마스터 계약 가능');
  console.log('         한 마스터 계약은 여러 수주 가능\n');
}

compareEuIdAndCntId();
