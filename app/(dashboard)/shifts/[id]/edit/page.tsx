import { createClient } from "@/lib/supabase/server"
import { ShiftForm } from "@/components/shift-form"
import type { Employee, ShiftTemplate, Shift } from "@/lib/types"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { notFound } from "next/navigation"

export default async function EditShiftPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  const { data: shift } = await supabase
    .from("shifts")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single()

  if (!shift) {
    notFound()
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
          <h1 className="text-2xl font-semibold text-foreground">Edit Shift</h1>
          <p className="text-sm text-muted-foreground">
            Update shift details
          </p>
        </div>

        <ShiftForm
          employees={(employees || []) as Employee[]}
          templates={(templates || []) as ShiftTemplate[]}
          shift={shift as Shift}
          mode="edit"
        />
      </div>
    </div>
  )
}
