"use client"

import Link from "next/link"
import { ChevronRight, UserCheck, UserX } from "lucide-react"
import type { Employee } from "@/lib/types"

interface EmployeesTableProps {
  employees: Employee[]
}

export function EmployeesTable({ employees }: EmployeesTableProps) {
  if (employees.length === 0) {
    return (
      <div className="bg-card border border-border rounded-lg p-8 text-center">
        <p className="text-muted-foreground">No employees yet.</p>
        <Link
          href="/employees/new"
          className="text-accent hover:underline text-sm mt-1 inline-block"
        >
          Add your first employee
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-secondary/30">
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Name
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3 hidden sm:table-cell">
                Role
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3 hidden md:table-cell">
                Hourly Rate
              </th>
              <th className="text-left text-sm font-medium text-muted-foreground px-4 py-3">
                Status
              </th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {employees.map((employee) => (
              <tr
                key={employee.id}
                className="hover:bg-secondary/30 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-medium text-secondary-foreground">
                        {employee.name.split(" ").map((n) => n[0]).join("")}
                      </span>
                    </div>
                    <span className="font-medium text-foreground">
                      {employee.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-muted-foreground hidden sm:table-cell">
                  {employee.role}
                </td>
                <td className="px-4 py-3 text-sm text-foreground hidden md:table-cell">
                  £{employee.hourly_rate.toFixed(2)}/hr
                </td>
                <td className="px-4 py-3">
                  {employee.is_active ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-success bg-success/10 px-2 py-1 rounded-full">
                      <UserCheck className="h-3 w-3" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                      <UserX className="h-3 w-3" />
                      Inactive
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Link
                    href={`/employees/${employee.id}`}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
