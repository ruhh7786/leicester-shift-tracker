"use client"

import { format } from "date-fns"
import type { HourCycle } from "@/lib/types"
import { Calendar } from "lucide-react"

interface DashboardHeaderProps {
  currentCycle: HourCycle | null
}

export function DashboardHeader({ currentCycle }: DashboardHeaderProps) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
      {currentCycle ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>
            Current Cycle: {currentCycle.name} ({format(new Date(currentCycle.start_date), "MMM d")} - {format(new Date(currentCycle.end_date), "MMM d, yyyy")})
          </span>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          No active hour cycle. Create one in Settings.
        </p>
      )}
    </div>
  )
}
