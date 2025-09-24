"use client"

import React, { useMemo } from "react"
import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns"

import {
  DraggableEvent,
  DroppableCell,
  EventItem,
  getAllEventsForDay,
  sortEvents,
  useEventVisibility,
  type CalendarEvent,
} from "@/components/ui/event-calendar"
import { EventGap, EventHeight } from "@/components/ui/event-calendar/constants"
import { cn } from "@/lib/utils"

interface MonthViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onEventSelect: (event: CalendarEvent) => void
  onEventCreate: (startTime: Date) => void
}

export function MonthView({
  currentDate,
  events,
  onEventSelect,
  onEventCreate,
}: MonthViewProps) {
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })

  const days = useMemo(() => {
    return eachDayOfInterval({ start: calendarStart, end: calendarEnd })
  }, [calendarStart, calendarEnd])

  const { contentRef, getVisibleEventCount } = useEventVisibility({
    eventHeight: EventHeight,
    eventGap: EventGap,
  })

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation()
    onEventSelect(event)
  }

  const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  return (
    <div className="flex h-full flex-col">
      {/* Week day headers */}
      <div className="grid grid-cols-7 border-b">
        {weekDays.map((day) => (
          <div
            key={day}
            className="border-r p-2 text-center text-sm font-medium text-muted-foreground last:border-r-0"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid flex-1 grid-cols-7">
        {days.map((day) => {
          const dayEvents = getAllEventsForDay(events, day)
          const sortedEvents = sortEvents(dayEvents)
          const visibleEventCount = getVisibleEventCount(sortedEvents.length)
          const visibleEvents = sortedEvents.slice(0, visibleEventCount)
          const hasMore = sortedEvents.length > visibleEventCount
          const remainingCount = sortedEvents.length - visibleEventCount

          return (
            <div
              key={day.toString()}
              className={cn(
                "border-r border-b p-1 last:border-r-0",
                !isSameMonth(day, currentDate) && "bg-muted/50",
                isToday(day) && "bg-primary/5"
              )}
            >
              <div className="flex h-full flex-col">
                {/* Date number */}
                <div
                  className={cn(
                    "mb-1 text-sm font-medium",
                    isToday(day) && "text-primary",
                    !isSameMonth(day, currentDate) && "text-muted-foreground"
                  )}
                >
                  {format(day, "d")}
                </div>

                {/* Events */}
                <div
                  ref={contentRef}
                  className="flex-1 space-y-1"
                  style={
                    {
                      "--event-height": `${EventHeight}px`,
                      "--event-gap": `${EventGap}px`,
                    } as React.CSSProperties
                  }
                >
                  {visibleEvents.map((event) => {
                    const eventStart = new Date(event.start)
                    const eventEnd = new Date(event.end)
                    const isFirstDay = isSameDay(day, eventStart)
                    const isLastDay = isSameDay(day, eventEnd)

                    return (
                      <div key={event.id}>
                        <DraggableEvent
                          event={event}
                          view="month"
                          onClick={(e) => handleEventClick(event, e)}
                          isFirstDay={isFirstDay}
                          isLastDay={isLastDay}
                        />
                      </div>
                    )
                  })}

                  {hasMore && (
                    <div className="text-xs text-muted-foreground">
                      +{remainingCount} more
                    </div>
                  )}
                </div>

                {/* Drop zone for creating new events */}
                <DroppableCell
                  id={`month-cell-${day.toISOString()}`}
                  date={day}
                  className="absolute inset-0"
                  onClick={() => onEventCreate(day)}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
