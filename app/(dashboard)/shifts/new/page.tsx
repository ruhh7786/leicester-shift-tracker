import { createClient } from "@/lib/supabase/server"
import { ShiftForm } from "@/components/shift-form"
import type { Employee, ShiftTemplate } from "@/lib/types"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default async function NewShiftPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = (await searchParams) || {}
  const employeeFromQueryRaw = sp.employee
  const employeeFromQuery =
    typeof employeeFromQueryRaw === "string"
      ? employeeFromQueryRaw
      : Array.isArray(employeeFromQueryRaw)
        ? employeeFromQueryRaw[0]
        : undefined

  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  const { data: employees } = await supabase
    .from("employees")
    .select("*")
    .eq("user_id", user!.id)
    .eq("is_active", true)
    .order("name")

  const { data: templates } = await supabase
    .from("shift_templates")
    .select("*")
    .eq("user_id", user!.id)
    .order("name")

  return (
    <div className="p-6 lg:p-8 max-w-xl">
      <div className="mb-6">
        <Link
          href="/shifts"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Shifts
        </Link>
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Log Shift</h1>
          <p className="text-sm text-muted-foreground">
            Record a new work shift
          </p>
        </div>

        <ShiftForm
          employees={(employees || []) as Employee[]}
          templates={(templates || []) as ShiftTemplate[]}
          initialEmployeeId={employeeFromQuery}
          lockEmployee={Boolean(employeeFromQuery)}
        />
      </div>
    </div>
  )
}
