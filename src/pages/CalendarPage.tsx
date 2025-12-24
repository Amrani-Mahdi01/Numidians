import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths } from "date-fns";

interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  end_date?: string;
  time?: string;
  location?: string;
  category?: string;
  type: 'event' | 'workshop';
}

const categoryColors: Record<string, string> = {
  'Internal': 'bg-blue-500',
  'Social': 'bg-green-500',
  'Cultural': 'bg-purple-500',
  'Charity': 'bg-pink-500',
  'Competition': 'bg-orange-500',
  'Academic': 'bg-cyan-500',
  'tech': 'bg-indigo-500',
  'default': 'bg-primary'
};

const CalendarPage = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const [eventsRes, workshopsRes] = await Promise.all([
        supabase.from('events').select('*').eq('is_published', true),
        supabase.from('workshops').select('*').eq('is_published', true)
      ]);

      const allEvents: Event[] = [
        ...(eventsRes.data || []).map(e => ({ ...e, type: 'event' as const })),
        ...(workshopsRes.data || []).map(w => ({ ...w, type: 'workshop' as const }))
      ];

      setEvents(allEvents);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const startDayOfWeek = monthStart.getDay();
  const paddingDays = Array(startDayOfWeek).fill(null);

  const getEventsForDay = (day: Date) => {
    return events.filter(event => {
      const eventDate = new Date(event.date);
      return isSameDay(eventDate, day);
    });
  };

  const selectedDayEvents = selectedDate ? getEventsForDay(selectedDate) : [];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Events Calendar</h1>
          <p className="text-muted-foreground">View all upcoming events and workshops</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <Button variant="ghost" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
                <ChevronLeft className="h-5 w-5" />
              </Button>
              <CardTitle className="text-xl">
                {format(currentDate, 'MMMM yyyy')}
              </CardTitle>
              <Button variant="ghost" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
                <ChevronRight className="h-5 w-5" />
              </Button>
            </CardHeader>
            <CardContent>
              {/* Day headers */}
              <div className="grid grid-cols-7 gap-1 mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center text-sm font-medium text-muted-foreground p-2">
                    {day}
                  </div>
                ))}
              </div>
              
              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-1">
                {paddingDays.map((_, index) => (
                  <div key={`padding-${index}`} className="aspect-square" />
                ))}
                {daysInMonth.map(day => {
                  const dayEvents = getEventsForDay(day);
                  const isSelected = selectedDate && isSameDay(day, selectedDate);
                  const isToday = isSameDay(day, new Date());

                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => setSelectedDate(day)}
                      className={`aspect-square p-1 rounded-lg border transition-all hover:bg-accent ${
                        isSelected ? 'bg-primary text-primary-foreground' : ''
                      } ${isToday && !isSelected ? 'border-primary' : 'border-transparent'}`}
                    >
                      <div className="text-sm font-medium">{format(day, 'd')}</div>
                      {dayEvents.length > 0 && (
                        <div className="flex flex-wrap gap-0.5 mt-1 justify-center">
                          {dayEvents.slice(0, 3).map((event, idx) => (
                            <div
                              key={idx}
                              className={`w-1.5 h-1.5 rounded-full ${categoryColors[event.category || 'default']}`}
                            />
                          ))}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 flex flex-wrap gap-3 justify-center">
                {Object.entries(categoryColors).filter(([k]) => k !== 'default').map(([category, color]) => (
                  <div key={category} className="flex items-center gap-1.5 text-xs">
                    <div className={`w-2.5 h-2.5 rounded-full ${color}`} />
                    <span className="capitalize">{category}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Selected day events */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select a date'}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedDate ? (
                <p className="text-muted-foreground text-center py-8">
                  Click on a date to view events
                </p>
              ) : selectedDayEvents.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">
                  No events on this day
                </p>
              ) : (
                <div className="space-y-4">
                  {selectedDayEvents.map(event => (
                    <Card key={event.id} className="border-l-4" style={{ borderLeftColor: `var(--${event.type === 'workshop' ? 'primary' : 'secondary'})` }}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-semibold">{event.title}</h3>
                          <Badge variant={event.type === 'workshop' ? 'default' : 'secondary'}>
                            {event.type}
                          </Badge>
                        </div>
                        {event.time && (
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mb-1">
                            <Clock className="h-3.5 w-3.5" />
                            {event.time}
                          </div>
                        )}
                        {event.location && (
                          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                            <MapPin className="h-3.5 w-3.5" />
                            {event.location}
                          </div>
                        )}
                        {event.category && (
                          <Badge variant="outline" className="mt-2 capitalize">
                            {event.category}
                          </Badge>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CalendarPage;