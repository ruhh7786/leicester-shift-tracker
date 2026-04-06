import { createClient } from "@/lib/supabase/server"
import { ReportGenerator } from "@/components/report-generator"
import type { Employee, HourCycle } from "@/lib/types"

export default async function ReportsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  const { data: employees, error: employeesError } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user!.id)
    .order("name")
  if (employeesError) {
    throw new Error(employeesError.message)
  }

  const { data: cycles, error: cyclesError } = await supabase
    .from("hour_cycles")
    .select("*")
    .eq("user_id", user!.id)
    .order("start_date", { ascending: false })
  if (cyclesError) {
    throw new Error(cyclesError.message)
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Generate monthly PDF reports for payroll
        </p>
      </div>

      <ReportGenerator
        employees={(employees || []) as Employee[]}
        cycles={(cycles || []) as HourCycle[]}
      />
    </div>
  )
}
