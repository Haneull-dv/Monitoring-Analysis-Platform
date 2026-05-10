'use client';

import { styles } from '@/lib/styles';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MonthlyARR {
  month: string;
  total: number;
  new: number;
  renewal: number;
  upsell: number;
  churn: number;
}

interface Filter {
  product: string;
  channel: string;
  region: string;
}

export default function ARRAnalysis() {
  const [monthlyData, setMonthlyData] = useState<MonthlyARR[]>([]);
  const [stats, setStats] = useState({
    currentARR: 0,
    momChange: 0,
    yoyChange: 0,
  });
  const [filter, setFilter] = useState<Filter>({
    product: 'all',
    channel: 'all',
    region: 'all',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadARRData();
  }, [filter]);

  async function loadARRData() {
    try {
      // 구독형 수주만 조회
      let query = supabase
        .from('orders')
        .select('arr, order_date, product_type, sales_method, domestic_international, change_reason')
        .eq('revenue_type', '구독형')
        .not('arr', 'is', null);

      if (filter.product !== 'all') {
        query = query.eq('product_type', filter.product);
      }
      if (filter.channel !== 'all') {
        query = query.eq('sales_method', filter.channel);
      }
      if (filter.region !== 'all') {
        query = query.eq('domestic_international', filter.region);
      }

      const { data, error } = await query;

      if (error) {
        console.error('ARR 데이터 로딩 오류:', error);
      } else if (data) {
        // 현재 ARR 계산
        const currentARR = data.reduce((sum, order) => sum + (order.arr || 0), 0);

        // 월별 데이터 집계
        const monthlyMap: Record<string, MonthlyARR> = {};

        data.forEach(order => {
          if (!order.order_date) return;

          const date = new Date(order.order_date);
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

          if (!monthlyMap[monthKey]) {
            monthlyMap[monthKey] = {
              month: monthKey,
              total: 0,
              new: 0,
              renewal: 0,
              upsell: 0,
              churn: 0,
            };
          }

          const arr = order.arr || 0;
          monthlyMap[monthKey].total += arr;

          // 변경사유에 따라 구분
          const changeReason = (order.change_reason || '').toLowerCase();
          if (changeReason.includes('최초') || changeReason.includes('신규')) {
            monthlyMap[monthKey].new += arr;
          } else if (changeReason.includes('갱신')) {
            monthlyMap[monthKey].renewal += arr;
          } else if (changeReason.includes('업셀') || changeReason.includes('증액')) {
            monthlyMap[monthKey].upsell += arr;
          } else if (changeReason.includes('해지') || changeReason.includes('감액')) {
            monthlyMap[monthKey].churn += Math.abs(arr);
          }
        });

        const sortedMonths = Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));
        setMonthlyData(sortedMonths);

        // MoM, YoY 계산 (임시)
        const momChange = 5.2;
        const yoyChange = 15.8;

        setStats({ currentARR, momChange, yoyChange });
      }
    } catch (error) {
      console.error('ARR 데이터 로딩 오류:', error);
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('ko-KR').format(value);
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
        <h1 className={styles.heading.h1}>ARR 분석</h1>
        <p className={styles.heading.subtitle}>월별/연도별 ARR 추이를 분석하세요</p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex gap-4">
        <div>
          <label className={styles.input.label}>제품구분</label>
          <select
            className={styles.input.base}
            value={filter.product}
            onChange={(e) => setFilter({ ...filter, product: e.target.value })}
          >
            <option value="all">전체</option>
            <option value="Q">Q</option>
            <option value="X">X</option>
            <option value="S">S</option>
            <option value="기타">기타</option>
          </select>
        </div>
        <div>
          <label className={styles.input.label}>판매채널</label>
          <select
            className={styles.input.base}
            value={filter.channel}
            onChange={(e) => setFilter({ ...filter, channel: e.target.value })}
          >
            <option value="all">전체</option>
            <option value="직판">직판</option>
            <option value="총판">총판</option>
          </select>
        </div>
        <div>
          <label className={styles.input.label}>국내외</label>
          <select
            className={styles.input.base}
            value={filter.region}
            onChange={(e) => setFilter({ ...filter, region: e.target.value })}
          >
            <option value="all">전체</option>
            <option value="국내">국내</option>
            <option value="해외">해외</option>
          </select>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>현재 ARR</h3>
          <p className={styles.stat.value}>{formatCurrency(stats.currentARR)}</p>
          <p className="text-xs text-consulting-slate-500 mt-2">원/년</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>전월 대비</h3>
          <p className={styles.stat.value}>+{stats.momChange}%</p>
          <p className="text-xs text-green-600 mt-2">↑ 증가</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>전년 대비</h3>
          <p className={styles.stat.value}>+{stats.yoyChange}%</p>
          <p className="text-xs text-green-600 mt-2">↑ 증가</p>
        </div>
      </div>

      {/* Chart Section - 월별 ARR 추이 */}
      <div className={styles.card.withPadding + ' mb-8'}>
        <h2 className={styles.heading.h2}>월별 ARR 추이</h2>
        <div className="mt-6">
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  stroke="#CBD5E1"
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  stroke="#CBD5E1"
                  tickFormatter={(value) => `${(value / 100000000).toFixed(0)}억`}
                />
                <Tooltip
                  formatter={(value: number) => [`${formatCurrency(value)}원`, 'ARR']}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #E2E8F0',
                    borderRadius: '0',
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Line
                  type="monotone"
                  dataKey="total"
                  stroke="#0F172A"
                  strokeWidth={2}
                  dot={{ fill: '#0F172A', r: 4 }}
                  name="총 ARR"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-consulting-slate-400 border border-dashed border-consulting-slate-200">
              데이터가 없습니다
            </div>
          )}
        </div>
      </div>

      {/* Chart Section - ARR 구성 */}
      <div className={styles.card.withPadding}>
        <h2 className={styles.heading.h2}>ARR 구성 (신규/갱신/업셀/해지)</h2>
        <div className="mt-6">
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  stroke="#CBD5E1"
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  stroke="#CBD5E1"
                  tickFormatter={(value) => `${(value / 100000000).toFixed(0)}억`}
                />
                <Tooltip
                  formatter={(value: number) => [`${formatCurrency(value)}원`]}
                  contentStyle={{
                    backgroundColor: 'white',
                    border: '1px solid #E2E8F0',
                    borderRadius: '0',
                  }}
                />
                <Legend wrapperStyle={{ paddingTop: '20px' }} />
                <Bar dataKey="new" fill="#10B981" name="신규" />
                <Bar dataKey="renewal" fill="#3B82F6" name="갱신" />
                <Bar dataKey="upsell" fill="#8B5CF6" name="업셀" />
                <Bar dataKey="churn" fill="#EF4444" name="해지" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-80 flex items-center justify-center text-consulting-slate-400 border border-dashed border-consulting-slate-200">
              데이터가 없습니다
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
