import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { Plus, Pencil, Trash2, Shield, Swords } from "lucide-react";

interface Team {
  id: string;
  name: string;
  captain_id: string | null;
  logo_url: string | null;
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

export const FootballAdmin = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [teamDialogOpen, setTeamDialogOpen] = useState(false);
  const [matchDialogOpen, setMatchDialogOpen] = useState(false);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);

  const [teamForm, setTeamForm] = useState({ name: "", logo_url: "" });
  const [matchForm, setMatchForm] = useState({
    home_team_id: "",
    away_team_id: "",
    match_date: "",
    match_time: "",
    location: "",
    home_score: "",
    away_score: "",
    status: "scheduled",
  });

  const fetchData = async () => {
    const [teamsRes, matchesRes] = await Promise.all([
      supabase.from("football_teams").select("*").order("name"),
      supabase.from("football_matches").select("*").order("match_date", { ascending: true }),
    ]);
    if (teamsRes.data) setTeams(teamsRes.data);
    if (matchesRes.data) setMatches(matchesRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Team handlers
  const resetTeamForm = () => { setTeamForm({ name: "", logo_url: "" }); setEditingTeam(null); };
  const openCreateTeam = () => { resetTeamForm(); setTeamDialogOpen(true); };
  const openEditTeam = (team: Team) => {
    setEditingTeam(team);
    setTeamForm({ name: team.name, logo_url: team.logo_url || "" });
    setTeamDialogOpen(true);
  };

  const handleSaveTeam = async () => {
    if (!teamForm.name.trim()) { toast.error("Please enter team name"); return; }
    const teamData = { name: teamForm.name.trim(), logo_url: teamForm.logo_url.trim() || null };

    if (editingTeam) {
      const { error } = await supabase.from("football_teams").update(teamData).eq("id", editingTeam.id);
      if (error) { toast.error("Failed to update team"); return; }
      toast.success("Team updated");
    } else {
      const { error } = await supabase.from("football_teams").insert(teamData);
      if (error) { toast.error("Failed to create team"); return; }
      toast.success("Team created");
    }
    setTeamDialogOpen(false);
    resetTeamForm();
    fetchData();
  };

  const handleDeleteTeam = async (id: string) => {
    const { error } = await supabase.from("football_teams").delete().eq("id", id);
    if (error) { toast.error("Failed to delete team"); return; }
    toast.success("Team deleted");
    fetchData();
  };

  // Match handlers
  const resetMatchForm = () => {
    setMatchForm({ home_team_id: "", away_team_id: "", match_date: "", match_time: "", location: "", home_score: "", away_score: "", status: "scheduled" });
    setEditingMatch(null);
  };
  const openCreateMatch = () => { resetMatchForm(); setMatchDialogOpen(true); };
  const openEditMatch = (match: Match) => {
    setEditingMatch(match);
    const dateTime = new Date(match.match_date);
    setMatchForm({
      home_team_id: match.home_team_id,
      away_team_id: match.away_team_id,
      match_date: format(dateTime, "yyyy-MM-dd"),
      match_time: format(dateTime, "HH:mm"),
      location: match.location,
      home_score: match.home_score?.toString() || "",
      away_score: match.away_score?.toString() || "",
      status: match.status,
    });
    setMatchDialogOpen(true);
  };

  const handleSaveMatch = async () => {
    if (!matchForm.home_team_id || !matchForm.away_team_id || !matchForm.match_date || !matchForm.location) {
      toast.error("Please fill in required fields");
      return;
    }
    if (matchForm.home_team_id === matchForm.away_team_id) {
      toast.error("Home and away teams must be different");
      return;
    }

    const matchDateTime = new Date(`${matchForm.match_date}T${matchForm.match_time || "12:00"}`);
    const matchData = {
      home_team_id: matchForm.home_team_id,
      away_team_id: matchForm.away_team_id,
      match_date: matchDateTime.toISOString(),
      location: matchForm.location.trim(),
      home_score: matchForm.home_score ? parseInt(matchForm.home_score) : null,
      away_score: matchForm.away_score ? parseInt(matchForm.away_score) : null,
      status: matchForm.status,
    };

    if (editingMatch) {
      const { error } = await supabase.from("football_matches").update(matchData).eq("id", editingMatch.id);
      if (error) { toast.error("Failed to update match"); return; }
      toast.success("Match updated");
    } else {
      const { error } = await supabase.from("football_matches").insert(matchData);
      if (error) { toast.error("Failed to create match"); return; }
      toast.success("Match created");
    }
    setMatchDialogOpen(false);
    resetMatchForm();
    fetchData();
  };

  const handleDeleteMatch = async (id: string) => {
    const { error } = await supabase.from("football_matches").delete().eq("id", id);
    if (error) { toast.error("Failed to delete match"); return; }
    toast.success("Match deleted");
    fetchData();
  };

  const getTeamName = (id: string) => teams.find(t => t.id === id)?.name || "Unknown";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Football Management</CardTitle>
        <CardDescription>Manage teams and matches</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="teams">
          <TabsList className="mb-4">
            <TabsTrigger value="teams" className="flex items-center gap-2"><Shield className="h-4 w-4" />Teams</TabsTrigger>
            <TabsTrigger value="matches" className="flex items-center gap-2"><Swords className="h-4 w-4" />Matches</TabsTrigger>
          </TabsList>

          <TabsContent value="teams">
            <div className="flex justify-end mb-4">
              <Dialog open={teamDialogOpen} onOpenChange={(open) => { setTeamDialogOpen(open); if (!open) resetTeamForm(); }}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateTeam}><Plus className="h-4 w-4 mr-2" />Add Team</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingTeam ? "Edit Team" : "Create Team"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Team Name *</Label>
                      <Input value={teamForm.name} onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })} placeholder="Team name" />
                    </div>
                    <div className="space-y-2">
                      <Label>Logo URL</Label>
                      <Input value={teamForm.logo_url} onChange={(e) => setTeamForm({ ...teamForm, logo_url: e.target.value })} placeholder="https://..." />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setTeamDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSaveTeam}>{editingTeam ? "Update" : "Create"}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Team Name</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {teams.map((team) => (
                  <TableRow key={team.id}>
                    <TableCell className="font-medium flex items-center gap-2">
                      {team.logo_url ? (
                        <img src={team.logo_url} alt="" className="w-8 h-8 rounded-full object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center"><Shield className="w-4 h-4 text-primary" /></div>
                      )}
                      {team.name}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditTeam(team)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteTeam(team.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {teams.length === 0 && <p className="text-center text-muted-foreground py-8">No teams yet</p>}
          </TabsContent>

          <TabsContent value="matches">
            <div className="flex justify-end mb-4">
              <Dialog open={matchDialogOpen} onOpenChange={(open) => { setMatchDialogOpen(open); if (!open) resetMatchForm(); }}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateMatch} disabled={teams.length < 2}><Plus className="h-4 w-4 mr-2" />Schedule Match</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingMatch ? "Edit Match" : "Schedule Match"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Home Team *</Label>
                        <select value={matchForm.home_team_id} onChange={(e) => setMatchForm({ ...matchForm, home_team_id: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                          <option value="">Select team</option>
                          {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>Away Team *</Label>
                        <select value={matchForm.away_team_id} onChange={(e) => setMatchForm({ ...matchForm, away_team_id: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                          <option value="">Select team</option>
                          {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Date *</Label>
                        <Input type="date" value={matchForm.match_date} onChange={(e) => setMatchForm({ ...matchForm, match_date: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Time</Label>
                        <Input type="time" value={matchForm.match_time} onChange={(e) => setMatchForm({ ...matchForm, match_time: e.target.value })} />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Location *</Label>
                      <Input value={matchForm.location} onChange={(e) => setMatchForm({ ...matchForm, location: e.target.value })} placeholder="Stadium or field" />
                    </div>
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <select value={matchForm.status} onChange={(e) => setMatchForm({ ...matchForm, status: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                        <option value="scheduled">Scheduled</option>
                        <option value="in_progress">In Progress</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    {matchForm.status === "completed" && (
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Home Score</Label>
                          <Input type="number" min="0" value={matchForm.home_score} onChange={(e) => setMatchForm({ ...matchForm, home_score: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Away Score</Label>
                          <Input type="number" min="0" value={matchForm.away_score} onChange={(e) => setMatchForm({ ...matchForm, away_score: e.target.value })} />
                        </div>
                      </div>
                    )}
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setMatchDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSaveMatch}>{editingMatch ? "Update" : "Schedule"}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            {teams.length < 2 && <p className="text-center text-muted-foreground py-4 mb-4">Create at least 2 teams to schedule matches</p>}
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Home</TableHead>
                  <TableHead>Away</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matches.map((match) => (
                  <TableRow key={match.id}>
                    <TableCell>{getTeamName(match.home_team_id)}</TableCell>
                    <TableCell>{getTeamName(match.away_team_id)}</TableCell>
                    <TableCell>{format(new Date(match.match_date), "MMM d, yyyy HH:mm")}</TableCell>
                    <TableCell>{match.location}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        match.status === "completed" ? "bg-green-500/20 text-green-400" :
                        match.status === "in_progress" ? "bg-yellow-500/20 text-yellow-400" :
                        match.status === "cancelled" ? "bg-red-500/20 text-red-400" :
                        "bg-cyan-500/20 text-cyan-400"
                      }`}>
                        {match.status.replace("_", " ")}
                      </span>
                    </TableCell>
                    <TableCell>
                      {match.status === "completed" ? `${match.home_score} - ${match.away_score}` : "-"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditMatch(match)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteMatch(match.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {matches.length === 0 && <p className="text-center text-muted-foreground py-8">No matches scheduled</p>}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
