"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2 } from "lucide-react"

export default function NewEmployeePage() {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError("You must be logged in to add employees")
      setLoading(false)
      return
    }

    const form = e.target as HTMLFormElement
    const formData = new FormData(form)
    const name = formData.get("name") as string
    const role = formData.get("role") as string
    const hourlyRate = parseFloat(formData.get("hourly_rate") as string)

    const { error, data } = await supabase.from("employees").insert({
      name,
      role,
      hourly_rate: hourlyRate,
      is_active: true,
      user_id: user.id,
    }).select()

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push("/employees")
    router.refresh()
  }

  return (
    <div className="p-6 lg:p-8 max-w-xl">
      <div className="mb-6">
        <Link
          href="/employees"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employees
        </Link>
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Add Employee
          </h1>
          <p className="text-sm text-muted-foreground">
            Register a new team member
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="bg-card border border-border rounded-lg p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">
                Full Name
              </Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. John Smith"
                required
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-foreground">
                Role / Position
              </Label>
              <Input
                id="role"
                name="role"
                placeholder="e.g. Baker, Cashier, Manager"
                required
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hourly_rate" className="text-foreground">
                Hourly Rate (£)
              </Label>
              <Input
                id="hourly_rate"
                name="hourly_rate"
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g. 12.50"
                required
                className="bg-input border-border text-foreground placeholder:text-muted-foreground"
              />
            </div>
          </div>

          {error && <p className="text-destructive text-sm">{error}</p>}

          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="border-border text-foreground"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-primary text-primary-foreground"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                "Add Employee"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
