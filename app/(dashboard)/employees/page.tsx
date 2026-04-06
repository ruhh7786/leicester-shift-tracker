import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { EmployeesTable } from "@/components/employees-table"
import type { Employee } from "@/lib/types"

export default async function EmployeesPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  const { data: employees, error } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user!.id)
    .order("name")
  if (error) {
    throw new Error(error.message)
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Employees</h1>
          <p className="text-sm text-muted-foreground">
            Manage your team members
          </p>
        </div>
        <Button asChild className="bg-primary text-primary-foreground">
          <Link href="/employees/new">
            <Plus className="h-4 w-4 mr-2" />
            Add Employee
          </Link>
        </Button>
      </div>

      <EmployeesTable employees={(employees || []) as Employee[]} />
    </div>
  )
}
