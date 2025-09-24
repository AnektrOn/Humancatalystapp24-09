"use client"

import React, { useMemo } from "react"
import { addDays, format, isSameDay, isToday } from "date-fns"

import {
  EventItem,
  getAgendaEventsForDay,
  AgendaDaysToShow,
  type CalendarEvent,
} from "@/components/ui/event-calendar"

interface AgendaViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onEventSelect: (event: CalendarEvent) => void
  onEventCreate: (startTime: Date) => void
}

export function AgendaView({
  currentDate,
  events,
  onEventSelect,
  onEventCreate,
}: AgendaViewProps) {
  const days = useMemo(() => {
    return Array.from({ length: AgendaDaysToShow }, (_, i) =>
      addDays(currentDate, i)
    )
  }, [currentDate])

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation()
    onEventSelect(event)
  }

  return (
    <div data-slot="agenda-view" className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-6">
          {days.map((day) => {
            const dayEvents = getAgendaEventsForDay(events, day)
            const isCurrentDay = isToday(day)

            return (
              <div key={day.toISOString()} className="space-y-3">
                {/* Day header */}
                <div className="flex items-center gap-4">
                  <div className="min-w-0 flex-1">
                    <h3
                      className={`text-lg font-semibold ${
                        isCurrentDay ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {format(day, "EEEE, MMMM d")}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {dayEvents.length} event{dayEvents.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  {isCurrentDay && (
                    <div className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                      Today
                    </div>
                  )}
                </div>

                {/* Events for this day */}
                {dayEvents.length === 0 ? (
                  <div className="rounded-lg border border-dashed p-8 text-center">
                    <p className="text-sm text-muted-foreground">
                      No events scheduled
                    </p>
                    <button
                      className="mt-2 text-sm text-primary hover:underline"
                      onClick={() => onEventCreate(day)}
                    >
                      Add event
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {dayEvents.map((event) => {
                      const eventStart = new Date(event.start)
                      const eventEnd = new Date(event.end)
                      const isFirstDay = isSameDay(day, eventStart)
                      const isLastDay = isSameDay(day, eventEnd)

                      return (
                        <EventItem
                          key={event.id}
                          event={event}
                          view="agenda"
                          onClick={(e) => handleEventClick(event, e)}
                          isFirstDay={isFirstDay}
                          isLastDay={isLastDay}
                        />
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
