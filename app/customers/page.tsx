'use client';

import { styles } from '@/lib/styles';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';

interface Customer {
  eu_id: string;
  company_name: string;
  business_number: string | null;
  domestic_international: string | null;
  country_code: string | null;
  industry: string | null;
  customer_size: string | null;
  first_contract_date: string | null;
  customer_status: string;
  registration_date: string;
  notes: string | null;
}

interface Order {
  ord_id: string;
  contract_amount: number;
  order_date: string;
  product_type: string;
  revenue_type: string;
}

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Record<string, Order[]>>({});
  const [showDrawer, setShowDrawer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newCustomer, setNewCustomer] = useState<Partial<Customer>>({
    customer_status: 'Active',
    domestic_international: '국내',
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('registration_date', { ascending: false });

      if (error) {
        console.error('고객 데이터 로딩 오류:', error);
      } else if (data) {
        setCustomers(data);
      }
    } catch (error) {
      console.error('고객 데이터 로딩 오류:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadCustomerOrders(euId: string) {
    if (customerOrders[euId]) return;

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('ord_id, contract_amount, order_date, product_type, revenue_type')
        .eq('eu_id', euId)
        .order('order_date', { ascending: false });

      if (error) {
        console.error('수주 데이터 로딩 오류:', error);
      } else if (data) {
        setCustomerOrders(prev => ({ ...prev, [euId]: data }));
      }
    } catch (error) {
      console.error('수주 데이터 로딩 오류:', error);
    }
  }

  function toggleExpand(euId: string) {
    if (expandedCustomer === euId) {
      setExpandedCustomer(null);
    } else {
      setExpandedCustomer(euId);
      loadCustomerOrders(euId);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      const { error } = await supabase
        .from('customers')
        .insert([{
          ...newCustomer,
          registration_date: new Date().toISOString().split('T')[0],
        }]);

      if (error) {
        console.error('고객 등록 오류:', error);
        alert('고객 등록 중 오류가 발생했습니다: ' + error.message);
      } else {
        alert('고객이 등록되었습니다');
        setShowDrawer(false);
        setNewCustomer({ customer_status: 'Active', domestic_international: '국내' });
        loadCustomers();
      }
    } catch (error) {
      console.error('고객 등록 오류:', error);
      alert('고객 등록 중 오류가 발생했습니다');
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
        <h1 className={styles.heading.h1}>고객 관리</h1>
        <p className={styles.heading.subtitle}>고객사 정보를 등록하고 관리하세요</p>
      </div>

      {/* Content Card */}
      <div className={styles.card.noPadding}>
        <div className="px-6 py-4 border-b border-consulting-slate-200">
          <button
            className={styles.button.primary}
            onClick={() => setShowDrawer(true)}
          >
            + 신규 고객 등록
          </button>
        </div>

        <div className={styles.table.wrapper}>
          {customers.length > 0 ? (
            <table className={styles.table.base}>
              <thead className={styles.table.header.row}>
                <tr>
                  <th className={styles.table.header.cell} style={{ width: '40px' }}></th>
                  <th className={styles.table.header.cell}>EU ID</th>
                  <th className={styles.table.header.cell}>법인명</th>
                  <th className={styles.table.header.cell}>국내외</th>
                  <th className={styles.table.header.cell}>국가</th>
                  <th className={styles.table.header.cell}>최초계약일</th>
                  <th className={styles.table.header.cell}>상태</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <>
                    <tr
                      key={customer.eu_id}
                      className={styles.table.body.row + ' cursor-pointer'}
                      onClick={() => toggleExpand(customer.eu_id)}
                    >
                      <td className={styles.table.body.cell}>
                        {expandedCustomer === customer.eu_id ? (
                          <ChevronDown className="w-4 h-4 text-consulting-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-consulting-slate-400" />
                        )}
                      </td>
                      <td className={styles.table.body.cell}>{customer.eu_id}</td>
                      <td className={styles.table.body.cell + ' font-medium'}>{customer.company_name}</td>
                      <td className={styles.table.body.cell}>{customer.domestic_international}</td>
                      <td className={styles.table.body.cell}>{customer.country_code}</td>
                      <td className={styles.table.body.cell}>{customer.first_contract_date || '-'}</td>
                      <td className={styles.table.body.cell}>
                        <span className={customer.customer_status === 'Active' ? styles.badge.variants.success : styles.badge.base}>
                          {customer.customer_status}
                        </span>
                      </td>
                    </tr>
                    {expandedCustomer === customer.eu_id && (
                      <tr>
                        <td colSpan={7} className="bg-consulting-slate-50 px-6 py-4">
                          <div className="text-sm font-semibold text-consulting-navy mb-2">수주 내역</div>
                          {customerOrders[customer.eu_id] && customerOrders[customer.eu_id].length > 0 ? (
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="border-b border-consulting-slate-200">
                                  <th className="text-left py-2 text-consulting-slate-600">수주 ID</th>
                                  <th className="text-left py-2 text-consulting-slate-600">수주일자</th>
                                  <th className="text-left py-2 text-consulting-slate-600">제품</th>
                                  <th className="text-left py-2 text-consulting-slate-600">매출형태</th>
                                  <th className="text-right py-2 text-consulting-slate-600">계약금액</th>
                                </tr>
                              </thead>
                              <tbody>
                                {customerOrders[customer.eu_id].map((order) => (
                                  <tr key={order.ord_id} className="border-b border-consulting-slate-200 last:border-0">
                                    <td className="py-2">{order.ord_id}</td>
                                    <td className="py-2">{order.order_date}</td>
                                    <td className="py-2">{order.product_type}</td>
                                    <td className="py-2">{order.revenue_type}</td>
                                    <td className="py-2 text-right">{formatCurrency(order.contract_amount)}원</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          ) : (
                            <div className="text-consulting-slate-400 text-sm">수주 내역이 없습니다</div>
                          )}
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-6">
              <div className="text-center text-consulting-slate-400 py-16 border border-dashed border-consulting-slate-200">
                고객 목록이 없습니다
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
              <h2 className={styles.heading.h2}>신규 고객 등록</h2>
              <button onClick={() => setShowDrawer(false)}>
                <X className="w-5 h-5 text-consulting-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className={styles.input.label}>EU ID *</label>
                <input
                  type="text"
                  className={styles.input.base}
                  required
                  value={newCustomer.eu_id || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, eu_id: e.target.value })}
                  placeholder="EU-00001"
                />
              </div>
              <div>
                <label className={styles.input.label}>법인명 *</label>
                <input
                  type="text"
                  className={styles.input.base}
                  required
                  value={newCustomer.company_name || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, company_name: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>사업자번호</label>
                <input
                  type="text"
                  className={styles.input.base}
                  value={newCustomer.business_number || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, business_number: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>국내외 *</label>
                <select
                  className={styles.input.base}
                  required
                  value={newCustomer.domestic_international || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, domestic_international: e.target.value })}
                >
                  <option value="국내">국내</option>
                  <option value="해외">해외</option>
                </select>
              </div>
              <div>
                <label className={styles.input.label}>국가코드 *</label>
                <input
                  type="text"
                  className={styles.input.base}
                  required
                  value={newCustomer.country_code || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, country_code: e.target.value })}
                  placeholder="KR"
                />
              </div>
              <div>
                <label className={styles.input.label}>산업군</label>
                <input
                  type="text"
                  className={styles.input.base}
                  value={newCustomer.industry || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, industry: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>고객규모</label>
                <input
                  type="text"
                  className={styles.input.base}
                  value={newCustomer.customer_size || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, customer_size: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>최초계약일</label>
                <input
                  type="date"
                  className={styles.input.base}
                  value={newCustomer.first_contract_date || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, first_contract_date: e.target.value })}
                />
              </div>
              <div>
                <label className={styles.input.label}>비고</label>
                <textarea
                  className={styles.input.base}
                  rows={3}
                  value={newCustomer.notes || ''}
                  onChange={(e) => setNewCustomer({ ...newCustomer, notes: e.target.value })}
                />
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
