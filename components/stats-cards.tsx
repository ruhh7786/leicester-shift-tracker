import { Users, UserCheck, Clock, CalendarDays } from "lucide-react"

interface StatsCardsProps {
  totalEmployees: number
  activeEmployees: number
  totalHours: number
  totalShifts: number
}

export function StatsCards({
  totalEmployees,
  activeEmployees,
  totalHours,
  totalShifts,
}: StatsCardsProps) {
  const stats = [
    {
      label: "Total Employees",
      value: totalEmployees,
      icon: Users,
      color: "text-chart-1",
    },
    {
      label: "Active Employees",
      value: activeEmployees,
      icon: UserCheck,
      color: "text-chart-2",
    },
    {
      label: "Hours This Cycle",
      value: totalHours.toFixed(1),
      icon: Clock,
      color: "text-chart-3",
    },
    {
      label: "Shifts This Cycle",
      value: totalShifts,
      icon: CalendarDays,
      color: "text-chart-4",
    },
  ]

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-card border border-border rounded-lg p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{stat.label}</span>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </div>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  )
}
