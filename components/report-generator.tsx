"use client"

import { useState } from "react"
import { format } from "date-fns"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { FileText, Download, Loader2 } from "lucide-react"
import type { Employee, HourCycle } from "@/lib/types"
import { createClient } from "@/lib/supabase/client"

interface ReportGeneratorProps {
  employees: Employee[]
  cycles: HourCycle[]
}

export function ReportGenerator({ employees, cycles }: ReportGeneratorProps) {
  const supabase = createClient()
  const [error, setError] = useState<string | null>(null)
  const [selectedCycle, setSelectedCycle] = useState(
    cycles.find((c) => c.is_current)?.id || cycles[0]?.id || ""
  )
  const [selectedEmployee, setSelectedEmployee] = useState("all")
  const [loading, setLoading] = useState(false)
  const [reportData, setReportData] = useState<{
    cycle: HourCycle
    employees: Array<{
      employee: Employee
      shifts: Array<{
        date: string
        start_time: string
        end_time: string
        break_minutes: number
        hours: number
      }>
      totalHours: number
      totalPay: number
    }>
  } | null>(null)

  async function generateReport() {
    setLoading(true)
    setError(null)
    const cycle = cycles.find((c) => c.id === selectedCycle)
    if (!cycle) {
      setLoading(false)
      return
    }

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setError("You must be logged in")
      setLoading(false)
      return
    }

    // Fetch shifts for the selected cycle
    let query = supabase
      .from("shifts")
      .select("*, employee:employees(*)")
      .eq("user_id", user.id)
      .gte("date", cycle.start_date)
      .lte("date", cycle.end_date)
      .order("date")

    if (selectedEmployee !== "all") {
      query = query.eq("employee_id", selectedEmployee)
    }

    const { data: shifts, error: shiftsError } = await query
    if (shiftsError) {
      setError(shiftsError.message)
      setLoading(false)
      return
    }

    // Process data
    const employeeMap = new Map<
      string,
      {
        employee: Employee
        shifts: Array<{
          date: string
          start_time: string
          end_time: string
          break_minutes: number
          hours: number
        }>
        totalHours: number
        totalPay: number
      }
    >()

    for (const shift of shifts || []) {
      if (!shift.employee) continue

      const start = new Date(`1970-01-01T${shift.start_time}`)
      const end = new Date(`1970-01-01T${shift.end_time}`)
      const hours =
        (end.getTime() - start.getTime()) / (1000 * 60 * 60) -
        shift.break_minutes / 60

      if (!employeeMap.has(shift.employee_id)) {
        employeeMap.set(shift.employee_id, {
          employee: shift.employee,
          shifts: [],
          totalHours: 0,
          totalPay: 0,
        })
      }

      const emp = employeeMap.get(shift.employee_id)!
      emp.shifts.push({
        date: shift.date,
        start_time: shift.start_time,
        end_time: shift.end_time,
        break_minutes: shift.break_minutes,
        hours,
      })
      emp.totalHours += hours
      emp.totalPay += hours * shift.employee.hourly_rate
    }

    setReportData({
      cycle,
      employees: Array.from(employeeMap.values()),
    })
    setLoading(false)
  }

  function downloadPDF() {
    if (!reportData) return

    // Create a printable HTML document
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Shift Report - ${reportData.cycle.name}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
            h1 { font-size: 24px; margin-bottom: 8px; }
            h2 { font-size: 18px; margin-top: 32px; margin-bottom: 16px; border-bottom: 2px solid #333; padding-bottom: 8px; }
            .header { margin-bottom: 32px; }
            .meta { color: #666; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
            th { background: #f5f5f5; font-weight: 600; }
            .summary { background: #f9f9f9; padding: 16px; border-radius: 8px; margin-top: 16px; }
            .summary-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
            .total { font-weight: 600; font-size: 16px; border-top: 2px solid #333; padding-top: 8px; margin-top: 8px; }
            @media print {
              body { padding: 20px; }
              h2 { page-break-before: auto; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Leicester Pastry Company</h1>
            <p class="meta">Shift Report: ${reportData.cycle.name}</p>
            <p class="meta">${format(new Date(reportData.cycle.start_date), "MMMM d, yyyy")} - ${format(new Date(reportData.cycle.end_date), "MMMM d, yyyy")}</p>
            <p class="meta">Generated: ${format(new Date(), "MMMM d, yyyy 'at' h:mm a")}</p>
          </div>

          ${reportData.employees
            .map(
              (emp) => `
            <h2>${emp.employee.name} - ${emp.employee.role}</h2>
            <table>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Start</th>
                  <th>End</th>
                  <th>Break</th>
                  <th>Hours</th>
                </tr>
              </thead>
              <tbody>
                ${emp.shifts
                  .map(
                    (s) => `
                  <tr>
                    <td>${format(new Date(s.date), "EEE, MMM d")}</td>
                    <td>${s.start_time.slice(0, 5)}</td>
                    <td>${s.end_time.slice(0, 5)}</td>
                    <td>${s.break_minutes} min</td>
                    <td>${s.hours.toFixed(2)}</td>
                  </tr>
                `
                  )
                  .join("")}
              </tbody>
            </table>
            <div class="summary">
              <div class="summary-row">
                <span>Total Shifts:</span>
                <span>${emp.shifts.length}</span>
              </div>
              <div class="summary-row">
                <span>Total Hours:</span>
                <span>${emp.totalHours.toFixed(2)}</span>
              </div>
              <div class="summary-row">
                <span>Hourly Rate:</span>
                <span>£${emp.employee.hourly_rate.toFixed(2)}</span>
              </div>
              <div class="summary-row total">
                <span>Estimated Pay:</span>
                <span>£${emp.totalPay.toFixed(2)}</span>
              </div>
            </div>
          `
            )
            .join("")}

          <h2>Summary</h2>
          <div class="summary">
            <div class="summary-row">
              <span>Total Employees:</span>
              <span>${reportData.employees.length}</span>
            </div>
            <div class="summary-row">
              <span>Total Shifts:</span>
              <span>${reportData.employees.reduce((acc, e) => acc + e.shifts.length, 0)}</span>
            </div>
            <div class="summary-row">
              <span>Total Hours:</span>
              <span>${reportData.employees.reduce((acc, e) => acc + e.totalHours, 0).toFixed(2)}</span>
            </div>
            <div class="summary-row total">
              <span>Total Payroll:</span>
              <span>£${reportData.employees.reduce((acc, e) => acc + e.totalPay, 0).toFixed(2)}</span>
            </div>
          </div>
        </body>
      </html>
    `

    printWindow.document.write(html)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="cycle" className="text-foreground">
              Hour Cycle
            </Label>
            <select
              id="cycle"
              value={selectedCycle}
              onChange={(e) => setSelectedCycle(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {cycles.length === 0 ? (
                <option value="">No cycles available</option>
              ) : (
                cycles.map((cycle) => (
                  <option key={cycle.id} value={cycle.id}>
                    {cycle.name} ({format(new Date(cycle.start_date), "MMM d")} -{" "}
                    {format(new Date(cycle.end_date), "MMM d")})
                    {cycle.is_current ? " (Current)" : ""}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="employee" className="text-foreground">
              Employee
            </Label>
            <select
              id="employee"
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <Button
          onClick={generateReport}
          disabled={loading || !selectedCycle}
          className="bg-primary text-primary-foreground"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </>
          )}
        </Button>
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      {reportData && (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
          <div className="p-4 border-b border-border flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-foreground">
                {reportData.cycle.name} Report
              </h2>
              <p className="text-sm text-muted-foreground">
                {format(new Date(reportData.cycle.start_date), "MMM d")} -{" "}
                {format(new Date(reportData.cycle.end_date), "MMM d, yyyy")}
              </p>
            </div>
            <Button onClick={downloadPDF} variant="outline" className="border-border">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>

          <div className="p-4 space-y-6">
            {reportData.employees.map((emp) => (
              <div key={emp.employee.id} className="space-y-2">
                <h3 className="font-medium text-foreground">
                  {emp.employee.name}{" "}
                  <span className="text-muted-foreground font-normal">
                    ({emp.employee.role})
                  </span>
                </h3>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Shifts</p>
                    <p className="font-medium text-foreground">
                      {emp.shifts.length}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Hours</p>
                    <p className="font-medium text-foreground">
                      {emp.totalHours.toFixed(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Pay</p>
                    <p className="font-medium text-foreground">
                      £{emp.totalPay.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <div className="border-t border-border pt-4">
              <h3 className="font-semibold text-foreground mb-2">Summary</h3>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Total Shifts</p>
                  <p className="font-medium text-foreground">
                    {reportData.employees.reduce(
                      (acc, e) => acc + e.shifts.length,
                      0
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Hours</p>
                  <p className="font-medium text-foreground">
                    {reportData.employees
                      .reduce((acc, e) => acc + e.totalHours, 0)
                      .toFixed(1)}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground">Total Payroll</p>
                  <p className="font-medium text-foreground">
                    £
                    {reportData.employees
                      .reduce((acc, e) => acc + e.totalPay, 0)
                      .toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!reportData && cycles.length === 0 && (
        <div className="bg-card border border-border rounded-lg p-8 text-center">
          <p className="text-muted-foreground">
            No hour cycles configured. Create one in Settings to generate
            reports.
          </p>
        </div>
      )}
    </div>
  )
}
