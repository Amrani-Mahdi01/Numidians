import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  Trophy,
  Users,
  Calendar,
  MapPin,
  Clock,
  Loader2,
  Shield,
  Swords,
  UserPlus,
  LogOut
} from "lucide-react";

interface Team {
  id: string;
  name: string;
  captain_id: string | null;
  logo_url: string | null;
  memberCount?: number;
}

interface Match {
  id: string;
  home_team_id: string;
  away_team_id: string;
  match_date: string;
  location: string;
  home_score: number | null;
  away_score: number | null;
  status: string;
}

interface TeamMembership {
  team_id: string;
  user_id: string;
}

const FootballPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teamMemberCounts, setTeamMemberCounts] = useState<Record<string, number>>({});
  const [userMembership, setUserMembership] = useState<TeamMembership | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [joiningTeam, setJoiningTeam] = useState<string | null>(null);

  const fetchData = async () => {
    const [teamsRes, matchesRes, membersRes] = await Promise.all([
      supabase.from("football_teams").select("*").order("name"),
      supabase.from("football_matches").select("*").order("match_date", { ascending: true }),
      supabase.from("football_team_members").select("team_id, user_id"),
    ]);

    if (teamsRes.data) setTeams(teamsRes.data);
    if (matchesRes.data) setMatches(matchesRes.data);
    
    if (membersRes.data) {
      const counts: Record<string, number> = {};
      membersRes.data.forEach((m) => {
        counts[m.team_id] = (counts[m.team_id] || 0) + 1;
      });
      setTeamMemberCounts(counts);
      
      // Check if current user is a member of any team
      if (user) {
        const membership = membersRes.data.find(m => m.user_id === user.id);
        setUserMembership(membership || null);
      }
    }
  };

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      await fetchData();
      setIsLoading(false);
    };
    loadData();
  }, [user]);

  const handleJoinTeam = async (teamId: string) => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please login to join a team.",
        variant: "destructive",
      });
      return;
    }

    if (userMembership) {
      toast({
        title: "Already in a Team",
        description: "You must leave your current team before joining another.",
        variant: "destructive",
      });
      return;
    }

    setJoiningTeam(teamId);
    try {
      const { error } = await supabase.from("football_team_members").insert({
        team_id: teamId,
        user_id: user.id,
      });

      if (error) throw error;

      toast({
        title: "Team Joined!",
        description: "You have successfully joined the team.",
      });
      await fetchData();
    } catch (error: any) {
      toast({
        title: "Failed to Join",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setJoiningTeam(null);
    }
  };

  const handleLeaveTeam = async () => {
    if (!user || !userMembership) return;

    setJoiningTeam(userMembership.team_id);
    try {
      const { error } = await supabase
        .from("football_team_members")
        .delete()
        .eq("user_id", user.id)
        .eq("team_id", userMembership.team_id);

      if (error) throw error;

      toast({
        title: "Left Team",
        description: "You have left the team.",
      });
      setUserMembership(null);
      await fetchData();
    } catch (error: any) {
      toast({
        title: "Failed to Leave",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setJoiningTeam(null);
    }
  };

  const getTeamName = (teamId: string) => {
    return teams.find(t => t.id === teamId)?.name || "Unknown Team";
  };

  const getTeamLogo = (teamId: string) => {
    return teams.find(t => t.id === teamId)?.logo_url;
  };

  const upcomingMatches = matches.filter(m => m.status === "scheduled");
  const completedMatches = matches.filter(m => m.status === "completed");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled": return "bg-cyan-500/20 text-cyan-300 border-cyan-500/30";
      case "in_progress": return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
      case "completed": return "bg-green-500/20 text-green-300 border-green-500/30";
      case "cancelled": return "bg-red-500/20 text-red-300 border-red-500/30";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="text-center mb-12 animate-fade-up opacity-0 stagger-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/50 border border-primary/30 mb-6">
              <Trophy className="w-4 h-4 text-primary" />
              <span className="text-sm text-foreground/80">Numidians Football League</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Football <span className="text-gradient">Arena</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Join the competition! View teams, upcoming matches, and results from 
              the Numidia Institute football league.
            </p>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="matches" className="animate-fade-up opacity-0 stagger-2">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
              <TabsTrigger value="matches" className="flex items-center gap-2">
                <Swords className="w-4 h-4" />
                Matches
              </TabsTrigger>
              <TabsTrigger value="teams" className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Teams
              </TabsTrigger>
            </TabsList>

            {/* Matches Tab */}
            <TabsContent value="matches">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : matches.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl">
                  <Swords className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">No matches scheduled</h3>
                  <p className="text-muted-foreground">Check back later for upcoming matches.</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {/* Upcoming Matches */}
                  {upcomingMatches.length > 0 && (
                    <div>
                      <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        Upcoming Matches
                      </h2>
                      <div className="grid gap-4">
                        {upcomingMatches.map((match) => (
                          <Card key={match.id} className="glass-hover overflow-hidden">
                            <CardContent className="p-6">
                              <div className="flex items-center justify-between">
                                {/* Home Team */}
                                <div className="flex-1 text-center">
                                  <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                                    {getTeamLogo(match.home_team_id) ? (
                                      <img 
                                        src={getTeamLogo(match.home_team_id)!} 
                                        alt="" 
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <Shield className="w-8 h-8 text-primary" />
                                    )}
                                  </div>
                                  <p className="font-semibold text-foreground">{getTeamName(match.home_team_id)}</p>
                                  <p className="text-xs text-muted-foreground">Home</p>
                                </div>

                                {/* VS */}
                                <div className="px-6 text-center">
                                  <p className="text-3xl font-bold text-gradient mb-2">VS</p>
                                  <Badge className={getStatusColor(match.status)}>
                                    {match.status.replace("_", " ")}
                                  </Badge>
                                </div>

                                {/* Away Team */}
                                <div className="flex-1 text-center">
                                  <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-secondary flex items-center justify-center overflow-hidden">
                                    {getTeamLogo(match.away_team_id) ? (
                                      <img 
                                        src={getTeamLogo(match.away_team_id)!} 
                                        alt="" 
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <Shield className="w-8 h-8 text-accent" />
                                    )}
                                  </div>
                                  <p className="font-semibold text-foreground">{getTeamName(match.away_team_id)}</p>
                                  <p className="text-xs text-muted-foreground">Away</p>
                                </div>
                              </div>

                              <div className="mt-6 pt-4 border-t border-border/50 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
                                <span className="flex items-center gap-2">
                                  <Calendar className="w-4 h-4 text-primary" />
                                  {format(new Date(match.match_date), "MMMM d, yyyy")}
                                </span>
                                <span className="flex items-center gap-2">
                                  <Clock className="w-4 h-4 text-primary" />
                                  {format(new Date(match.match_date), "h:mm a")}
                                </span>
                                <span className="flex items-center gap-2">
                                  <MapPin className="w-4 h-4 text-primary" />
                                  {match.location}
                                </span>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Completed Matches */}
                  {completedMatches.length > 0 && (
                    <div>
                      <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-primary" />
                        Results
                      </h2>
                      <div className="grid md:grid-cols-2 gap-4">
                        {completedMatches.map((match) => (
                          <Card key={match.id} className="glass">
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex-1">
                                  <p className="font-medium text-foreground">{getTeamName(match.home_team_id)}</p>
                                </div>
                                <div className="px-4 text-center">
                                  <p className="text-2xl font-bold">
                                    <span className={match.home_score! > match.away_score! ? "text-green-400" : "text-foreground"}>
                                      {match.home_score}
                                    </span>
                                    <span className="text-muted-foreground mx-2">-</span>
                                    <span className={match.away_score! > match.home_score! ? "text-green-400" : "text-foreground"}>
                                      {match.away_score}
                                    </span>
                                  </p>
                                </div>
                                <div className="flex-1 text-right">
                                  <p className="font-medium text-foreground">{getTeamName(match.away_team_id)}</p>
                                </div>
                              </div>
                              <div className="mt-2 text-center text-xs text-muted-foreground">
                                {format(new Date(match.match_date), "MMM d")} • {match.location}
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            {/* Teams Tab */}
            <TabsContent value="teams">
              {isLoading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : teams.length === 0 ? (
                <div className="text-center py-20 glass rounded-2xl">
                  <Shield className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
                  <h3 className="text-xl font-semibold text-foreground mb-2">No teams registered</h3>
                  <p className="text-muted-foreground">Teams will appear here once created by admins.</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {teams.map((team, index) => (
                    <Card 
                      key={team.id} 
                      className={`glass-hover overflow-hidden animate-fade-up opacity-0 stagger-${Math.min(index + 1, 5)}`}
                    >
                      <div className="h-32 relative bg-gradient-adventure flex items-center justify-center">
                        {team.logo_url ? (
                          <img 
                            src={team.logo_url} 
                            alt={team.name}
                            className="w-20 h-20 rounded-full object-cover border-4 border-background"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-full bg-background flex items-center justify-center">
                            <Shield className="w-10 h-10 text-primary" />
                          </div>
                        )}
                      </div>
                      
                      <CardHeader className="text-center pb-2">
                        <CardTitle className="text-xl">{team.name}</CardTitle>
                        <CardDescription>Numidia Institute</CardDescription>
                      </CardHeader>
                      
                      <CardContent className="text-center space-y-4">
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                          <Users className="w-4 h-4 text-primary" />
                          <span>{teamMemberCounts[team.id] || 0} players</span>
                        </div>
                        
                        {user && (
                          userMembership?.team_id === team.id ? (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={handleLeaveTeam}
                              disabled={joiningTeam === team.id}
                              className="w-full"
                            >
                              {joiningTeam === team.id ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              ) : (
                                <LogOut className="w-4 h-4 mr-2" />
                              )}
                              Leave Team
                            </Button>
                          ) : !userMembership && (
                            <Button 
                              size="sm"
                              onClick={() => handleJoinTeam(team.id)}
                              disabled={joiningTeam === team.id}
                              className="w-full"
                            >
                              {joiningTeam === team.id ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              ) : (
                                <UserPlus className="w-4 h-4 mr-2" />
                              )}
                              Join Team
                            </Button>
                          )
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default FootballPage;
