"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2 } from "lucide-react"
import type { Employee } from "@/lib/types"

export default function EditEmployeePage() {
  const router = useRouter()
  const params = useParams()
  const id = params.id as string
  const supabase = createClient()

  const [loading, setLoading] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [employee, setEmployee] = useState<Employee | null>(null)

  const [name, setName] = useState("")
  const [role, setRole] = useState("")
  const [hourlyRate, setHourlyRate] = useState("")

  useEffect(() => {
    async function fetchEmployee() {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        setFetching(false)
        return
      }

      const { data, error } = await supabase
        .from("employees")
        .select("*")
        .eq("id", id)
        .eq("user_id", user.id)
        .single()

      if (error) {
        setError(error.message)
      }

      if (data) {
        setEmployee(data)
        setName(data.name)
        setRole(data.role)
        setHourlyRate(data.hourly_rate.toString())
      }
      setFetching(false)
    }

    fetchEmployee()
  }, [id, supabase])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setError("You must be logged in")
      setLoading(false)
      return
    }

    const { error } = await supabase
      .from("employees")
      .update({
        name,
        role,
        hourly_rate: parseFloat(hourlyRate),
      })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push(`/employees/${id}`)
    router.refresh()
  }

  if (fetching) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!employee) {
    return (
      <div className="p-6 lg:p-8 text-center">
        <p className="text-muted-foreground">Employee not found</p>
      </div>
    )
  }

  return (
    <div className="p-6 lg:p-8 max-w-xl">
      <div className="mb-6">
        <Link
          href={`/employees/${id}`}
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Employee
        </Link>
      </div>

      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            Edit Employee
          </h1>
          <p className="text-sm text-muted-foreground">
            Update employee details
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
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role" className="text-foreground">
                Role / Position
              </Label>
              <Input
                id="role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="hourly_rate" className="text-foreground">
                Hourly Rate (£)
              </Label>
              <Input
                id="hourly_rate"
                type="number"
                step="0.01"
                min="0"
                value={hourlyRate}
                onChange={(e) => setHourlyRate(e.target.value)}
                required
                className="bg-input border-border text-foreground"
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
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
