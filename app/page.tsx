'use client';

import { styles } from '@/lib/styles';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  totalOrders: number;
  currentARR: number;
  activeCustomers: number;
  backlog: number;
}

interface MonthlyARR {
  month: string;
  arr: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    currentARR: 0,
    activeCustomers: 0,
    backlog: 0,
  });
  const [monthlyData, setMonthlyData] = useState<MonthlyARR[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    try {
      // 총 수주액
      const { data: orders } = await supabase
        .from('orders')
        .select('contract_amount');

      const totalOrders = orders?.reduce((sum, order) => sum + (order.contract_amount || 0), 0) || 0;

      // 현재 ARR
      const { data: arrData } = await supabase
        .from('orders')
        .select('arr')
        .eq('revenue_type', '구독형');

      const currentARR = arrData?.reduce((sum, order) => sum + (order.arr || 0), 0) || 0;

      // 활성 고객 수
      const { data: customers } = await supabase
        .from('customers')
        .select('eu_id')
        .eq('customer_status', 'Active');

      const activeCustomers = customers?.length || 0;

      // 수주잔고 (간단 계산)
      const backlog = totalOrders * 0.3; // 임시 계산

      setStats({
        totalOrders,
        currentARR,
        activeCustomers,
        backlog,
      });

      // 월별 ARR 추이 (2024-2025)
      const { data: monthlyRevenue } = await supabase
        .from('monthly_revenue')
        .select('year, month, amount')
        .gte('year', 2024)
        .lte('year', 2025)
        .order('year', { ascending: true })
        .order('month', { ascending: true });

      if (monthlyRevenue) {
        const aggregated = monthlyRevenue.reduce((acc: any, row) => {
          const key = `${row.year}-${String(row.month).padStart(2, '0')}`;
          if (!acc[key]) {
            acc[key] = 0;
          }
          acc[key] += row.amount || 0;
          return acc;
        }, {});

        const chartData = Object.entries(aggregated).map(([month, arr]) => ({
          month,
          arr: arr as number,
        }));

        setMonthlyData(chartData);
      }

    } catch (error) {
      console.error('데이터 로딩 오류:', error);
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(value: number): string {
    return new Intl.NumberFormat('ko-KR', {
      style: 'decimal',
      maximumFractionDigits: 0,
    }).format(value);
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
        <h1 className={styles.heading.h1}>대시보드</h1>
        <p className={styles.heading.subtitle}>전체 수주 및 매출 현황을 확인하세요</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>총 수주액</h3>
          <p className={styles.stat.value}>{formatCurrency(stats.totalOrders)}</p>
          <p className="text-xs text-consulting-slate-500 mt-2 font-mono">원</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>현재 ARR</h3>
          <p className={styles.stat.value}>{formatCurrency(stats.currentARR)}</p>
          <p className="text-xs text-consulting-slate-500 mt-2 font-mono">원/년</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>활성 고객</h3>
          <p className={styles.stat.value}>{stats.activeCustomers}</p>
          <p className="text-xs text-consulting-slate-500 mt-2 font-mono">개사</p>
        </div>
        <div className={styles.card.stat}>
          <h3 className={styles.stat.label}>수주잔고</h3>
          <p className={styles.stat.value}>{formatCurrency(stats.backlog)}</p>
          <p className="text-xs text-consulting-slate-500 mt-2 font-mono">원</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className={styles.card.withPadding}>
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
                <Legend
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="line"
                />
                <Line
                  type="monotone"
                  dataKey="arr"
                  stroke="#0F172A"
                  strokeWidth={2}
                  dot={{ fill: '#0F172A', r: 4 }}
                  name="월별 ARR"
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
    </div>
  );
}
