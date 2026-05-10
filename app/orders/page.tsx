'use client';

import { styles } from '@/lib/styles';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface Order {
  ord_id: string;
  cnt_id: string;
  eu_id: string;
  company_name: string;
  product_type: string;
  revenue_type: string;
  contract_amount: number;
  order_date: string;
  contract_start_date: string;
  contract_end_date: string;
  contract_months: number | null;
  monthly_amount: number | null;
  arr: number | null;
  sales_method: string | null;
  domestic_international: string | null;
}

interface NewOrder {
  ord_id?: string;
  cnt_id?: string;
  eu_id?: string;
  company_name?: string;
  product_type?: string;
  revenue_type?: string;
  contract_amount?: number;
  order_date?: string;
  contract_start_date?: string;
  contract_end_date?: string;
  contract_months?: number;
  sales_method?: string;
  domestic_international?: string;
}

export default function Orders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [showDrawer, setShowDrawer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newOrder, setNewOrder] = useState<NewOrder>({
    revenue_type: '구독형',
    sales_method: '직판',
    domestic_international: '국내',
  });
  const [calculatedARR, setCalculatedARR] = useState<number>(0);
  const [calculatedMonthly, setCalculatedMonthly] = useState<number>(0);

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    calculateARR();
  }, [newOrder.contract_amount, newOrder.contract_months, newOrder.revenue_type]);

  async function loadOrders() {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('order_date', { ascending: false })
        .limit(100);

      if (error) {
        console.error('수주 데이터 로딩 오류:', error);
      } else if (data) {
        setOrders(data);
      }
    } catch (error) {
      console.error('수주 데이터 로딩 오류:', error);
    } finally {
      setLoading(false);
    }
  }

  function calculateARR() {
    const amount = newOrder.contract_amount || 0;
    const months = newOrder.contract_months || 1;
    const revenueType = newOrder.revenue_type;

    if (revenueType === '구독형') {
      const monthly = amount / months;
      const arr = monthly * 12;
      setCalculatedMonthly(monthly);
      setCalculatedARR(arr);
    } else {
      setCalculatedMonthly(0);
      setCalculatedARR(0);
    }
  }

  function getRevenueRecognitionBasis(revenueType: string): string {
    if (revenueType === '구독형') {
      return '기간안분(월별)';
    } else if (revenueType === '구축형') {
      return '완성기준(계약종료월 일시인식)';
    } else if (revenueType === '용역') {
      return '완성기준(계약종료월 일시인식)';
    }
    return '';
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const orderData = {
        ...newOrder,
        monthly_amount: calculatedMonthly,
        arr: calculatedARR,
        revenue_recognition_basis: getRevenueRecognitionBasis(newOrder.revenue_type || '구독형'),
        revision: 'R00',
      };

      const { error } = await supabase
        .from('orders')
        .insert([orderData]);

      if (error) {
        console.error('수주 등록 오류:', error);
        alert('수주 등록 중 오류가 발생했습니다: ' + error.message);
      } else {
        alert('수주가 등록되었습니다');
        setShowDrawer(false);
        setNewOrder({
          revenue_type: '구독형',
          sales_method: '직판',
          domestic_international: '국내',
        });
        loadOrders();
      }
    } catch (error) {
      console.error('수주 등록 오류:', error);
      alert('수주 등록 중 오류가 발생했습니다');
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
        <h1 className={styles.heading.h1}>수주 관리</h1>
        <p className={styles.heading.subtitle}>수주 정보를 등록하고 조회하세요</p>
      </div>

      {/* Content Card */}
      <div className={styles.card.noPadding}>
        <div className="px-6 py-4 border-b border-consulting-slate-200">
          <button
            className={styles.button.primary}
            onClick={() => setShowDrawer(true)}
          >
            + 신규 수주 등록
          </button>
        </div>

        <div className={styles.table.wrapper}>
          {orders.length > 0 ? (
            <table className={styles.table.base}>
              <thead className={styles.table.header.row}>
                <tr>
                  <th className={styles.table.header.cell}>수주 ID</th>
                  <th className={styles.table.header.cell}>고객사</th>
                  <th className={styles.table.header.cell}>제품</th>
                  <th className={styles.table.header.cell}>매출형태</th>
                  <th className={styles.table.header.cell}>계약금액</th>
                  <th className={styles.table.header.cell}>수주일자</th>
                  <th className={styles.table.header.cell}>계약기간</th>
                  <th className={styles.table.header.cell}>ARR</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.ord_id} className={styles.table.body.row}>
                    <td className={styles.table.body.cell}>{order.ord_id}</td>
                    <td className={styles.table.body.cell + ' font-medium'}>{order.company_name}</td>
                    <td className={styles.table.body.cell}>{order.product_type}</td>
                    <td className={styles.table.body.cell}>
                      <span className={styles.badge.base + ' ' + styles.badge.variants.default}>
                        {order.revenue_type}
                      </span>
                    </td>
                    <td className={styles.table.body.cell + ' text-right'}>{formatCurrency(order.contract_amount)}원</td>
                    <td className={styles.table.body.cell}>{order.order_date}</td>
                    <td className={styles.table.body.cell}>
                      {order.contract_start_date} ~ {order.contract_end_date}
                    </td>
                    <td className={styles.table.body.cell + ' text-right'}>
                      {order.arr ? formatCurrency(order.arr) + '원' : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-6">
              <div className="text-center text-consulting-slate-400 py-16 border border-dashed border-consulting-slate-200">
                수주 목록이 없습니다
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Drawer */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black bg-opacity-30" onClick={() => setShowDrawer(false)}></div>
          <div className="relative w-full max-w-md bg-white h-full overflow-y-auto">
            <div className="p-6 border-b border-consulting-slate-200 flex items-center justify-between">
              <h2 className={styles.heading.h2}>신규 수주 등록</h2>
              <button onClick={() => setShowDrawer(false)}>
                <X className="w-5 h-5 text-consulting-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className={styles.input.label}>수주 ID *</label>
                <input
                  type="text"
                  className={styles.input.base}
                  required
                  value={newOrder.ord_id || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, ord_id: e.target.value })}
                  placeholder="ORD-2024-0001"
                />
              </div>
              <div>
                <label className={styles.input.label}>계약 ID *</label>
                <input
                  type="text"
                  className={styles.input.base}
                  required
                  value={newOrder.cnt_id || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, cnt_id: e.target.value })}
                  placeholder="CNT-EU-00001-001"
                />
              </div>
              <div>
                <label className={styles.input.label}>EU ID *</label>
                <input
                  type="text"
                  className={styles.input.base}
                  required
                  value={newOrder.eu_id || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, eu_id: e.target.value })}
                  placeholder="EU-00001"
                />
              </div>
              <div>
                <label className={styles.input.label}>고객사명 *</label>
                <input
                  type="text"
                  className={styles.input.base}
                  required
                  value={newOrder.company_name || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, company_name: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>제품구분 *</label>
                <select
                  className={styles.input.base}
                  required
                  value={newOrder.product_type || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, product_type: e.target.value })}
                >
                  <option value="">선택</option>
                  <option value="Q">Q</option>
                  <option value="X">X</option>
                  <option value="S">S</option>
                  <option value="기타">기타</option>
                </select>
              </div>
              <div>
                <label className={styles.input.label}>매출형태 *</label>
                <select
                  className={styles.input.base}
                  required
                  value={newOrder.revenue_type || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, revenue_type: e.target.value })}
                >
                  <option value="구독형">구독형</option>
                  <option value="구축형">구축형</option>
                  <option value="용역">용역</option>
                </select>
                <div className="mt-1 text-xs text-consulting-slate-500">
                  인식방식: {getRevenueRecognitionBasis(newOrder.revenue_type || '구독형')}
                </div>
              </div>
              <div>
                <label className={styles.input.label}>계약금액 *</label>
                <input
                  type="number"
                  className={styles.input.base}
                  required
                  value={newOrder.contract_amount || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, contract_amount: Number(e.target.value) })}
                  placeholder="0"
                />
              </div>
              <div>
                <label className={styles.input.label}>계약개월수 *</label>
                <input
                  type="number"
                  className={styles.input.base}
                  required
                  value={newOrder.contract_months || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, contract_months: Number(e.target.value) })}
                  placeholder="12"
                />
              </div>
              <div className="bg-consulting-slate-50 p-4 border border-consulting-slate-200">
                <div className="text-sm font-semibold text-consulting-slate-700 mb-2">자동 계산</div>
                <div className="space-y-1 text-sm text-consulting-slate-700">
                  <div>월안분금액: {formatCurrency(calculatedMonthly)}원</div>
                  <div>ARR: {formatCurrency(calculatedARR)}원/년</div>
                </div>
              </div>
              <div>
                <label className={styles.input.label}>수주일자 *</label>
                <input
                  type="date"
                  className={styles.input.base}
                  required
                  value={newOrder.order_date || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, order_date: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>계약시작일 *</label>
                <input
                  type="date"
                  className={styles.input.base}
                  required
                  value={newOrder.contract_start_date || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, contract_start_date: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>계약종료일 *</label>
                <input
                  type="date"
                  className={styles.input.base}
                  required
                  value={newOrder.contract_end_date || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, contract_end_date: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>판매방법 *</label>
                <select
                  className={styles.input.base}
                  required
                  value={newOrder.sales_method || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, sales_method: e.target.value })}
                >
                  <option value="직판">직판</option>
                  <option value="총판">총판</option>
                </select>
              </div>
              <div>
                <label className={styles.input.label}>국내외 *</label>
                <select
                  className={styles.input.base}
                  required
                  value={newOrder.domestic_international || ''}
                  onChange={(e) => setNewOrder({ ...newOrder, domestic_international: e.target.value })}
                >
                  <option value="국내">국내</option>
                  <option value="해외">해외</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className={styles.button.primary + ' flex-1'}>
                  등록
                </button>
                <button
                  type="button"
                  className={styles.button.secondary + ' flex-1'}
                  onClick={() => setShowDrawer(false)}
                >
                  취소
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
