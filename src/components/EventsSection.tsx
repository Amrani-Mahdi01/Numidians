import { useState, useEffect } from "react";
import { Calendar, MapPin, Clock, ArrowRight, Users, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { EventRegistrationDialog } from "./EventRegistrationDialog";
import { format } from "date-fns";

interface Event {
  id: string;
  title: string;
  description: string | null;
  date: string;
  end_date: string | null;
  time: string | null;
  location: string | null;
  category: string | null;
  max_participants: number | null;
  is_published: boolean;
  image_url: string | null;
}

interface RegistrationCount {
  event_id: string;
  count: number;
}

export const EventsSection = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [registrationCounts, setRegistrationCounts] = useState<Record<string, number>>({});
  const [userRegistrations, setUserRegistrations] = useState<Set<string>>(new Set());
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchEvents = async () => {
    try {
      console.log("[Events] Fetching published events from Supabase...");
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("is_published", true)
        .order("date", { ascending: true })
        .limit(4);

      if (error) {
        console.error("[Events] Error fetching events:", error);
        setEvents([]);
        return;
      }

      console.log("[Events] Successfully fetched", data?.length || 0, "events");
      data?.forEach((event) => {
        console.log(`[Events] Event: ${event.title} (${event.category}) - ${event.date}`);
      });
      setEvents(data || []);

      // Fetch registration counts for all events
      if (data && data.length > 0) {
        const eventIds = data.map((e) => e.id);
        console.log("[Events] Fetching registration counts for", eventIds.length, "events");
        const { data: regData, error: regError } = await supabase
          .from("event_registrations")
          .select("event_id")
          .in("event_id", eventIds);

        if (regError) {
          console.error("[Events] Error fetching registration counts:", regError);
        } else if (regData) {
          const counts: Record<string, number> = {};
          regData.forEach((reg) => {
            counts[reg.event_id] = (counts[reg.event_id] || 0) + 1;
          });
          console.log("[Events] Registration counts:", counts);
          setRegistrationCounts(counts);
        }
      }
    } catch (err) {
      console.error("[Events] Exception while fetching events:", err);
      setEvents([]);
    }
  };

  const fetchUserRegistrations = async () => {
    if (!user) {
      console.log("[Events] No user logged in, skipping user registrations fetch");
      setUserRegistrations(new Set());
      return;
    }

    try {
      console.log("[Events] Fetching user registrations for user:", user.id);
      const { data, error } = await supabase
        .from("event_registrations")
        .select("event_id")
        .eq("user_id", user.id);

      if (error) {
        console.error("[Events] Error fetching user registrations:", error);
        setUserRegistrations(new Set());
        return;
      }

      const userRegs = data?.map((r) => r.event_id) || [];
      console.log("[Events] User is registered for", userRegs.length, "events");
      setUserRegistrations(new Set(userRegs));
    } catch (err) {
      console.error("[Events] Exception fetching user registrations:", err);
      setUserRegistrations(new Set());
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchEvents();
      await fetchUserRegistrations();
      setIsLoading(false);
    };
    loadData();
  }, [user]);

  const handleEventClick = (event: Event) => {
    setSelectedEvent(event);
    setDialogOpen(true);
  };

  const handleRegistrationChange = () => {
    fetchEvents();
    fetchUserRegistrations();
  };

  const formatEventDate = (date: string, endDate: string | null) => {
    const start = format(new Date(date), "MMM d, yyyy");
    if (endDate) {
      const end = format(new Date(endDate), "MMM d, yyyy");
      return `${start} - ${end}`;
    }
    return start;
  };

  const getStaggerClass = (index: number) => {
    return `stagger-${Math.min(index + 1, 5)}`;
  };

  if (isLoading) {
    return (
      <section id="events" className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      </section>
    );
  }

  if (events.length === 0) {
    return (
      <section id="events" className="py-24 relative">
        <div className="absolute inset-0 topography-pattern opacity-20" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <Calendar className="text-primary" size={24} />
            <span className="text-primary font-semibold">Our Events</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Upcoming <span className="text-gradient">Events</span>
          </h2>
          <div className="glass rounded-2xl p-12 text-center">
            <Sparkles className="w-12 h-12 text-primary mx-auto mb-4 animate-bounce-subtle" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No events scheduled yet</h3>
            <p className="text-muted-foreground">Check back soon for exciting upcoming events!</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 topography-pattern opacity-20" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="flex items-center gap-4 mb-4 animate-fade-up opacity-0 stagger-1">
          <Calendar className="text-primary" size={24} />
          <span className="text-primary font-semibold">Our Events</span>
        </div>
        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-4 animate-fade-up opacity-0 stagger-2">
          Upcoming <span className="text-gradient">Events</span>
        </h2>
        <p className="text-muted-foreground max-w-2xl mb-12 animate-fade-up opacity-0 stagger-3">
          Join our workshops, competitions, and meetups. Each event is designed to 
          help you grow your skills and connect with like-minded enthusiasts.
        </p>

        {/* Events Grid */}
        <div className="space-y-8">
          {events.map((event, index) => {
            const isRegistered = userRegistrations.has(event.id);
            const registeredCount = registrationCounts[event.id] || 0;
            
            return (
              <div
                key={event.id}
                className={`glass-hover rounded-2xl overflow-hidden card-shadow animate-fade-up opacity-0 ${getStaggerClass(index + 3)} ${
                  index === 0 ? "lg:flex" : ""
                }`}
              >
                {index === 0 ? (
                  <>
                    {/* Featured Event */}
                    <div className="lg:w-1/2 h-64 lg:h-auto relative group overflow-hidden">
                      <img
                        src={event.image_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80"}
                        alt={event.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
                      {event.category && (
                        <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground">
                          {event.category}
                        </span>
                      )}
                      {isRegistered && (
                        <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold bg-secondary text-foreground border border-primary/50">
                          ✓ Registered
                        </span>
                      )}
                    </div>
                    <div className="lg:w-1/2 p-8 flex flex-col justify-center">
                      <h3 className="text-2xl font-bold text-foreground mb-4 group-hover:text-primary transition-colors">
                        {event.title}
                      </h3>
                      <p className="text-muted-foreground mb-6 leading-relaxed line-clamp-3">
                        {event.description}
                      </p>
                      <div className="flex flex-wrap gap-6 mb-6 text-sm text-muted-foreground">
                        <span className="flex items-center gap-2 hover:text-primary transition-colors">
                          <Calendar size={16} className="text-primary" />
                          {formatEventDate(event.date, event.end_date)}
                        </span>
                        {event.time && (
                          <span className="flex items-center gap-2 hover:text-primary transition-colors">
                            <Clock size={16} className="text-primary" />
                            {event.time}
                          </span>
                        )}
                        {event.location && (
                          <span className="flex items-center gap-2 hover:text-primary transition-colors">
                            <MapPin size={16} className="text-primary" />
                            {event.location}
                          </span>
                        )}
                        <span className="flex items-center gap-2 hover:text-primary transition-colors">
                          <Users size={16} className="text-primary" />
                          {registeredCount} registered
                        </span>
                      </div>
                      <Button 
                        variant="hero" 
                        className="w-fit group/btn"
                        onClick={() => handleEventClick(event)}
                      >
                        {isRegistered ? "View Details" : "Register Now"}
                        <ArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="p-6 flex flex-col md:flex-row gap-6">
                    <div className="md:w-48 h-32 md:h-auto rounded-xl overflow-hidden flex-shrink-0 group">
                      <img
                        src={event.image_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&q=80"}
                        alt={event.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-3">
                        {event.category && (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-secondary text-primary">
                            {event.category}
                          </span>
                        )}
                        {isRegistered && (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary border border-primary/30">
                            ✓ Registered
                          </span>
                        )}
                      </div>
                      <h3 className="text-xl font-bold text-foreground mb-2 hover:text-primary transition-colors cursor-pointer">
                        {event.title}
                      </h3>
                      <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                        {event.description}
                      </p>
                      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-2">
                          <Calendar size={14} className="text-primary" />
                          {formatEventDate(event.date, event.end_date)}
                        </span>
                        {event.location && (
                          <span className="flex items-center gap-2">
                            <MapPin size={14} className="text-primary" />
                            {event.location}
                          </span>
                        )}
                        <span className="flex items-center gap-2">
                          <Users size={14} className="text-primary" />
                          {registeredCount} registered
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Button 
                        variant="outline" 
                        className="group/btn hover:border-primary/50"
                        onClick={() => handleEventClick(event)}
                      >
                        {isRegistered ? "View" : "Register"}
                        <ArrowRight className="group-hover/btn:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12 animate-fade-up opacity-0 stagger-5">
          <Button variant="glass" size="lg" className="hover-lift">
            View All Events
          </Button>
        </div>
      </div>

      {/* Registration Dialog */}
      <EventRegistrationDialog
        event={selectedEvent}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        registeredCount={selectedEvent ? registrationCounts[selectedEvent.id] || 0 : 0}
        isRegistered={selectedEvent ? userRegistrations.has(selectedEvent.id) : false}
        onRegistrationChange={handleRegistrationChange}
      />
    </section>
  );
};
