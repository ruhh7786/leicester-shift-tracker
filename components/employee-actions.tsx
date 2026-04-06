"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { MoreHorizontal, UserX, UserCheck, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Employee } from "@/lib/types"

interface EmployeeActionsProps {
  employee: Employee
}

export function EmployeeActions({ employee }: EmployeeActionsProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  async function toggleActive() {
    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }
    await supabase
      .from("employees")
      .update({ is_active: !employee.is_active })
      .eq("id", employee.id)
      .eq("user_id", user.id)
    router.refresh()
    setLoading(false)
  }

  async function deleteEmployee() {
    if (
      !confirm(
        "Are you sure you want to delete this employee? This will also delete all their shifts."
      )
    ) {
      return
    }

    setLoading(true)
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      setLoading(false)
      return
    }
    await supabase.from("employees").delete().eq("id", employee.id).eq("user_id", user.id)
    router.push("/employees")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="border-border"
          disabled={loading}
        >
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="bg-card border-border">
        <DropdownMenuItem
          onClick={toggleActive}
          className="cursor-pointer text-foreground"
        >
          {employee.is_active ? (
            <>
              <UserX className="h-4 w-4 mr-2" />
              Mark Inactive
            </>
          ) : (
            <>
              <UserCheck className="h-4 w-4 mr-2" />
              Mark Active
            </>
          )}
        </DropdownMenuItem>
        <DropdownMenuSeparator className="bg-border" />
        <DropdownMenuItem
          onClick={deleteEmployee}
          className="cursor-pointer text-destructive focus:text-destructive"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete Employee
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
