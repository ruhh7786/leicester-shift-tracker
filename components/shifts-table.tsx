"use client"

import Link from "next/link"
import { format } from "date-fns"
import { Edit2, Trash2 } from "lucide-react"
import type { Shift } from "@/lib/types"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

interface ShiftsTableProps {
  shifts: Shift[]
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

export function ShiftsTable({ shifts }: ShiftsTableProps) {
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

  if (shifts.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-8 text-center">
        <p className="text-muted-foreground">No shifts recorded yet.</p>
        <Link
          href="/shifts/new"
          className="text-accent hover:underline text-sm mt-1 inline-block"
        >
          Log your first shift
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Date
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Employee
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">
                Time
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">
                Break
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Hours
              </th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {shifts.map((shift) => {
              const hours = calculateHours(shift.start_time, shift.end_time, shift.break_minutes)
              return (
                <tr
                  key={shift.id}
                  className="hover:bg-secondary/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <span className="text-foreground font-medium">
                      {format(new Date(shift.date), "EEE, MMM d")}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/employees/${shift.employee_id}`}
                      className="text-foreground hover:text-accent"
                    >
                      {shift.employee?.name || "Unknown"}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground hidden sm:table-cell">
                    {format12h(shift.start_time)} - {format12h(shift.end_time)}
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">
                    {shift.break_minutes} min
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-foreground font-medium">
                      {hours.toFixed(1)}h
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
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
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
