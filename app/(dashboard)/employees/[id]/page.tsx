import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import Link from "next/link"
import { format } from "date-fns"
import { ArrowLeft, Edit2, Clock, CalendarDays, PoundSterling } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmployeeShifts } from "@/components/employee-shifts"
import { EmployeeActions } from "@/components/employee-actions"
import type { Employee, Shift, HourCycle } from "@/lib/types"

function calculateHours(shifts: Shift[]): number {
  return shifts.reduce((acc, shift) => {
    const start = new Date(`1970-01-01T${shift.start_time}`)
    const end = new Date(`1970-01-01T${shift.end_time}`)
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    return acc + (hours - shift.break_minutes / 60)
  }, 0)
}

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  const { data: employee } = await supabase
    .from("employees")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single()

  if (!employee) {
    notFound()
  }

  // Fetch current cycle
  const { data: currentCycle } = await supabase
    .from("hour_cycles")
    .select("*")
    .eq("user_id", user!.id)
    .eq("is_current", true)
    .single()

  // Fetch all shifts for this employee
  const { data: allShifts } = await supabase
    .from("shifts")
    .select("*")
    .eq("employee_id", id)
    .eq("user_id", user!.id)
    .order("date", { ascending: false })

  // Calculate cycle stats
  let cycleShifts: Shift[] = []
  if (currentCycle) {
    cycleShifts = (allShifts || []).filter(
      (s) => s.date >= currentCycle.start_date && s.date <= currentCycle.end_date
    )
  }

  const cycleHours = calculateHours(cycleShifts)
  const totalHours = calculateHours(allShifts || [])
  const cyclePay = cycleHours * employee.hourly_rate

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <Link
            href="/employees"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Employees
          </Link>

          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center">
              <span className="text-xl font-semibold text-secondary-foreground">
                {employee.name.split(" ").map((n: string) => n[0]).join("")}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-foreground">
                {employee.name}
              </h1>
              <p className="text-muted-foreground">{employee.role}</p>
              <p className="text-sm text-muted-foreground">
                £{employee.hourly_rate.toFixed(2)}/hr
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" asChild className="border-border">
            <Link href={`/employees/${id}/edit`}>
              <Edit2 className="h-4 w-4 mr-2" />
              Edit
            </Link>
          </Button>
          <EmployeeActions employee={employee as Employee} />
        </div>
      </div>

      {/* Stats Cards */}
      {currentCycle && (
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Hours This Cycle
              </span>
              <Clock className="h-4 w-4 text-chart-1" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-foreground">
              {cycleHours.toFixed(1)}
            </p>
            <p className="text-xs text-muted-foreground">
              {currentCycle.name}
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Shifts This Cycle
              </span>
              <CalendarDays className="h-4 w-4 text-chart-2" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-foreground">
              {cycleShifts.length}
            </p>
            <p className="text-xs text-muted-foreground">
              {totalHours.toFixed(1)} hrs total
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Estimated Pay
              </span>
              <PoundSterling className="h-4 w-4 text-chart-3" />
            </div>
            <p className="mt-2 text-2xl font-semibold text-foreground">
              £{cyclePay.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">This cycle</p>
          </div>
        </div>
      )}

      {/* Recent Shifts */}
      <EmployeeShifts 
        shifts={(allShifts || []) as Shift[]} 
        employeeId={id}
      />
    </div>
  )
}
