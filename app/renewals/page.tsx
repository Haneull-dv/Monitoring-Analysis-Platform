'use client';

import { styles } from '@/lib/styles';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

interface Renewal {
  ord_id: string;
  eu_id: string;
  company_name: string;
  product_type: string;
  contract_amount: number;
  contract_end_date: string;
  arr: number | null;
  daysUntilExpiry: number;
  isRenewed: boolean;
}

export default function Renewals() {
  const [renewals, setRenewals] = useState<Renewal[]>([]);
  const [stats, setStats] = useState({
    thisMonth: 0,
    nextMonth: 0,
    within3Months: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRenewals();
  }, []);

  async function loadRenewals() {
    try {
      const today = new Date();
      const in60Days = new Date(today);
      in60Days.setDate(today.getDate() + 60);

      const { data, error } = await supabase
        .from('orders')
        .select('ord_id, eu_id, company_name, product_type, contract_amount, contract_end_date, arr')
        .gte('contract_end_date', today.toISOString().split('T')[0])
        .lte('contract_end_date', in60Days.toISOString().split('T')[0])
        .eq('revenue_type', '구독형')
        .order('contract_end_date', { ascending: true });

      if (error) {
        console.error('갱신 데이터 로딩 오류:', error);
      } else if (data) {
        const renewalsWithDays = data.map(order => {
          const endDate = new Date(order.contract_end_date);
          const daysUntilExpiry = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

          return {
            ...order,
            daysUntilExpiry,
            isRenewed: false, // 실제로는 갱신 테이블에서 확인해야 함
          };
        });

        setRenewals(renewalsWithDays);

        // 통계 계산
        const thisMonthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        const nextMonthEnd = new Date(today.getFullYear(), today.getMonth() + 2, 0);
        const in3MonthsEnd = new Date(today.getFullYear(), today.getMonth() + 3, 0);

        const thisMonth = renewalsWithDays.filter(r => new Date(r.contract_end_date) <= thisMonthEnd).length;
        const nextMonth = renewalsWithDays.filter(r => {
          const endDate = new Date(r.contract_end_date);
          return endDate > thisMonthEnd && endDate <= nextMonthEnd;
        }).length;
        const within3Months = renewalsWithDays.filter(r => new Date(r.contract_end_date) <= in3MonthsEnd).length;

        setStats({ thisMonth, nextMonth, within3Months });
      }
    } catch (error) {
      console.error('갱신 데이터 로딩 오류:', error);
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('ko-KR').format(value);
  }

  function getDaysLabel(days: number): { text: string; color: string } {
    if (days <= 7) {
      return { text: `D-${days}`, color: 'text-red-600 font-semibold' };
    } else if (days <= 30) {
      return { text: `D-${days}`, color: 'text-orange-600' };
    } else {
      return { text: `D-${days}`, color: 'text-consulting-slate-600' };
    }
  }

  if (loading) {
    return (
      <div className={styles.page.container}>
        <div className="flex items-center justify-center h-screen">
          <div className="text-consulting-slate-500">데이터 로딩 중...</div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page.container}>
      {/* Page Header */}
      <div className="mb-12">
        <h1 className={styles.heading.h1}>갱신 현황</h1>
        <p className={styles.heading.subtitle}>계약 갱신 예정 고객을 확인하세요</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>이번 달 만료</h3>
          <p className={styles.stat.value}>{stats.thisMonth}</p>
          <p className="text-xs text-consulting-slate-500 mt-2">건</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>다음 달 만료</h3>
          <p className={styles.stat.value}>{stats.nextMonth}</p>
          <p className="text-xs text-consulting-slate-500 mt-2">건</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>3개월 내 만료</h3>
          <p className={styles.stat.value}>{stats.within3Months}</p>
          <p className="text-xs text-consulting-slate-500 mt-2">건</p>
        </div>
      </div>

      {/* Content Card */}
      <div className={styles.card.noPadding}>
        <div className="px-6 py-4 border-b border-consulting-slate-200">
          <h2 className={styles.heading.h3}>D-60 이내 만료 계약</h2>
        </div>

        <div className={styles.table.wrapper}>
          {renewals.length > 0 ? (
            <table className={styles.table.base}>
              <thead className={styles.table.header.row}>
                <tr>
                  <th className={styles.table.header.cell}>수주 ID</th>
                  <th className={styles.table.header.cell}>고객사</th>
                  <th className={styles.table.header.cell}>제품</th>
                  <th className={styles.table.header.cell}>계약금액</th>
                  <th className={styles.table.header.cell}>ARR</th>
                  <th className={styles.table.header.cell}>계약종료일</th>
                  <th className={styles.table.header.cell}>남은 일수</th>
                  <th className={styles.table.header.cell}>갱신상태</th>
                </tr>
              </thead>
              <tbody>
                {renewals.map((renewal) => {
                  const daysLabel = getDaysLabel(renewal.daysUntilExpiry);
                  return (
                    <tr key={renewal.ord_id} className={styles.table.body.row}>
                      <td className={styles.table.body.cell}>{renewal.ord_id}</td>
                      <td className={styles.table.body.cell + ' font-medium'}>{renewal.company_name}</td>
                      <td className={styles.table.body.cell}>{renewal.product_type}</td>
                      <td className={styles.table.body.cell + ' text-right'}>{formatCurrency(renewal.contract_amount)}원</td>
                      <td className={styles.table.body.cell + ' text-right'}>
                        {renewal.arr ? formatCurrency(renewal.arr) + '원' : '-'}
                      </td>
                      <td className={styles.table.body.cell}>{renewal.contract_end_date}</td>
                      <td className={styles.table.body.cell}>
                        <span className={daysLabel.color}>{daysLabel.text}</span>
                      </td>
                      <td className={styles.table.body.cell}>
                        <span className={renewal.isRenewed ? styles.badge.variants.success : styles.badge.variants.warning}>
                          {renewal.isRenewed ? '갱신완료' : '미완료'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-6">
              <div className="text-center text-consulting-slate-400 py-16 border border-dashed border-consulting-slate-200">
                60일 이내 만료 예정 계약이 없습니다
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
