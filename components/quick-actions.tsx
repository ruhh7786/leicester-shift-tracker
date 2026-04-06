import Link from "next/link"
import { Plus, Clock, FileText, UserPlus } from "lucide-react"
import { Button } from "@/components/ui/button"

export function QuickActions() {
  const actions = [
    {
      href: "/shifts/new",
      label: "Log Shift",
      description: "Record a new work shift",
      icon: Clock,
    },
    {
      href: "/employees/new",
      label: "Add Employee",
      description: "Register a new team member",
      icon: UserPlus,
    },
    {
      href: "/reports",
      label: "Generate Report",
      description: "Create monthly PDF reports",
      icon: FileText,
    },
  ]

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-foreground">Quick Actions</h2>
      </div>
      <div className="p-4 space-y-3">
        {actions.map((action) => (
          <Link key={action.href} href={action.href}>
            <Button
              variant="outline"
              className="w-full justify-start gap-3 h-auto py-3 bg-secondary/30 border-border hover:bg-secondary/50"
            >
              <action.icon className="h-5 w-5 text-accent" />
              <div className="text-left">
                <p className="font-medium text-foreground">{action.label}</p>
                <p className="text-xs text-muted-foreground">
                  {action.description}
                </p>
              </div>
            </Button>
          </Link>
        ))}
      </div>
    </div>
  )
}
