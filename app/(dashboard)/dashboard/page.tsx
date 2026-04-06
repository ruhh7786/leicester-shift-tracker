import { createClient } from "@/lib/supabase/server"
import { DashboardHeader } from "@/components/dashboard-header"
import { StatsCards } from "@/components/stats-cards"
import { EmployeeList } from "@/components/employee-list"
import { QuickActions } from "@/components/quick-actions"
import type { Employee, Shift, HourCycle } from "@/lib/types"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  // Fetch employees
  const { data: employees, error: employeesError } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user!.id)
    .order("name")
  if (employeesError) {
    throw new Error(employeesError.message)
  }

  // Fetch current hour cycle
  const { data: currentCycle, error: cycleError } = await supabase
    .from("hour_cycles")
    .select("*")
    .eq("user_id", user!.id)
    .eq("is_current", true)
    .single()
  if (cycleError && cycleError.code !== "PGRST116") {
    throw new Error(cycleError.message)
  }

  // Fetch shifts for current cycle
  let shifts: Shift[] = []
  if (currentCycle) {
    const { data: shiftData, error: shiftsError } = await supabase
      .from("shifts")
      .select("*, employee:employees(*)")
      .eq("user_id", user!.id)
      .gte("date", currentCycle.start_date)
      .lte("date", currentCycle.end_date)
      .order("date", { ascending: false })
    if (shiftsError) {
      throw new Error(shiftsError.message)
    }

    shifts = shiftData || []
  }

  // Calculate stats
  const totalEmployees = employees?.length || 0
  const activeEmployees = employees?.filter(e => e.is_active).length || 0
  const totalShifts = shifts.length
  const totalHours = shifts.reduce((acc, shift) => {
    const start = new Date(`1970-01-01T${shift.start_time}`)
    const end = new Date(`1970-01-01T${shift.end_time}`)
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    const breakHours = shift.break_minutes / 60
    return acc + (hours - breakHours)
  }, 0)

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <DashboardHeader currentCycle={currentCycle as HourCycle | null} />
      
      <StatsCards
        totalEmployees={totalEmployees}
        activeEmployees={activeEmployees}
        totalHours={totalHours}
        totalShifts={totalShifts}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <EmployeeList 
            employees={(employees || []) as Employee[]} 
            shifts={shifts}
            currentCycle={currentCycle as HourCycle | null}
          />
        </div>
        <div>
          <QuickActions />
        </div>
      </div>
    </div>
  )
}
