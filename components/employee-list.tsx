"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import type { Employee, Shift, HourCycle } from "@/lib/types"

interface EmployeeListProps {
  employees: Employee[]
  shifts: Shift[]
  currentCycle: HourCycle | null
}

function calculateHours(shifts: Shift[]): number {
  return shifts.reduce((acc, shift) => {
    const start = new Date(`1970-01-01T${shift.start_time}`)
    const end = new Date(`1970-01-01T${shift.end_time}`)
    const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
    const breakHours = shift.break_minutes / 60
    return acc + (hours - breakHours)
  }, 0)
}

export function EmployeeList({ employees, shifts, currentCycle }: EmployeeListProps) {
  // Calculate hours per employee
  const employeeStats = employees.map((employee) => {
    const employeeShifts = shifts.filter((s) => s.employee_id === employee.id)
    const hours = calculateHours(employeeShifts)
    return {
      employee,
      hours,
      shiftCount: employeeShifts.length,
    }
  })

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-foreground">Employees</h2>
          <Link
            href="/employees"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            View All
          </Link>
        </div>
      </div>

      {employees.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-muted-foreground">No employees yet.</p>
          <Link
            href="/employees/new"
            className="text-accent hover:underline text-sm mt-1 inline-block"
          >
            Add your first employee
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {employeeStats.map(({ employee, hours, shiftCount }) => (
            <Link
              key={employee.id}
              href={`/employees/${employee.id}`}
              className="flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-secondary flex items-center justify-center">
                  <span className="text-sm font-medium text-secondary-foreground">
                    {employee.name.split(" ").map((n) => n[0]).join("")}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-foreground">{employee.name}</p>
                  <p className="text-sm text-muted-foreground">{employee.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {currentCycle && (
                  <div className="text-right hidden sm:block">
                    <p className="text-sm font-medium text-foreground">
                      {hours.toFixed(1)} hrs
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {shiftCount} {shiftCount === 1 ? "shift" : "shifts"}
                    </p>
                  </div>
                )}
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
