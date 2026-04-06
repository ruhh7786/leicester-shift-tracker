import { createClient } from "@/lib/supabase/server"
import { HourCycleManager } from "@/components/hour-cycle-manager"
import { ShiftTemplateManager } from "@/components/shift-template-manager"
import type { HourCycle, ShiftTemplate } from "@/lib/types"

export default async function SettingsPage() {
  const supabase = await createClient()

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()
  if (userError) {
    throw new Error(userError.message)
  }

  const { data: cycles, error: cyclesError } = await supabase
    .from("hour_cycles")
    .select("*")
    .eq("user_id", user!.id)
    .order("start_date", { ascending: false })
  if (cyclesError) {
    throw new Error(cyclesError.message)
  }

  const { data: templates, error: templatesError } = await supabase
    .from("shift_templates")
    .select("*")
    .eq("user_id", user!.id)
    .order("name")
  if (templatesError) {
    throw new Error(templatesError.message)
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure hour cycles and shift templates
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <HourCycleManager cycles={(cycles || []) as HourCycle[]} />
        <ShiftTemplateManager templates={(templates || []) as ShiftTemplate[]} />
      </div>
    </div>
  )
}
