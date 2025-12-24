import { useState } from "react";
import { Calendar, MapPin, Clock, Users, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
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
  image_url: string | null;
}

interface EventRegistrationDialogProps {
  event: Event | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  registeredCount: number;
  isRegistered: boolean;
  onRegistrationChange: () => void;
}

export const EventRegistrationDialog = ({
  event,
  open,
  onOpenChange,
  registeredCount,
  isRegistered,
  onRegistrationChange,
}: EventRegistrationDialogProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  if (!event) return null;

  const spotsLeft = event.max_participants 
    ? event.max_participants - registeredCount 
    : null;

  const handleRegister = async () => {
    if (!user) {
      toast.error("Please sign in to register for events");
      navigate("/auth");
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.from("event_registrations").insert({
        event_id: event.id,
        user_id: user.id,
        status: "registered",
      });

      if (error) {
        if (error.code === "23505") {
          toast.error("You're already registered for this event");
        } else {
          throw error;
        }
        return;
      }

      setShowSuccess(true);
      onRegistrationChange();
      
      setTimeout(() => {
        setShowSuccess(false);
        onOpenChange(false);
      }, 2000);
    } catch (error: any) {
      console.error("Registration error:", error);
      toast.error("Failed to register. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelRegistration = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("event_registrations")
        .delete()
        .eq("event_id", event.id)
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Registration cancelled");
      onRegistrationChange();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Cancel error:", error);
      toast.error("Failed to cancel registration");
    } finally {
      setIsLoading(false);
    }
  };

  const formatEventDate = () => {
    const startDate = format(new Date(event.date), "MMMM d, yyyy");
    if (event.end_date) {
      const endDate = format(new Date(event.end_date), "MMMM d, yyyy");
      return `${startDate} - ${endDate}`;
    }
    return startDate;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md glass border-border/50 overflow-hidden">
        {showSuccess ? (
          <div className="py-12 flex flex-col items-center justify-center animate-scale-in">
            <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mb-6 animate-pulse-glow">
              <CheckCircle className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-2xl font-bold text-foreground mb-2">You're In!</h3>
            <p className="text-muted-foreground text-center">
              Successfully registered for {event.title}
            </p>
          </div>
        ) : (
          <>
            {event.image_url && (
              <div className="relative h-40 -mx-6 -mt-6 mb-4 overflow-hidden">
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                {event.category && (
                  <span className="absolute bottom-4 left-4 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground animate-fade-up">
                    {event.category}
                  </span>
                )}
              </div>
            )}
            <DialogHeader>
              <DialogTitle className="text-xl">{event.title}</DialogTitle>
              <DialogDescription className="text-muted-foreground">
                {event.description}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3 py-4">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Calendar className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{formatEventDate()}</span>
              </div>
              
              {event.time && (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{event.time}</span>
                </div>
              )}
              
              {event.location && (
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                  <span>{event.location}</span>
                </div>
              )}
              
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Users className="w-4 h-4 text-primary flex-shrink-0" />
                <span>
                  {registeredCount} registered
                  {spotsLeft !== null && ` • ${spotsLeft} spots left`}
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              {isRegistered ? (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={handleCancelRegistration}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Cancel Registration"
                    )}
                  </Button>
                  <Button variant="secondary" className="flex-1" disabled>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Registered
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => onOpenChange(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    className="flex-1 bg-gradient-primary hover:opacity-90 text-primary-foreground"
                    onClick={handleRegister}
                    disabled={isLoading || (spotsLeft !== null && spotsLeft <= 0)}
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : spotsLeft !== null && spotsLeft <= 0 ? (
                      "Event Full"
                    ) : (
                      "Register Now"
                    )}
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
