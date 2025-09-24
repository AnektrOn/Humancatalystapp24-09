"use client"

import { useDroppable } from "@dnd-kit/core"
import { cn } from "@/lib/utils"

interface DroppableCellProps {
  id: string
  date: Date
  time?: number
  className?: string
  onClick?: () => void
  children?: React.ReactNode
}

export function DroppableCell({
  id,
  date,
  time,
  className,
  onClick,
  children,
}: DroppableCellProps) {
  const { isOver, setNodeRef } = useDroppable({
    id,
    data: {
      date,
      time,
    },
  })

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "relative",
        isOver && "bg-primary/10",
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}
