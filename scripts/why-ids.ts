import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

async function showBusinessUseCases() {
  console.log('💼 ID 구분의 실무 활용 예시\n');
  console.log('='.repeat(80));

  // ===== EU ID 활용 =====
  console.log('\n[1] EU ID 활용: "우리의 VIP 고객은 누구인가?"');
  console.log('-'.repeat(80));

  const { data: allOrders } = await supabase
    .from('orders')
    .select('eu_id, company_name, contract_amount, arr');

  if (allOrders) {
    // EU ID별 전체 매출 합계
    const customerRevenue = allOrders.reduce((acc: any, order: any) => {
      if (!acc[order.eu_id]) {
        acc[order.eu_id] = {
          eu_id: order.eu_id,
          company_name: order.company_name,
          totalRevenue: 0,
          totalARR: 0,
          orderCount: 0
        };
      }
      acc[order.eu_id].totalRevenue += order.contract_amount || 0;
      acc[order.eu_id].totalARR += order.arr || 0;
      acc[order.eu_id].orderCount++;
      return acc;
    }, {});

    const topCustomers = Object.values(customerRevenue)
      .sort((a: any, b: any) => b.totalRevenue - a.totalRevenue)
      .slice(0, 10);

    console.log('\n📊 누적 매출 TOP 10 고객사:\n');
    (topCustomers as any[]).forEach((customer, i) => {
      console.log(`${i + 1}. ${customer.company_name} (${customer.eu_id})`);
      console.log(`   💰 누적 매출: ${customer.totalRevenue.toLocaleString()}원`);
      console.log(`   📈 현재 ARR: ${customer.totalARR.toLocaleString()}원`);
      console.log(`   🔄 거래 횟수: ${customer.orderCount}번\n`);
    });

    console.log('💡 활용: 영업팀 → "TOP 10 고객에게 프리미엄 서비스 제공"');
    console.log('💡 활용: 경영진 → "우리 매출의 80%는 누가 만드나?"');
  }

  // ===== CNT ID 활용 =====
  console.log('\n' + '='.repeat(80));
  console.log('\n[2] CNT ID 활용: "어떤 계약 타입이 수익성이 좋은가?"');
  console.log('-'.repeat(80));

  const { data: contracts } = await supabase
    .from('orders')
    .select('cnt_id, company_name, revenue_type, product_type, contract_amount, contract_start_date, contract_end_date, change_reason')
    .order('cnt_id');

  if (contracts) {
    // CNT ID별 통계
    const contractStats = contracts.reduce((acc: any, order: any) => {
      if (!acc[order.cnt_id]) {
        acc[order.cnt_id] = {
          cnt_id: order.cnt_id,
          company_name: order.company_name,
          revenue_type: order.revenue_type,
          product_type: order.product_type,
          renewalCount: 0,
          totalRevenue: 0,
          firstDate: order.contract_start_date,
          lastDate: order.contract_end_date,
          hasChurn: false
        };
      }
      acc[order.cnt_id].renewalCount++;
      acc[order.cnt_id].totalRevenue += order.contract_amount || 0;
      if (order.change_reason === '해지') {
        acc[order.cnt_id].hasChurn = true;
      }
      return acc;
    }, {});

    // 갱신이 많은 계약 (충성도 높음)
    const loyalContracts = Object.values(contractStats)
      .filter((c: any) => !c.hasChurn)
      .sort((a: any, b: any) => b.renewalCount - a.renewalCount)
      .slice(0, 5);

    console.log('\n🏆 갱신율 높은 계약 TOP 5 (고객 충성도 높음):\n');
    (loyalContracts as any[]).forEach((contract, i) => {
      console.log(`${i + 1}. ${contract.company_name}`);
      console.log(`   계약ID: ${contract.cnt_id}`);
      console.log(`   제품: ${contract.product_type} (${contract.revenue_type})`);
      console.log(`   갱신: ${contract.renewalCount}번 (${contract.firstDate} ~ ${contract.lastDate})`);
      console.log(`   누적: ${contract.totalRevenue.toLocaleString()}원\n`);
    });

    console.log('💡 활용: 제품팀 → "이 계약 타입이 고객 만족도가 높다"');
    console.log('💡 활용: CS팀 → "갱신 안 한 계약은 뭐가 문제였나?"');
  }

  // ===== ORD ID 활용 =====
  console.log('\n' + '='.repeat(80));
  console.log('\n[3] ORD ID 활용: "이번 분기 매출은 얼마인가?"');
  console.log('-'.repeat(80));

  const { data: recentOrders } = await supabase
    .from('orders')
    .select('ord_id, company_name, order_date, contract_amount, arr, change_reason')
    .gte('order_date', '2025-01-01')
    .lte('order_date', '2025-12-31')
    .order('order_date', { ascending: false });

  if (recentOrders) {
    console.log(`\n📅 2025년 수주 현황: 총 ${recentOrders.length}건\n`);

    // 변경사유별 분류
    const byChangeReason = recentOrders.reduce((acc: any, order: any) => {
      const reason = order.change_reason || '미분류';
      if (!acc[reason]) {
        acc[reason] = { count: 0, totalAmount: 0, totalARR: 0 };
      }
      acc[reason].count++;
      acc[reason].totalAmount += order.contract_amount || 0;
      acc[reason].totalARR += order.arr || 0;
      return acc;
    }, {});

    Object.entries(byChangeReason).forEach(([reason, stats]: [string, any]) => {
      console.log(`📌 ${reason}:`);
      console.log(`   건수: ${stats.count}건`);
      console.log(`   매출: ${stats.totalAmount.toLocaleString()}원`);
      console.log(`   ARR: ${stats.totalARR.toLocaleString()}원\n`);
    });

    console.log('💡 활용: 재무팀 → "분기별 매출 집계 및 세금 신고"');
    console.log('💡 활용: 영업팀 → "신규 vs 갱신 vs 업셀 비율 분석"');
    console.log('💡 활용: 경영진 → "NRR(순수익 유지율) 계산"');
  }

  // ===== 종합 활용 =====
  console.log('\n' + '='.repeat(80));
  console.log('\n[4] 종합 활용 예시: "SK텔레콤은 우리에게 얼마나 중요한 고객인가?"');
  console.log('-'.repeat(80));

  const { data: sktOrders } = await supabase
    .from('orders')
    .select('*')
    .eq('eu_id', 'EU-00015')
    .order('order_date');

  if (sktOrders && sktOrders.length > 0) {
    console.log(`\n🏢 고객사: ${sktOrders[0].company_name}`);
    console.log(`🆔 EU ID: ${sktOrders[0].eu_id}\n`);

    const totalRevenue = sktOrders.reduce((sum, o) => sum + (o.contract_amount || 0), 0);
    const currentARR = sktOrders[sktOrders.length - 1].arr || 0;
    const firstDate = sktOrders[0].order_date;
    const contractCount = new Set(sktOrders.map(o => o.cnt_id)).size;

    console.log(`📊 고객 분석:`);
    console.log(`   • 최초 거래일: ${firstDate}`);
    console.log(`   • 거래 기간: ${((new Date().getTime() - new Date(firstDate).getTime()) / (1000 * 60 * 60 * 24 * 365)).toFixed(1)}년`);
    console.log(`   • 마스터 계약 수: ${contractCount}개`);
    console.log(`   • 총 수주 횟수: ${sktOrders.length}번`);
    console.log(`   • 누적 매출: ${totalRevenue.toLocaleString()}원`);
    console.log(`   • 현재 ARR: ${currentARR.toLocaleString()}원`);
    console.log(`   • 평균 거래 금액: ${(totalRevenue / sktOrders.length).toLocaleString()}원\n`);

    console.log(`💡 활용: "SK텔레콤은 ${((new Date().getTime() - new Date(firstDate).getTime()) / (1000 * 60 * 60 * 24 * 365)).toFixed(0)}년 단골 고객, VIP 대우 필요"`);
  }

  console.log('\n' + '='.repeat(80));
  console.log('\n📌 결론: 왜 3단계 ID가 필요한가?');
  console.log('\n   EU ID  → 고객 관리 (누가 우리 VIP? 이탈 위험은?)');
  console.log('   CNT ID → 계약 관리 (어떤 상품이 잘 팔려? 갱신율은?)');
  console.log('   ORD ID → 거래 관리 (매출 집계, 인보이스, 세금)');
  console.log('\n   세 가지 관점으로 데이터를 보면 → 더 똑똑한 의사결정!\n');
}

showBusinessUseCases();
