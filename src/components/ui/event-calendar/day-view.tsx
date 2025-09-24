"use client"

import React, { useMemo } from "react"
import {
  addHours,
  eachHourOfInterval,
  format,
  getHours,
  isSameDay,
  isToday,
  startOfDay,
} from "date-fns"

import {
  DraggableEvent,
  DroppableCell,
  EventItem,
  getEventsForDay,
  useCurrentTimeIndicator,
  WeekCellsHeight,
  type CalendarEvent,
} from "@/components/ui/event-calendar"
import {
  EndHour,
  StartHour,
} from "@/components/ui/event-calendar/constants"

interface DayViewProps {
  currentDate: Date
  events: CalendarEvent[]
  onEventSelect: (event: CalendarEvent) => void
  onEventCreate: (startTime: Date) => void
}

export function DayView({
  currentDate,
  events,
  onEventSelect,
  onEventCreate,
}: DayViewProps) {
  const hours = useMemo(() => {
    const dayStart = startOfDay(currentDate)
    return eachHourOfInterval({
      start: addHours(dayStart, StartHour),
      end: addHours(dayStart, EndHour - 1),
    })
  }, [currentDate])

  const dayEvents = useMemo(() => {
    return getEventsForDay(events, currentDate)
  }, [events, currentDate])

  const handleEventClick = (event: CalendarEvent, e: React.MouseEvent) => {
    e.stopPropagation()
    onEventSelect(event)
  }

  const { currentTimePosition, currentTimeVisible } = useCurrentTimeIndicator(
    currentDate,
    "day"
  )

  return (
    <div data-slot="day-view" className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b p-4">
        <h3 className="text-lg font-semibold">
          {format(currentDate, "EEEE, MMMM d, yyyy")}
        </h3>
        <p className="text-sm text-muted-foreground">
          {dayEvents.length} event{dayEvents.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Time grid */}
      <div className="flex flex-1 overflow-hidden">
        {/* Time labels */}
        <div className="w-16 border-r">
          {hours.map((hour) => (
            <div
              key={hour.toString()}
              className="border-b p-2 text-right text-sm text-muted-foreground"
              style={{ height: `${WeekCellsHeight}px` }}
            >
              {format(hour, "h a")}
            </div>
          ))}
        </div>

        {/* Events column */}
        <div className="flex-1 relative">
          {/* Hour lines */}
          {hours.map((hour) => (
            <div
              key={hour.toString()}
              className="border-b border-border/50"
              style={{ height: `${WeekCellsHeight}px` }}
            />
          ))}

          {/* Events */}
          {dayEvents.map((event) => {
            const eventStart = new Date(event.start)
            const eventEnd = new Date(event.end)
            const startHour = getHours(eventStart)
            const startMinute = eventStart.getMinutes()
            const endHour = getHours(eventEnd)
            const endMinute = eventEnd.getMinutes()

            const top = ((startHour - StartHour) * 60 + startMinute) * (WeekCellsHeight / 60)
            const height = ((endHour - startHour) * 60 + (endMinute - startMinute)) * (WeekCellsHeight / 60)

            return (
              <div
                key={event.id}
                className="absolute left-1 right-1"
                style={{
                  top: `${top}px`,
                  height: `${height}px`,
                }}
              >
                <DraggableEvent
                  event={event}
                  view="day"
                  onClick={(e) => handleEventClick(event, e)}
                  showTime
                />
              </div>
            )
          })}

          {/* Current time indicator */}
          {currentTimeVisible && isToday(currentDate) && (
            <div
              className="pointer-events-none absolute right-0 left-0 z-20"
              style={{ top: `${currentTimePosition}%` }}
            >
              <div className="relative flex items-center">
                <div className="bg-primary absolute -left-1 h-2 w-2 rounded-full"></div>
                <div className="bg-primary h-[2px] w-full"></div>
              </div>
            </div>
          )}

          {/* Drop zones for each hour */}
          {hours.map((hour) => {
            const hourValue = getHours(hour)
            return (
              <DroppableCell
                key={hour.toString()}
                id={`day-cell-${currentDate.toISOString()}-${hourValue}`}
                date={currentDate}
                time={hourValue}
                className="absolute w-full"
                style={{
                  top: `${(hourValue - StartHour) * WeekCellsHeight}px`,
                  height: `${WeekCellsHeight}px`,
                }}
                onClick={() => {
                  const startTime = new Date(currentDate)
                  startTime.setHours(hourValue)
                  startTime.setMinutes(0)
                  onEventCreate(startTime)
                }}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
