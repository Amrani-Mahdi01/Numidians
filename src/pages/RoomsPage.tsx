import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";
import { 
  BookOpen, 
  Gamepad2, 
  Users, 
  Monitor,
  Wifi,
  Zap,
  Calendar,
  Clock,
  Loader2,
  CheckCircle
} from "lucide-react";

interface StudyRoom {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  target_year: string | null;
  amenities: string[] | null;
  image_url: string | null;
  is_available: boolean;
}

interface GamingRoom {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  games_available: string[] | null;
  equipment: string[] | null;
  image_url: string | null;
  is_available: boolean;
}

interface Booking {
  id: string;
  room_id: string;
  room_type: string;
  date: string;
  start_time: string;
  end_time: string;
  purpose: string | null;
}

const timeSlots = [
  "08:00", "09:00", "10:00", "11:00", "12:00", 
  "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
];

const RoomsPage = () => {
  const { user } = useAuth();
  const [studyRooms, setStudyRooms] = useState<StudyRoom[]>([]);
  const [gamingRooms, setGamingRooms] = useState<GamingRoom[]>([]);
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Booking dialog state
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<{id: string; name: string; type: 'study' | 'gaming'} | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [isBooking, setIsBooking] = useState(false);

  const fetchRooms = async () => {
    const [studyRes, gamingRes] = await Promise.all([
      supabase.from("study_rooms").select("*").eq("is_available", true),
      supabase.from("gaming_rooms").select("*").eq("is_available", true),
    ]);

    if (studyRes.data) setStudyRooms(studyRes.data);
    if (gamingRes.data) setGamingRooms(gamingRes.data);
  };

  const fetchUserBookings = async () => {
    if (!user) {
      setUserBookings([]);
      return;
    }

    const { data } = await supabase
      .from("room_bookings")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "confirmed")
      .gte("date", format(new Date(), "yyyy-MM-dd"))
      .order("date", { ascending: true });

    setUserBookings(data || []);
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchRooms();
      await fetchUserBookings();
      setIsLoading(false);
    };
    loadData();
  }, [user]);

  const openBookingDialog = (room: {id: string; name: string}, type: 'study' | 'gaming') => {
    if (!user) {
      toast.error("Please sign in to book a room");
      return;
    }
    setSelectedRoom({ ...room, type });
    setBookingDate(format(new Date(), "yyyy-MM-dd"));
    setStartTime("");
    setEndTime("");
    setPurpose("");
    setBookingDialogOpen(true);
  };

  const handleBookRoom = async () => {
    if (!user || !selectedRoom || !bookingDate || !startTime || !endTime) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (startTime >= endTime) {
      toast.error("End time must be after start time");
      return;
    }

    setIsBooking(true);
    try {
      const { error } = await supabase.from("room_bookings").insert({
        room_id: selectedRoom.id,
        room_type: selectedRoom.type,
        user_id: user.id,
        date: bookingDate,
        start_time: startTime,
        end_time: endTime,
        purpose: purpose || null,
      });

      if (error) {
        if (error.code === "23505") {
          toast.error("This time slot is already booked");
        } else {
          throw error;
        }
        return;
      }

      toast.success("Room booked successfully!");
      setBookingDialogOpen(false);
      fetchUserBookings();
    } catch (error) {
      console.error("Booking error:", error);
      toast.error("Failed to book room");
    } finally {
      setIsBooking(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from("room_bookings")
        .delete()
        .eq("id", bookingId);

      if (error) throw error;

      toast.success("Booking cancelled");
      fetchUserBookings();
    } catch (error) {
      console.error("Cancel error:", error);
      toast.error("Failed to cancel booking");
    }
  };

  const amenityIcons: Record<string, any> = {
    "whiteboard": BookOpen,
    "projector": Monitor,
    "wifi": Wifi,
    "power_outlets": Zap,
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-up opacity-0 stagger-1">
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Campus <span className="text-gradient">Rooms</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Book study rooms for focused learning or gaming rooms for some fun. 
              Perfect spaces for 1st and 2nd year students at Numidia Institute.
            </p>
          </div>

          {/* User's Bookings */}
          {userBookings.length > 0 && (
            <div className="mb-12 animate-fade-up opacity-0 stagger-2">
              <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-primary" />
                Your Upcoming Bookings
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {userBookings.map((booking) => (
                  <Card key={booking.id} className="glass border-primary/20">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-foreground">
                            {booking.room_type === "gaming" ? "🎮" : "📚"} Room Booking
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(booking.date), "MMM d, yyyy")}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {booking.start_time} - {booking.end_time}
                          </p>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleCancelBooking(booking.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          Cancel
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Tabs for Study/Gaming */}
          <Tabs defaultValue="study" className="animate-fade-up opacity-0 stagger-3">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
              <TabsTrigger value="study" className="flex items-center gap-2">
                <BookOpen className="w-4 h-4" />
                Study Rooms
              </TabsTrigger>
              <TabsTrigger value="gaming" className="flex items-center gap-2">
                <Gamepad2 className="w-4 h-4" />
                Gaming Rooms
              </TabsTrigger>
            </TabsList>

            {/* Study Rooms */}
            <TabsContent value="study">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : studyRooms.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl">
                  <BookOpen className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">No study rooms available</h3>
                  <p className="text-muted-foreground">Check back later for available rooms.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {studyRooms.map((room) => (
                    <Card key={room.id} className="glass-hover overflow-hidden">
                      <div className="h-40 relative overflow-hidden">
                        <img
                          src={room.image_url || "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80"}
                          alt={room.name}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                        {room.target_year && (
                          <Badge className="absolute top-3 right-3 bg-background/80">
                            {room.target_year}
                          </Badge>
                        )}
                      </div>
                      
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">{room.name}</CardTitle>
                        <CardDescription>{room.description}</CardDescription>
                      </CardHeader>
                      
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="w-4 h-4 text-primary" />
                          <span>Capacity: {room.capacity} people</span>
                        </div>
                        
                        {room.amenities && room.amenities.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {room.amenities.map((amenity) => {
                              const Icon = amenityIcons[amenity] || Zap;
                              return (
                                <Badge key={amenity} variant="outline" className="text-xs">
                                  <Icon className="w-3 h-3 mr-1" />
                                  {amenity.replace("_", " ")}
                                </Badge>
                              );
                            })}
                          </div>
                        )}

                        <Button 
                          className="w-full bg-gradient-primary hover:opacity-90"
                          onClick={() => openBookingDialog(room, 'study')}
                        >
                          Book Now
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* Gaming Rooms */}
            <TabsContent value="gaming">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : gamingRooms.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl">
                  <Gamepad2 className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">No gaming rooms available</h3>
                  <p className="text-muted-foreground">Check back later for gaming zones.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {gamingRooms.map((room) => (
                    <Card key={room.id} className="glass-hover overflow-hidden">
                      <div className="h-40 relative overflow-hidden">
                        <img
                          src={room.image_url || "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80"}
                          alt={room.name}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
                        <Badge className="absolute top-3 left-3 bg-purple-500/20 text-purple-300 border-purple-500/30">
                          <Gamepad2 className="w-3 h-3 mr-1" />
                          Gaming Zone
                        </Badge>
                      </div>
                      
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">{room.name}</CardTitle>
                        <CardDescription>{room.description}</CardDescription>
                      </CardHeader>
                      
                      <CardContent className="space-y-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="w-4 h-4 text-primary" />
                          <span>Capacity: {room.capacity} players</span>
                        </div>
                        
                        {room.games_available && room.games_available.length > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Games:</p>
                            <div className="flex flex-wrap gap-1">
                              {room.games_available.map((game) => (
                                <Badge key={game} variant="secondary" className="text-xs">
                                  {game}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {room.equipment && room.equipment.length > 0 && (
                          <div>
                            <p className="text-xs text-muted-foreground mb-2">Equipment:</p>
                            <div className="flex flex-wrap gap-1">
                              {room.equipment.map((item) => (
                                <Badge key={item} variant="outline" className="text-xs">
                                  {item}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}

                        <Button 
                          className="w-full bg-gradient-accent hover:opacity-90"
                          onClick={() => openBookingDialog(room, 'gaming')}
                        >
                          Book Session
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Booking Dialog */}
      <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
        <DialogContent className="glass border-border/50">
          <DialogHeader>
            <DialogTitle>Book {selectedRoom?.name}</DialogTitle>
            <DialogDescription>
              Select your preferred date and time slot.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={bookingDate}
                onChange={(e) => setBookingDate(e.target.value)}
                min={format(new Date(), "yyyy-MM-dd")}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime">Start Time</Label>
                <select
                  id="startTime"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Select time</option>
                  {timeSlots.map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="endTime">End Time</Label>
                <select
                  id="endTime"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                >
                  <option value="">Select time</option>
                  {timeSlots.map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="purpose">Purpose (optional)</Label>
              <Input
                id="purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g., Group study session, Project meeting"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setBookingDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleBookRoom}
              disabled={isBooking}
              className="bg-gradient-primary"
            >
              {isBooking ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Booking"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default RoomsPage;
