"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2 } from "lucide-react"
import type { Employee, ShiftTemplate, Shift } from "@/lib/types"

interface ShiftFormProps {
  employees: Employee[]
  templates: ShiftTemplate[]
  shift?: Shift
  mode?: "create" | "edit"
  initialEmployeeId?: string
  lockEmployee?: boolean
}

function pad2(n: number) {
  return String(n).padStart(2, "0")
}

function parseHHMM(time: string) {
  const [hhRaw, mmRaw] = time.split(":")
  const hh = Number(hhRaw)
  const mm = Number(mmRaw)
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return { hh: 9, mm: 0 }
  return { hh: Math.min(23, Math.max(0, hh)), mm: Math.min(59, Math.max(0, mm)) }
}

function hhmmTo12h(time: string) {
  const { hh, mm } = parseHHMM(time)
  const isPM = hh >= 12
  const hour12 = hh % 12 === 0 ? 12 : hh % 12
  return { hour12, minute: mm, period: (isPM ? "PM" : "AM") as "AM" | "PM" }
}

function toHHMM(hour12: number, minute: number, period: "AM" | "PM") {
  const h12 = Math.min(12, Math.max(1, Math.trunc(hour12)))
  const m = Math.min(59, Math.max(0, Math.trunc(minute)))
  let hh = h12 % 12
  if (period === "PM") hh += 12
  return `${pad2(hh)}:${pad2(m)}`
}

function format12h(time: string) {
  const t = hhmmTo12h(time)
  return `${t.hour12}:${pad2(t.minute)} ${t.period}`
}

export function ShiftForm({
  employees,
  templates,
  shift,
  mode = "create",
  initialEmployeeId,
  lockEmployee = false,
}: ShiftFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [employeeId, setEmployeeId] = useState(shift?.employee_id || initialEmployeeId || "")
  const [date, setDate] = useState(shift?.date || new Date().toISOString().split("T")[0])
  const [startTime, setStartTime] = useState(shift?.start_time?.slice(0, 5) || "09:00")
  const [endTime, setEndTime] = useState(shift?.end_time?.slice(0, 5) || "17:00")
  const [breakMinutes, setBreakMinutes] = useState(shift?.break_minutes?.toString() || "0")
  const [notes, setNotes] = useState(shift?.notes || "")

  function applyTemplate(templateId: string) {
    const template = templates.find((t) => t.id === templateId)
    if (template) {
      setStartTime(template.start_time.slice(0, 5))
      setEndTime(template.end_time.slice(0, 5))
      setBreakMinutes(template.break_minutes.toString())
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError("You must be logged in")
      setLoading(false)
      return
    }

    const data = {
      employee_id: employeeId,
      date,
      start_time: startTime,
      end_time: endTime,
      break_minutes: parseInt(breakMinutes) || 0,
      notes: notes || null,
    }

    let result
    if (mode === "edit" && shift) {
      result = await supabase
        .from("shifts")
        .update(data)
        .eq("id", shift.id)
        .eq("user_id", user.id)
    } else {
      result = await supabase.from("shifts").insert({ ...data, user_id: user.id })
    }

    if (result.error) {
      setError(result.error.message)
      setLoading(false)
      return
    }

    router.push("/shifts")
    router.refresh()
  }

  // Calculate hours
  const start = new Date(`1970-01-01T${startTime}`)
  const end = new Date(`1970-01-01T${endTime}`)
  const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60) - (parseInt(breakMinutes) || 0) / 60

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div className="space-y-2">
          <Label htmlFor="employee" className="text-foreground">
            Employee
          </Label>
          {lockEmployee ? (
            <>
              <div className="w-full h-10 px-3 rounded-md bg-secondary/30 border border-border text-foreground flex items-center">
                {employees.find((e) => e.id === employeeId)?.name || "Selected employee"}
              </div>
              <input type="hidden" name="employee_id" value={employeeId} />
            </>
          ) : (
            <select
              id="employee"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              required
              className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select an employee</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.role})
                </option>
              ))}
            </select>
          )}
        </div>

        {templates.length > 0 && (
          <div className="space-y-2">
            <Label htmlFor="template" className="text-foreground">
              Quick Template (optional)
            </Label>
            <select
              id="template"
              onChange={(e) => applyTemplate(e.target.value)}
              className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select a template...</option>
              {templates.map((template) => (
                <option key={template.id} value={template.id}>
                  {template.name} ({template.start_time.slice(0, 5)} - {template.end_time.slice(0, 5)})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="date" className="text-foreground">
            Date
          </Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="bg-input border-border text-foreground"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="start_time" className="text-foreground">
              Start Time
            </Label>
            <div className="grid grid-cols-[1fr_1fr_1fr] gap-2">
              {(() => {
                const t = hhmmTo12h(startTime)
                return (
                  <>
                    <select
                      aria-label="Start hour"
                      value={t.hour12}
                      onChange={(e) =>
                        setStartTime(toHHMM(Number(e.target.value), t.minute, t.period))
                      }
                      className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Start minute"
                      value={t.minute}
                      onChange={(e) =>
                        setStartTime(toHHMM(t.hour12, Number(e.target.value), t.period))
                      }
                      className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                        <option key={m} value={m}>
                          {pad2(m)}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Start period"
                      value={t.period}
                      onChange={(e) =>
                        setStartTime(toHHMM(t.hour12, t.minute, e.target.value as "AM" | "PM"))
                      }
                      className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </>
                )
              })()}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="end_time" className="text-foreground">
              End Time
            </Label>
            <div className="grid grid-cols-[1fr_1fr_1fr] gap-2">
              {(() => {
                const t = hhmmTo12h(endTime)
                return (
                  <>
                    <select
                      aria-label="End hour"
                      value={t.hour12}
                      onChange={(e) =>
                        setEndTime(toHHMM(Number(e.target.value), t.minute, t.period))
                      }
                      className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="End minute"
                      value={t.minute}
                      onChange={(e) =>
                        setEndTime(toHHMM(t.hour12, Number(e.target.value), t.period))
                      }
                      className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      {[0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55].map((m) => (
                        <option key={m} value={m}>
                          {pad2(m)}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="End period"
                      value={t.period}
                      onChange={(e) =>
                        setEndTime(toHHMM(t.hour12, t.minute, e.target.value as "AM" | "PM"))
                      }
                      className="w-full h-10 px-3 rounded-md bg-input border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </>
                )
              })()}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="break" className="text-foreground">
            Break (minutes)
          </Label>
          <Input
            id="break"
            type="number"
            min="0"
            value={breakMinutes}
            onChange={(e) => setBreakMinutes(e.target.value)}
            required
            className="bg-input border-border text-foreground"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="notes" className="text-foreground">
            Notes (optional)
          </Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any additional notes..."
            className="bg-input border-border text-foreground placeholder:text-muted-foreground resize-none"
            rows={3}
          />
        </div>

        {hours > 0 && (
          <div className="p-3 bg-secondary/30 rounded-md">
            <p className="text-sm text-muted-foreground">
              Total Hours: <span className="text-foreground font-medium">{hours.toFixed(1)}</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {format12h(startTime)} - {format12h(endTime)}
            </p>
          </div>
        )}
      </div>

      {error && <p className="text-destructive text-sm">{error}</p>}

      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="border-border text-foreground"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="bg-primary text-primary-foreground"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              {mode === "edit" ? "Saving..." : "Logging..."}
            </>
          ) : mode === "edit" ? (
            "Save Changes"
          ) : (
            "Log Shift"
          )}
        </Button>
      </div>
    </form>
  )
}
