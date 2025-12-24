import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";
import { 
  Brain, 
  Shield, 
  Lightbulb, 
  Calendar, 
  MapPin, 
  Users, 
  Clock,
  GraduationCap,
  Loader2,
  CheckCircle
} from "lucide-react";

interface Workshop {
  id: string;
  title: string;
  description: string | null;
  category: string;
  target_year: string | null;
  instructor: string | null;
  date: string;
  end_date: string | null;
  time: string | null;
  location: string | null;
  max_participants: number | null;
  image_url: string | null;
}

const categoryIcons: Record<string, any> = {
  "AI": Brain,
  "Cybersecurity": Shield,
  "Career Advice": Lightbulb,
};

const categoryColors: Record<string, string> = {
  "AI": "bg-purple-500/20 text-purple-300 border-purple-500/30",
  "Cybersecurity": "bg-red-500/20 text-red-300 border-red-500/30",
  "Career Advice": "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
};

const WorkshopsPage = () => {
  const { user } = useAuth();
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [registrations, setRegistrations] = useState<Set<string>>(new Set());
  const [registrationCounts, setRegistrationCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const fetchWorkshops = async () => {
    try {
      console.log("[Workshops] Fetching published workshops from Supabase...");
      const { data, error } = await supabase
        .from("workshops")
        .select("*")
        .eq("is_published", true)
        .order("date", { ascending: true });

      if (error) {
        console.error("[Workshops] Error fetching workshops:", error);
        toast.error("Failed to load workshops. Please check your connection.");
        setWorkshops([]);
        return;
      }

      console.log("[Workshops] Successfully fetched", data?.length || 0, "workshops");
      data?.forEach((w) => {
        console.log(`[Workshops] Workshop: ${w.title} (${w.category}) - ${w.date}`);
      });
      setWorkshops(data || []);

      // Fetch registration counts
      if (data && data.length > 0) {
        const workshopIds = data.map((w) => w.id);
        console.log("[Workshops] Fetching registration counts for", workshopIds.length, "workshops");
        const { data: regData, error: regError } = await supabase
          .from("workshop_registrations")
          .select("workshop_id")
          .in("workshop_id", workshopIds);

        if (regError) {
          console.error("[Workshops] Error fetching registration counts:", regError);
        } else if (regData) {
          const counts: Record<string, number> = {};
          regData.forEach((reg) => {
            counts[reg.workshop_id] = (counts[reg.workshop_id] || 0) + 1;
          });
          console.log("[Workshops] Registration counts:", counts);
          setRegistrationCounts(counts);
        }
      }
    } catch (err) {
      console.error("[Workshops] Exception while fetching workshops:", err);
      toast.error("An unexpected error occurred while loading workshops.");
      setWorkshops([]);
    }
  };

  const fetchUserRegistrations = async () => {
    if (!user) {
      console.log("[Workshops] No user logged in, skipping user registrations fetch");
      setRegistrations(new Set());
      return;
    }

    try {
      console.log("[Workshops] Fetching user registrations for user:", user.id);
      const { data, error } = await supabase
        .from("workshop_registrations")
        .select("workshop_id")
        .eq("user_id", user.id);

      if (error) {
        console.error("[Workshops] Error fetching user registrations:", error);
      } else {
        const userRegs = data?.map((r) => r.workshop_id) || [];
        console.log("[Workshops] User is registered for", userRegs.length, "workshops");
        setRegistrations(new Set(userRegs));
      }
    } catch (err) {
      console.error("[Workshops] Exception fetching user registrations:", err);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchWorkshops();
      await fetchUserRegistrations();
      setIsLoading(false);
    };
    loadData();
  }, [user]);

  const handleRegister = async (workshopId: string) => {
    if (!user) {
      toast.error("Please sign in to register for workshops");
      return;
    }

    setRegisteringId(workshopId);
    try {
      const { error } = await supabase.from("workshop_registrations").insert({
        workshop_id: workshopId,
        user_id: user.id,
      });

      if (error) {
        if (error.code === "23505") {
          toast.error("Already registered for this workshop");
        } else {
          throw error;
        }
        return;
      }

      toast.success("Successfully registered for workshop!");
      fetchWorkshops();
      fetchUserRegistrations();
    } catch (error) {
      console.error("Registration error:", error);
      toast.error("Failed to register");
    } finally {
      setRegisteringId(null);
    }
  };

  const handleCancelRegistration = async (workshopId: string) => {
    if (!user) return;

    setRegisteringId(workshopId);
    try {
      const { error } = await supabase
        .from("workshop_registrations")
        .delete()
        .eq("workshop_id", workshopId)
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Registration cancelled");
      fetchWorkshops();
      fetchUserRegistrations();
    } catch (error) {
      console.error("Cancel error:", error);
      toast.error("Failed to cancel registration");
    } finally {
      setRegisteringId(null);
    }
  };

  const filteredWorkshops = selectedCategory === "All" 
    ? workshops 
    : workshops.filter(w => w.category === selectedCategory);

  const categories = ["All", "AI", "Cybersecurity", "Career Advice"];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-up opacity-0 stagger-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-primary/30 mb-6">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span className="text-sm text-foreground/80">Numidia Institute of Technology</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Skill <span className="text-gradient">Workshops</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Enhance your skills with our specialized workshops in AI, Cybersecurity, 
              and Career Development. Designed for 1st and 2nd year students.
            </p>
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap justify-center gap-3 mb-12 animate-fade-up opacity-0 stagger-2">
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat)}
                className={selectedCategory === cat ? "glow" : ""}
              >
                {cat !== "All" && categoryIcons[cat] && (
                  <span className="mr-2">
                    {(() => {
                      const Icon = categoryIcons[cat];
                      return <Icon className="w-4 h-4" />;
                    })()}
                  </span>
                )}
                {cat}
              </Button>
            ))}
          </div>

          {/* Workshops Grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : filteredWorkshops.length === 0 ? (
            <div className="text-center py-20 glass rounded-2xl animate-fade-up opacity-0 stagger-3">
              <GraduationCap className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No workshops available</h3>
              <p className="text-muted-foreground">Check back soon for upcoming workshops!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorkshops.map((workshop, index) => {
                const isRegistered = registrations.has(workshop.id);
                const count = registrationCounts[workshop.id] || 0;
                const spotsLeft = workshop.max_participants ? workshop.max_participants - count : null;
                const CategoryIcon = categoryIcons[workshop.category] || Brain;

                return (
                  <Card 
                    key={workshop.id} 
                    className={`glass-hover overflow-hidden animate-fade-up opacity-0 stagger-${Math.min(index + 3, 5)}`}
                  >
                    <div className="h-40 relative overflow-hidden">
                      <img
                        src={workshop.image_url || `https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80`}
                        alt={workshop.title}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent" />
                      <Badge className={`absolute top-3 left-3 ${categoryColors[workshop.category] || "bg-primary/20 text-primary"}`}>
                        <CategoryIcon className="w-3 h-3 mr-1" />
                        {workshop.category}
                      </Badge>
                      {workshop.target_year && (
                        <Badge variant="outline" className="absolute top-3 right-3 bg-background/80">
                          {workshop.target_year}
                        </Badge>
                      )}
                    </div>
                    
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg line-clamp-1">{workshop.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {workshop.description}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{format(new Date(workshop.date), "MMM d, yyyy")}</span>
                      </div>
                      
                      {workshop.time && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{workshop.time}</span>
                        </div>
                      )}
                      
                      {workshop.location && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4 text-primary" />
                          <span>{workshop.location}</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="w-4 h-4 text-primary" />
                        <span>
                          {count} registered
                          {spotsLeft !== null && ` • ${spotsLeft} spots left`}
                        </span>
                      </div>

                      <div className="pt-2">
                        {isRegistered ? (
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              className="flex-1"
                              onClick={() => handleCancelRegistration(workshop.id)}
                              disabled={registeringId === workshop.id}
                            >
                              {registeringId === workshop.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Cancel"
                              )}
                            </Button>
                            <Button variant="secondary" className="flex-1" disabled>
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Registered
                            </Button>
                          </div>
                        ) : (
                          <Button 
                            className="w-full bg-gradient-primary hover:opacity-90"
                            onClick={() => handleRegister(workshop.id)}
                            disabled={registeringId === workshop.id || (spotsLeft !== null && spotsLeft <= 0)}
                          >
                            {registeringId === workshop.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : spotsLeft !== null && spotsLeft <= 0 ? (
                              "Workshop Full"
                            ) : (
                              "Register Now"
                            )}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default WorkshopsPage;
