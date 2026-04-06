"use client"

import Link from "next/link"
import { format } from "date-fns"
import { Plus, Edit2, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { Shift } from "@/lib/types"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

interface EmployeeShiftsProps {
  shifts: Shift[]
  employeeId: string
}

function pad2(n: number) {
  return String(n).padStart(2, "0")
}

function parseHHMM(time: string) {
  const [hhRaw, mmRaw] = time.split(":")
  const hh = Number(hhRaw)
  const mm = Number(mmRaw)
  if (!Number.isFinite(hh) || !Number.isFinite(mm)) return { hh: 0, mm: 0 }
  return { hh: Math.min(23, Math.max(0, hh)), mm: Math.min(59, Math.max(0, mm)) }
}

function format12h(time: string) {
  const { hh, mm } = parseHHMM(time)
  const isPM = hh >= 12
  const hour12 = hh % 12 === 0 ? 12 : hh % 12
  return `${hour12}:${pad2(mm)} ${isPM ? "PM" : "AM"}`
}

function calculateHours(startTime: string, endTime: string, breakMinutes: number): number {
  const start = new Date(`1970-01-01T${startTime}`)
  const end = new Date(`1970-01-01T${endTime}`)
  const hours = (end.getTime() - start.getTime()) / (1000 * 60 * 60)
  return hours - (breakMinutes / 60)
}

export function EmployeeShifts({ shifts, employeeId }: EmployeeShiftsProps) {
  const router = useRouter()
  const supabase = createClient()
  const [deleting, setDeleting] = useState<string | null>(null)

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this shift?")) return
    
    setDeleting(id)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setDeleting(null)
      return
    }
    await supabase.from("shifts").delete().eq("id", id).eq("user_id", user.id)
    router.refresh()
    setDeleting(null)
  }

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h2 className="font-semibold text-foreground">Shift History</h2>
        <Button asChild size="sm" className="bg-primary text-primary-foreground">
          <Link href={`/shifts/new?employee=${employeeId}`}>
            <Plus className="h-4 w-4 mr-1" />
            Log Shift
          </Link>
        </Button>
      </div>

      {shifts.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-muted-foreground">No shifts recorded yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {shifts.slice(0, 20).map((shift) => {
            const hours = calculateHours(shift.start_time, shift.end_time, shift.break_minutes)
            return (
              <div
                key={shift.id}
                className="flex items-center justify-between p-4 hover:bg-secondary/30 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="text-center min-w-[60px]">
                    <p className="text-sm font-medium text-foreground">
                      {format(new Date(shift.date), "EEE")}
                    </p>
                    <p className="text-lg font-semibold text-foreground">
                      {format(new Date(shift.date), "d")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(shift.date), "MMM")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-foreground">
                      {format12h(shift.start_time)} - {format12h(shift.end_time)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {shift.break_minutes} min break
                    </p>
                    {shift.notes && (
                      <p className="text-xs text-muted-foreground mt-1 italic">
                        {shift.notes}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-foreground">
                    {hours.toFixed(1)}h
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="h-8 w-8 p-0"
                    >
                      <Link href={`/shifts/${shift.id}/edit`}>
                        <Edit2 className="h-4 w-4 text-muted-foreground" />
                      </Link>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(shift.id)}
                      disabled={deleting === shift.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            )
          })}
          {shifts.length > 20 && (
            <div className="p-4 text-center">
              <p className="text-sm text-muted-foreground">
                Showing 20 of {shifts.length} shifts
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
