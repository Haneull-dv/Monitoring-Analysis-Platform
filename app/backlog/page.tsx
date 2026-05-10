'use client';

import { styles } from '@/lib/styles';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';

interface Backlog {
  ord_id: string;
  company_name: string;
  product_type: string;
  contract_amount: number;
  recognized_amount: number;
  backlog_amount: number;
  contract_start_date: string;
  contract_end_date: string;
}

export default function Backlog() {
  const [backlogs, setBacklogs] = useState<Backlog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBacklog();
  }, []);

  async function loadBacklog() {
    try {
      // 수주 데이터 조회
      const { data: orders, error } = await supabase
        .from('orders')
        .select('ord_id, company_name, product_type, contract_amount, contract_start_date, contract_end_date, revenue_type')
        .order('contract_start_date', { ascending: false })
        .limit(100);

      if (error) {
        console.error('수주잔고 데이터 로딩 오류:', error);
      } else if (orders) {
        // 각 수주별로 인식된 금액과 잔고 계산
        const backlogData = orders.map(order => {
          const today = new Date();
          const startDate = new Date(order.contract_start_date);
          const endDate = new Date(order.contract_end_date);

          let recognizedAmount = 0;
          let backlogAmount = order.contract_amount;

          if (order.revenue_type === '구독형') {
            // 기간 안분 계산
            const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
            const elapsedDays = Math.max(0, Math.min(
              Math.ceil((today.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)),
              totalDays
            ));

            recognizedAmount = (order.contract_amount / totalDays) * elapsedDays;
            backlogAmount = order.contract_amount - recognizedAmount;
          } else if (order.revenue_type === '구축형' || order.revenue_type === '용역') {
            // 완성기준 - 계약종료일 이후에만 인식
            if (today > endDate) {
              recognizedAmount = order.contract_amount;
              backlogAmount = 0;
            }
          }

          return {
            ord_id: order.ord_id,
            company_name: order.company_name,
            product_type: order.product_type,
            contract_amount: order.contract_amount,
            recognized_amount: Math.round(recognizedAmount),
            backlog_amount: Math.round(backlogAmount),
            contract_start_date: order.contract_start_date,
            contract_end_date: order.contract_end_date,
          };
        });

        setBacklogs(backlogData);
      }
    } catch (error) {
      console.error('수주잔고 데이터 로딩 오류:', error);
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('ko-KR').format(value);
  }

  function getProgressPercentage(recognized: number, total: number): number {
    if (total === 0) return 0;
    return Math.round((recognized / total) * 100);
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

  const totalBacklog = backlogs.reduce((sum, b) => sum + b.backlog_amount, 0);
  const totalRecognized = backlogs.reduce((sum, b) => sum + b.recognized_amount, 0);
  const totalContract = backlogs.reduce((sum, b) => sum + b.contract_amount, 0);

  return (
    <div className={styles.page.container}>
      {/* Page Header */}
      <div className="mb-12">
        <h1 className={styles.heading.h1}>수주잔고</h1>
        <p className={styles.heading.subtitle}>월별 수주잔고 현황을 확인하세요</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>총 계약금액</h3>
          <p className={styles.stat.value}>{formatCurrency(totalContract)}</p>
          <p className="text-xs text-consulting-slate-500 mt-2">원</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>인식 완료</h3>
          <p className={styles.stat.value}>{formatCurrency(totalRecognized)}</p>
          <p className="text-xs text-consulting-slate-500 mt-2">원</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>수주잔고</h3>
          <p className={styles.stat.value}>{formatCurrency(totalBacklog)}</p>
          <p className="text-xs text-consulting-slate-500 mt-2">원</p>
        </div>
      </div>

      {/* Content Card */}
      <div className={styles.card.noPadding}>
        <div className="px-6 py-4 border-b border-consulting-slate-200">
          <h2 className={styles.heading.h3}>수주별 잔고 현황</h2>
        </div>

        <div className={styles.table.wrapper}>
          {backlogs.length > 0 ? (
            <table className={styles.table.base}>
              <thead className={styles.table.header.row}>
                <tr>
                  <th className={styles.table.header.cell}>수주 ID</th>
                  <th className={styles.table.header.cell}>고객사</th>
                  <th className={styles.table.header.cell}>제품</th>
                  <th className={styles.table.header.cell}>계약금액</th>
                  <th className={styles.table.header.cell}>인식금액</th>
                  <th className={styles.table.header.cell}>잔고</th>
                  <th className={styles.table.header.cell}>인식율</th>
                  <th className={styles.table.header.cell}>계약기간</th>
                </tr>
              </thead>
              <tbody>
                {backlogs.map((backlog) => {
                  const progress = getProgressPercentage(backlog.recognized_amount, backlog.contract_amount);
                  return (
                    <tr key={backlog.ord_id} className={styles.table.body.row}>
                      <td className={styles.table.body.cell}>{backlog.ord_id}</td>
                      <td className={styles.table.body.cell + ' font-medium'}>{backlog.company_name}</td>
                      <td className={styles.table.body.cell}>{backlog.product_type}</td>
                      <td className={styles.table.body.cell + ' text-right'}>{formatCurrency(backlog.contract_amount)}원</td>
                      <td className={styles.table.body.cell + ' text-right'}>{formatCurrency(backlog.recognized_amount)}원</td>
                      <td className={styles.table.body.cell + ' text-right font-semibold'}>{formatCurrency(backlog.backlog_amount)}원</td>
                      <td className={styles.table.body.cell}>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-consulting-slate-100 h-2 max-w-20">
                            <div
                              className="bg-consulting-navy h-2"
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <span className="text-xs text-consulting-slate-600">{progress}%</span>
                        </div>
                      </td>
                      <td className={styles.table.body.cell + ' text-xs'}>
                        {backlog.contract_start_date} ~ {backlog.contract_end_date}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-6">
              <div className="text-center text-consulting-slate-400 py-16 border border-dashed border-consulting-slate-200">
                수주잔고 데이터가 없습니다
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
