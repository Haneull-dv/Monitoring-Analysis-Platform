'use client';

import { styles } from '@/lib/styles';
import { supabase } from '@/lib/supabase';
import { useEffect, useState } from 'react';
import { Bell, AlertCircle, CheckCircle, Info } from 'lucide-react';

interface Notification {
  id: string;
  type: 'renewal' | 'new_order' | 'system' | 'alert';
  title: string;
  message: string;
  date: string;
  isRead: boolean;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    try {
      // 갱신 예정 알림 생성
      const today = new Date();
      const in30Days = new Date(today);
      in30Days.setDate(today.getDate() + 30);

      const { data: renewals } = await supabase
        .from('orders')
        .select('ord_id, company_name, contract_end_date')
        .gte('contract_end_date', today.toISOString().split('T')[0])
        .lte('contract_end_date', in30Days.toISOString().split('T')[0])
        .eq('revenue_type', '구독형')
        .limit(10);

      const renewalNotifications: Notification[] = (renewals || []).map(renewal => {
        const endDate = new Date(renewal.contract_end_date);
        const daysUntil = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

        return {
          id: `renewal-${renewal.ord_id}`,
          type: 'renewal',
          title: '계약 갱신 예정',
          message: `${renewal.company_name} - ${renewal.ord_id} 계약이 ${daysUntil}일 후 만료됩니다.`,
          date: today.toISOString().split('T')[0],
          isRead: false,
        };
      });

      // 최근 수주 알림
      const { data: recentOrders } = await supabase
        .from('orders')
        .select('ord_id, company_name, order_date, contract_amount')
        .order('order_date', { ascending: false })
        .limit(5);

      const orderNotifications: Notification[] = (recentOrders || []).map(order => ({
        id: `order-${order.ord_id}`,
        type: 'new_order',
        title: '신규 수주 등록',
        message: `${order.company_name} - ${order.ord_id} (${new Intl.NumberFormat('ko-KR').format(order.contract_amount)}원)`,
        date: order.order_date,
        isRead: true,
      }));

      const allNotifications = [...renewalNotifications, ...orderNotifications].sort((a, b) =>
        b.date.localeCompare(a.date)
      );

      setNotifications(allNotifications);
    } catch (error) {
      console.error('알림 데이터 로딩 오류:', error);
    } finally {
      setLoading(false);
    }
  }

  function getNotificationIcon(type: string) {
    switch (type) {
      case 'renewal':
        return <AlertCircle className="w-5 h-5 text-orange-500" />;
      case 'new_order':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'alert':
        return <Bell className="w-5 h-5 text-red-500" />;
      default:
        return <Info className="w-5 h-5 text-blue-500" />;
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
        <h1 className={styles.heading.h1}>알림</h1>
        <p className={styles.heading.subtitle}>중요 알림 및 이벤트를 확인하세요</p>
      </div>

      {/* Notifications List */}
      <div className={styles.card.noPadding}>
        <div className="px-6 py-4 border-b border-consulting-slate-200">
          <div className="flex items-center justify-between">
            <h2 className={styles.heading.h3}>알림 목록</h2>
            <span className="text-sm text-consulting-slate-500">
              {notifications.filter(n => !n.isRead).length}개 읽지 않음
            </span>
          </div>
        </div>

        <div className="divide-y divide-consulting-slate-100">
          {notifications.length > 0 ? (
            notifications.map((notification) => (
              <div
                key={notification.id}
                className={`px-6 py-4 hover:bg-consulting-slate-50 transition-colors ${
                  !notification.isRead ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="mt-0.5">{getNotificationIcon(notification.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold text-consulting-navy">
                        {notification.title}
                      </h3>
                      <span className="text-xs text-consulting-slate-500">{notification.date}</span>
                    </div>
                    <p className="text-sm text-consulting-navy">{notification.message}</p>
                  </div>
                  {!notification.isRead && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="p-6">
              <div className="text-center text-consulting-slate-400 py-16 border border-dashed border-consulting-slate-200">
                알림이 없습니다
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
