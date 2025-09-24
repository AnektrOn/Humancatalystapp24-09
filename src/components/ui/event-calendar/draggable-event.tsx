"use client"

import { useDraggable } from "@dnd-kit/core"
import { EventItem, type CalendarEvent } from "@/components/ui/event-calendar"

interface DraggableEventProps {
  event: CalendarEvent
  view: "month" | "week" | "day" | "agenda"
  onClick?: (e: React.MouseEvent) => void
  showTime?: boolean
  height?: number
  isFirstDay?: boolean
  isLastDay?: boolean
}

export function DraggableEvent({
  event,
  view,
  onClick,
  showTime,
  height,
  isFirstDay = true,
  isLastDay = true,
}: DraggableEventProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: event.id,
    data: {
      event,
    },
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
    >
      <EventItem
        event={event}
        view={view}
        onClick={onClick}
        showTime={showTime}
        isDragging={isDragging}
        isFirstDay={isFirstDay}
        isLastDay={isLastDay}
        style={height ? { height: `${height}px` } : undefined}
      />
    </div>
  )
}
