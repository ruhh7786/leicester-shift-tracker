"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Trash2, Loader2 } from "lucide-react"
import type { ShiftTemplate } from "@/lib/types"

interface ShiftTemplateManagerProps {
  templates: ShiftTemplate[]
}

export function ShiftTemplateManager({ templates }: ShiftTemplateManagerProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState("")
  const [startTime, setStartTime] = useState("09:00")
  const [endTime, setEndTime] = useState("17:00")
  const [breakMinutes, setBreakMinutes] = useState("0")

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }

    await supabase.from("shift_templates").insert({
      name,
      start_time: startTime,
      end_time: endTime,
      break_minutes: parseInt(breakMinutes) || 0,
      user_id: user.id,
    })

    setName("")
    setStartTime("09:00")
    setEndTime("17:00")
    setBreakMinutes("0")
    setShowForm(false)
    setLoading(false)
    router.refresh()
  }

  async function deleteTemplate(id: string) {
    if (!confirm("Are you sure you want to delete this template?")) return
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }
    await supabase.from("shift_templates").delete().eq("id", id).eq("user_id", user.id)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="bg-card border border-border rounded-lg">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-foreground">Shift Templates</h2>
          <p className="text-xs text-muted-foreground">
            Quick presets for common shift times
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="bg-primary text-primary-foreground"
        >
          <Plus className="h-4 w-4 mr-1" />
          Add Template
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="p-4 border-b border-border space-y-4">
          <div className="space-y-2">
            <Label htmlFor="template-name" className="text-foreground">
              Template Name
            </Label>
            <Input
              id="template-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morning Shift"
              required
              className="bg-input border-border text-foreground"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="template-start" className="text-foreground">
                Start
              </Label>
              <Input
                id="template-start"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-end" className="text-foreground">
                End
              </Label>
              <Input
                id="template-end"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template-break" className="text-foreground">
                Break (min)
              </Label>
              <Input
                id="template-break"
                type="number"
                min="0"
                value={breakMinutes}
                onChange={(e) => setBreakMinutes(e.target.value)}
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

      {templates.length === 0 ? (
        <div className="p-8 text-center">
          <p className="text-muted-foreground text-sm">No templates created yet.</p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {templates.map((template) => (
            <div
              key={template.id}
              className="flex items-center justify-between p-4 hover:bg-secondary/30"
            >
              <div>
                <p className="font-medium text-foreground">{template.name}</p>
                <p className="text-xs text-muted-foreground">
                  {template.start_time.slice(0, 5)} - {template.end_time.slice(0, 5)} ({template.break_minutes} min break)
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteTemplate(template.id)}
                disabled={loading}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
