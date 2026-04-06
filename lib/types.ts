export interface Employee {
  id: string
  name: string
  role: string
  hourly_rate: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Shift {
  id: string
  employee_id: string
  date: string
  start_time: string
  end_time: string
  break_minutes: number
  notes: string | null
  created_at: string
  updated_at: string
  employee?: Employee
}

export interface HourCycle {
  id: string
  name: string
  start_date: string
  end_date: string
  is_current: boolean
  created_at: string
}

export interface ShiftTemplate {
  id: string
  name: string
  start_time: string
  end_time: string
  break_minutes: number
}

export interface ReportLog {
  id: string
  cycle_id: string
  employee_id: string | null
  generated_at: string
  report_type: 'individual' | 'summary'
  pdf_url: string | null
}

export interface EmployeeStats {
  employee: Employee
  totalHours: number
  totalShifts: number
  totalPay: number
}

export interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  totalHoursThisCycle: number
  totalShiftsThisCycle: number
}
