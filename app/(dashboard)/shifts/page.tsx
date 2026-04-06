import Link from "next/link"
import { createClient } from "@/lib/supabase/server"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { ShiftsTable } from "@/components/shifts-table"
import type { Shift } from "@/lib/types"

export default async function ShiftsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  const { data: shifts, error } = await supabase
    .from("shifts")
    .select("*, employee:employees(*)")
    .eq("user_id", user!.id)
    .order("date", { ascending: false })
    .order("start_time", { ascending: false })
    .limit(100)
  if (error) {
    throw new Error(error.message)
  }

  return (
    <div className="p-6 lg:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Shifts</h1>
          <p className="text-sm text-muted-foreground">
            View and manage work shifts
          </p>
        </div>
        <Button asChild className="bg-primary text-primary-foreground">
          <Link href="/shifts/new">
            <Plus className="h-4 w-4 mr-2" />
            Log Shift
          </Link>
        </Button>
      </div>

      <ShiftsTable shifts={(shifts || []) as Shift[]} />
    </div>
  )
}
