"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { format } from "date-fns"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Check, Loader2 } from "lucide-react"
import type { HourCycle } from "@/lib/types"

interface HourCycleManagerProps {
  cycles: HourCycle[]
}

export function HourCycleManager({ cycles }: HourCycleManagerProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState("")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    await supabase.from("hour_cycles").insert({
      name,
      start_date: startDate,
      end_date: endDate,
      is_current: cycles.length === 0,
      user_id: user.id,
    })

    setName("")
    setStartDate("")
    setEndDate("")
    setShowForm(false)
    setLoading(false)
    router.refresh()
  }

  async function setAsCurrent(id: string) {
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }
    await supabase
      .from("hour_cycles")
      .update({ is_current: false })
      .eq("user_id", user.id)
      .neq("id", id)
    await supabase
      .from("hour_cycles")
      .update({ is_current: true })
      .eq("user_id", user.id)
      .eq("id", id)
    setLoading(false)
    router.refresh()
  }

  async function deleteCycle(id: string) {
    if (!confirm("Are you sure you want to delete this cycle?")) return
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }
    await supabase.from("hour_cycles").delete().eq("id", id).eq("user_id", user.id)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Hour Cycles</h2>
          <p className="text-xs text-muted-foreground">
            Define pay periods for tracking hours
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Cycle
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="p-4 border-b border-border space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cycle-name" className="text-foreground">
              Cycle Name
            </Label>
            <Input
              id="cycle-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. March 2026"
              required
              className="bg-input border-border text-foreground"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date" className="text-foreground">
                Start Date
              </Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-date" className="text-foreground">
                End Date
              </Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowForm(false)}
              className="border-border"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={loading}
              className="bg-primary text-primary-foreground"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create"}
            </Button>
          </div>
        </form>
      )}

      {cycles.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-muted-foreground text-sm">No cycles created yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {cycles.map((cycle) => (
            <div
              key={cycle.id}
              className="flex items-center justify-between p-4 hover:bg-secondary/30"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-foreground">{cycle.name}</p>
                  {cycle.is_current && (
                    <span className="text-xs bg-accent/20 text-accent px-2 py-0.5 rounded-full">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(cycle.start_date), "MMM d")} -{" "}
                  {format(new Date(cycle.end_date), "MMM d, yyyy")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {!cycle.is_current && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAsCurrent(cycle.id)}
                    disabled={loading}
                    className="h-8 w-8 p-0"
                    title="Set as current"
                  >
                    <Check className="h-4 w-4 text-muted-foreground" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deleteCycle(cycle.id)}
                  disabled={loading}
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
