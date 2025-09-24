"use client"

import { DndContext, DragEndEvent, DragOverEvent, DragStartEvent } from "@dnd-kit/core"
import { ReactNode } from "react"

interface CalendarDndProviderProps {
  children: ReactNode
}

export function CalendarDndProvider({ children }: CalendarDndProviderProps) {
  const handleDragStart = (event: DragStartEvent) => {
    // Handle drag start
    console.log("Drag started:", event.active.id)
  }

  const handleDragOver = (event: DragOverEvent) => {
    // Handle drag over
    console.log("Drag over:", event.over?.id)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    // Handle drag end
    console.log("Drag ended:", event.active.id, "to", event.over?.id)
  }

  return (
    <DndContext
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      {children}
    </DndContext>
  )
}
