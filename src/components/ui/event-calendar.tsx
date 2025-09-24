"use client"

import { useState } from "react"
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, isToday } from "date-fns"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Plus, ChevronDown, Settings } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTheme } from "@/components/ThemeProvider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { CalendarEvent, CalendarView } from "./event-calendar/types"

interface EventCalendarProps {
  events: CalendarEvent[]
  onEventAdd?: (event: CalendarEvent) => void
  onEventUpdate?: (event: CalendarEvent) => void
  onEventDelete?: (eventId: string) => void
}

// Event colors that work with both light and dark themes
const colorClasses = {
  sky: "bg-blue-500 text-white",
  amber: "bg-amber-500 text-white", 
  orange: "bg-orange-500 text-white",
  emerald: "bg-emerald-500 text-white",
  violet: "bg-violet-500 text-white",
  rose: "bg-rose-500 text-white",
}

export function EventCalendar({ 
  events, 
  onEventAdd, 
  onEventUpdate, 
  onEventDelete 
}: EventCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<CalendarView>("month")
  const [showSettings, setShowSettings] = useState(false)
  const { theme } = useTheme()

  const goToPreviousMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1))
  }

  const goToNextMonth = () => {
    setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1))
  }

  const goToToday = () => {
    const today = new Date()
    setCurrentDate(today)
  }

  const getEventsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0]
    return events.filter(event => {
      const eventStart = event.start.toISOString().split('T')[0]
      const eventEnd = event.end.toISOString().split('T')[0]
      return dateStr >= eventStart && dateStr <= eventEnd
    })
  }

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
  }

  // Generate calendar days
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 })
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd })

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="h-full bg-background text-foreground">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-4">
          <Button 
            onClick={goToToday}
            variant="outline"
            className="rounded-lg px-3 py-2"
          >
            Today
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={goToPreviousMonth}
            className="p-2 rounded-lg"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={goToNextMonth}
            className="p-2 rounded-lg"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <h2 className="text-xl font-semibold text-foreground">
          {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h2>

        <div className="flex items-center gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline"
                className="rounded-lg px-3 py-2"
              >
                {view.charAt(0).toUpperCase() + view.slice(1)}
                <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setView("month")}>
                Month
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setView("week")}>
                Week
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setView("day")}>
                Day
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setView("agenda")}>
                Agenda
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button 
            onClick={() => onEventAdd?.({
              id: `event-${Date.now()}`,
              title: "New Event",
              description: "",
              start: new Date(),
              end: new Date(),
              allDay: true,
              color: "sky"
            })}
            className="rounded-lg px-3 py-2"
          >
            <Plus className="h-4 w-4 mr-2" />
            New event
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm"
                className="p-2 rounded-lg"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setShowSettings(!showSettings)}>
                Calendar Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("Export calendar")}>
                Export Calendar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("Import calendar")}>
                Import Calendar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => console.log("Calendar preferences")}>
                Preferences
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="p-4 border-b border-border bg-muted/30">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">Calendar Settings</h3>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setShowSettings(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              ×
            </Button>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Show week numbers</span>
              <input type="checkbox" className="rounded" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Start week on Monday</span>
              <input type="checkbox" className="rounded" />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-foreground">Show event times</span>
              <input type="checkbox" defaultChecked className="rounded" />
            </div>
          </div>
        </div>
      )}

      {/* Calendar Content */}
      <div className="p-4">
        {view === "month" && (
          <>
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map((day) => (
                <div key={day} className="text-center text-sm font-medium text-muted-foreground py-3">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((day) => {
                const isCurrentMonth = isSameMonth(day, currentDate)
                const isTodayDate = isToday(day)
                const dayEvents = getEventsForDate(day)
                const visibleEvents = dayEvents.slice(0, 3) // Show max 3 events
                const hasMore = dayEvents.length > 3

                return (
                  <div
                    key={day.toString()}
                    className={cn(
                      "min-h-[120px] p-2 border border-border bg-card hover:bg-accent/50 transition-colors",
                      !isCurrentMonth && "opacity-50"
                    )}
                  >
                    {/* Date number */}
                    <div className={cn(
                      "text-sm font-medium mb-2",
                      isCurrentMonth ? "text-foreground" : "text-muted-foreground",
                      isTodayDate && "bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center"
                    )}>
                      {format(day, 'd')}
                    </div>

                    {/* Events */}
                    <div className="space-y-1">
                      {visibleEvents.map((event, index) => (
                        <div
                          key={event.id}
                          className={cn(
                            "h-5 rounded text-xs px-2 py-1 truncate cursor-pointer hover:opacity-80",
                            colorClasses[event.color || "sky"]
                          )}
                          title={`${event.title}${!event.allDay ? ` - ${formatTime(event.start)}` : ''}`}
                        >
                          {!event.allDay && `${formatTime(event.start)} `}{event.title}
                        </div>
                      ))}
                      
                      {hasMore && (
                        <div className="text-xs text-muted-foreground px-2 py-1">
                          +{dayEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {view === "week" && (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-foreground mb-2">Week View</h3>
            <p className="text-muted-foreground">Week view coming soon...</p>
          </div>
        )}

        {view === "day" && (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-foreground mb-2">Day View</h3>
            <p className="text-muted-foreground">Day view coming soon...</p>
          </div>
        )}

        {view === "agenda" && (
          <div className="text-center py-12">
            <h3 className="text-lg font-semibold text-foreground mb-2">Agenda View</h3>
            <p className="text-muted-foreground">Agenda view coming soon...</p>
          </div>
        )}
      </div>
    </div>
  )
}
