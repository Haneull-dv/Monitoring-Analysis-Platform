// Supabase Database Types

export interface Customer {
  id: number;
  eu_id: string;
  company_name: string;
  business_number?: string;
  domestic_international?: string;
  country_code?: string;
  industry?: string;
  customer_size?: string;
  first_contract_date?: string;
  customer_status: string;
  registration_date: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Contract {
  id: number;
  cnt_id: string;
  eu_id: string;
  product_type: string;
  revenue_type?: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  ord_id: string;
  cnt_id: string;
  revision?: string;
  eu_id: string;
  company_name: string;
  sales_method?: string;
  distributor_name?: string;
  product_type: string;
  revenue_type: string;
  contract_amount: number;
  order_date?: string;
  contract_start_date: string;
  contract_end_date: string;
  contract_months?: number;
  monthly_amount?: number;
  arr?: number;
  revenue_recognition_basis?: string;
  sales_representative?: string;
  domestic_international?: string;
  country_code?: string;
  change_reason?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface MonthlyRevenue {
  id: number;
  ord_id: string;
  year: number;
  month: number;
  amount: number;
  company_name?: string;
  product_type?: string;
  revenue_type?: string;
  sales_method?: string;
  domestic_international?: string;
  created_at: string;
}

export interface MonthlyARRSnapshot {
  id: number;
  cnt_id: string;
  eu_id: string;
  company_name?: string;
  product_type?: string;
  sales_method?: string;
  distributor_name?: string;
  sales_representative?: string;
  domestic_international?: string;
  year: number;
  month: number;
  arr_amount?: number;
  created_at: string;
}

export interface OrderBacklog {
  id: number;
  ord_id: string;
  cnt_id: string;
  eu_id: string;
  company_name?: string;
  product_type?: string;
  revenue_type?: string;
  sales_method?: string;
  distributor_name?: string;
  domestic_international?: string;
  order_date?: string;
  contract_start_date?: string;
  contract_end_date?: string;
  contract_amount?: number;
  year: number;
  month: number;
  backlog_amount?: number;
  created_at: string;
}

// Enums
export type ProductType = 'Q' | 'X' | 'S' | '기타';
export type RevenueType = '구독형' | '구축형' | '용역/컨설팅';
export type SalesMethod = '직판' | '총판';
export type DomesticInternational = '국내' | '해외';
export type ChangeReason = '최초계약' | '단순갱신' | '업셀' | '해지';
export type CustomerStatus = 'Active' | 'Inactive';
