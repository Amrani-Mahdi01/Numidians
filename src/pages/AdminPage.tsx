import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";
import { Shield, Users, UserCheck, Trophy, Plus, Minus, Crown, ArrowLeft, Calendar, Pencil, Trash2, UserPlus, X, GraduationCap, DoorOpen, Swords, BarChart3, ClipboardList } from "lucide-react";
import { WorkshopsAdmin } from "@/components/admin/WorkshopsAdmin";
import { RoomsAdmin } from "@/components/admin/RoomsAdmin";
import { FootballAdmin } from "@/components/admin/FootballAdmin";

interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  is_approved: boolean;
  university: string | null;
  field_of_study: string | null;
  skills: string | null;
  bio: string | null;
}

interface Group {
  id: string;
  name: string;
  description: string | null;
  leader_id: string | null;
  points: number;
}

interface GroupMember {
  id: string;
  user_id: string;
  group_id: string;
  role: string;
  profiles?: Profile;
}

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

const AdminPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([]);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDescription, setNewGroupDescription] = useState("");
  const [pointsToAdd, setPointsToAdd] = useState<Record<string, number>>({});
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [addMemberDialogOpen, setAddMemberDialogOpen] = useState(false);
  const [selectedGroupForMember, setSelectedGroupForMember] = useState<string | null>(null);
  
  // Stats state
  const [stats, setStats] = useState({
    totalUsers: 0,
    approvedUsers: 0,
    totalEvents: 0,
    totalRegistrations: 0,
    totalWorkshops: 0,
    workshopRegistrations: 0,
  });

  // Events state
  const [events, setEvents] = useState<Event[]>([]);
  const [eventDialogOpen, setEventDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    date: "",
    end_date: "",
    time: "",
    location: "",
    category: "",
    max_participants: "",
    is_published: true,
    image_url: "",
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
      return;
    }

    if (user) {
      checkAdminRole();
    }
  }, [user, loading, navigate]);

  const checkAdminRole = async () => {
    try {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user?.id)
        .eq("role", "admin")
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        toast.error("Access denied. Admin privileges required.");
        navigate("/dashboard");
        return;
      }
      
      setIsAdmin(true);
      fetchAllData();
    } catch (error: any) {
      console.error("Error checking admin role:", error);
      toast.error("Access denied");
      navigate("/dashboard");
    } finally {
      setCheckingAdmin(false);
    }
  };

  const fetchAllData = async () => {
    await Promise.all([fetchProfiles(), fetchGroups(), fetchGroupMembers(), fetchEvents(), fetchStats()]);
  };

  const fetchStats = async () => {
    const [
      { count: usersCount },
      { count: approvedCount },
      { count: eventsCount },
      { count: eventRegsCount },
      { count: workshopsCount },
      { count: workshopRegsCount },
    ] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("profiles").select("*", { count: "exact", head: true }).eq("is_approved", true),
      supabase.from("events").select("*", { count: "exact", head: true }),
      supabase.from("event_registrations").select("*", { count: "exact", head: true }),
      supabase.from("workshops").select("*", { count: "exact", head: true }),
      supabase.from("workshop_registrations").select("*", { count: "exact", head: true }),
    ]);

    setStats({
      totalUsers: usersCount || 0,
      approvedUsers: approvedCount || 0,
      totalEvents: eventsCount || 0,
      totalRegistrations: eventRegsCount || 0,
      totalWorkshops: workshopsCount || 0,
      workshopRegistrations: workshopRegsCount || 0,
    });
  };

  const fetchProfiles = async () => {
    const { data, error } = await supabase.from("profiles").select("*");
    if (error) {
      console.error("Error fetching profiles:", error);
      return;
    }
    setProfiles(data || []);
  };

  const fetchGroups = async () => {
    const { data, error } = await supabase.from("groups").select("*").order("points", { ascending: false });
    if (error) {
      console.error("Error fetching groups:", error);
      return;
    }
    setGroups(data || []);
  };

  const fetchGroupMembers = async () => {
    const { data, error } = await supabase.from("group_members").select("*");
    if (error) {
      console.error("Error fetching group members:", error);
      return;
    }
    setGroupMembers(data || []);
  };

  const fetchEvents = async () => {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("date", { ascending: true });
    if (error) {
      console.error("Error fetching events:", error);
      return;
    }
    setEvents(data || []);
  };

  const resetEventForm = () => {
    setEventForm({
      title: "",
      description: "",
      date: "",
      end_date: "",
      time: "",
      location: "",
      category: "",
      max_participants: "",
      is_published: true,
      image_url: "",
    });
    setEditingEvent(null);
  };

  const openCreateEventDialog = () => {
    resetEventForm();
    setEventDialogOpen(true);
  };

  const openEditEventDialog = (event: Event) => {
    setEditingEvent(event);
    setEventForm({
      title: event.title,
      description: event.description || "",
      date: event.date.split("T")[0],
      end_date: event.end_date ? event.end_date.split("T")[0] : "",
      time: event.time || "",
      location: event.location || "",
      category: event.category || "",
      max_participants: event.max_participants?.toString() || "",
      is_published: event.is_published ?? true,
      image_url: event.image_url || "",
    });
    setEventDialogOpen(true);
  };

  const handleSaveEvent = async () => {
    if (!eventForm.title.trim() || !eventForm.date) {
      toast.error("Please fill in required fields (title and date)");
      return;
    }

    const eventData = {
      title: eventForm.title.trim(),
      description: eventForm.description.trim() || null,
      date: eventForm.date,
      end_date: eventForm.end_date || null,
      time: eventForm.time || null,
      location: eventForm.location.trim() || null,
      category: eventForm.category.trim() || null,
      max_participants: eventForm.max_participants ? parseInt(eventForm.max_participants) : null,
      is_published: eventForm.is_published,
      image_url: eventForm.image_url.trim() || null,
    };

    if (editingEvent) {
      const { error } = await supabase
        .from("events")
        .update(eventData)
        .eq("id", editingEvent.id);

      if (error) {
        toast.error("Failed to update event");
        return;
      }
      toast.success("Event updated successfully");
    } else {
      const { error } = await supabase.from("events").insert(eventData);

      if (error) {
        toast.error("Failed to create event");
        return;
      }
      toast.success("Event created successfully");
    }

    setEventDialogOpen(false);
    resetEventForm();
    fetchEvents();
  };

  const handleDeleteEvent = async (eventId: string) => {
    const { error } = await supabase.from("events").delete().eq("id", eventId);

    if (error) {
      toast.error("Failed to delete event");
      return;
    }

    toast.success("Event deleted successfully");
    fetchEvents();
  };

  const handleTogglePublish = async (event: Event) => {
    const { error } = await supabase
      .from("events")
      .update({ is_published: !event.is_published })
      .eq("id", event.id);

    if (error) {
      toast.error("Failed to update event");
      return;
    }

    toast.success(event.is_published ? "Event unpublished" : "Event published");
    fetchEvents();
  };

  const handleApproveUser = async (userId: string, currentStatus: boolean) => {
    const { error } = await supabase
      .from("profiles")
      .update({ is_approved: !currentStatus })
      .eq("user_id", userId);

    if (error) {
      toast.error("Failed to update approval status");
      return;
    }

    toast.success(currentStatus ? "User approval revoked" : "User approved successfully");
    fetchProfiles();
  };

  const handleCreateGroup = async () => {
    if (!newGroupName.trim()) {
      toast.error("Please enter a group name");
      return;
    }

    const { error } = await supabase.from("groups").insert({
      name: newGroupName.trim(),
      description: newGroupDescription.trim() || null,
      points: 0,
    });

    if (error) {
      toast.error("Failed to create group");
      return;
    }

    toast.success("Group created successfully");
    setNewGroupName("");
    setNewGroupDescription("");
    setCreateGroupOpen(false);
    fetchGroups();
  };

  const handleDeleteGroup = async (groupId: string) => {
    const { error } = await supabase.from("groups").delete().eq("id", groupId);

    if (error) {
      toast.error("Failed to delete group");
      return;
    }

    toast.success("Group deleted successfully");
    fetchGroups();
    fetchGroupMembers();
  };

  const handleAssignLeader = async (groupId: string, userId: string) => {
    const { error } = await supabase
      .from("groups")
      .update({ leader_id: userId })
      .eq("id", groupId);

    if (error) {
      toast.error("Failed to assign leader");
      return;
    }

    // Update the member's role to leader
    await supabase
      .from("group_members")
      .update({ role: "leader" })
      .eq("group_id", groupId)
      .eq("user_id", userId);

    toast.success("Leader assigned successfully");
    fetchGroups();
    fetchGroupMembers();
  };

  const handleUpdatePoints = async (groupId: string, change: number) => {
    const group = groups.find((g) => g.id === groupId);
    if (!group) return;

    const newPoints = Math.max(0, group.points + change);

    const { error } = await supabase
      .from("groups")
      .update({ points: newPoints })
      .eq("id", groupId);

    if (error) {
      toast.error("Failed to update points");
      return;
    }

    toast.success(`Points updated to ${newPoints}`);
    fetchGroups();
    setPointsToAdd({ ...pointsToAdd, [groupId]: 0 });
  };

  const getGroupMembers = (groupId: string) => {
    return groupMembers.filter((m) => m.group_id === groupId);
  };

  const getMemberProfile = (userId: string) => {
    return profiles.find((p) => p.user_id === userId);
  };

  const getUnassignedProfiles = () => {
    const assignedUserIds = groupMembers.map((m) => m.user_id);
    return profiles.filter((p) => !assignedUserIds.includes(p.user_id) && p.is_approved);
  };

  const handleAddMemberToGroup = async (userId: string, groupId: string) => {
    const { error } = await supabase.from("group_members").insert({
      user_id: userId,
      group_id: groupId,
      role: "member",
    });

    if (error) {
      toast.error("Failed to add member to group");
      return;
    }

    toast.success("Member added to group successfully");
    fetchGroupMembers();
    setAddMemberDialogOpen(false);
    setSelectedGroupForMember(null);
  };

  const handleRemoveMemberFromGroup = async (userId: string, groupId: string) => {
    const { error } = await supabase
      .from("group_members")
      .delete()
      .eq("user_id", userId)
      .eq("group_id", groupId);

    if (error) {
      toast.error("Failed to remove member");
      return;
    }

    toast.success("Member removed from group");
    fetchGroupMembers();
    fetchGroups();
  };

  if (loading || checkingAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-3">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold">Admin Panel</h1>
                <p className="text-muted-foreground">Manage groups, members, and points</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-500/20">
                  <Users className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalUsers}</p>
                  <p className="text-xs text-muted-foreground">Total Users</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-500/20">
                  <UserCheck className="h-5 w-5 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.approvedUsers}</p>
                  <p className="text-xs text-muted-foreground">Approved</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-500/20">
                  <Calendar className="h-5 w-5 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalEvents}</p>
                  <p className="text-xs text-muted-foreground">Events</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border-orange-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-orange-500/20">
                  <ClipboardList className="h-5 w-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalRegistrations}</p>
                  <p className="text-xs text-muted-foreground">Event Regs</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-pink-500/10 to-pink-600/5 border-pink-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-pink-500/20">
                  <GraduationCap className="h-5 w-5 text-pink-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalWorkshops}</p>
                  <p className="text-xs text-muted-foreground">Workshops</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-cyan-500/10 to-cyan-600/5 border-cyan-500/20">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-cyan-500/20">
                  <BarChart3 className="h-5 w-5 text-cyan-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.workshopRegistrations}</p>
                  <p className="text-xs text-muted-foreground">Workshop Regs</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={() => {
            const pendingUsers = profiles.filter(p => !p.is_approved);
            if (pendingUsers.length > 0) {
              document.querySelector('[value="members"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            }
          }}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-3 rounded-lg bg-yellow-500/20">
                <UserCheck className="h-6 w-6 text-yellow-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{profiles.filter(p => !p.is_approved).length}</p>
                <p className="text-xs text-muted-foreground">Pending Approvals</p>
              </div>
            </CardContent>
          </Card>
          <Dialog open={createGroupOpen} onOpenChange={setCreateGroupOpen}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer hover:border-primary/50 transition-colors">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-primary/20">
                    <Plus className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Create Group</p>
                    <p className="text-xs text-muted-foreground">Add new team</p>
                  </div>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Group</DialogTitle>
                <DialogDescription>Add a new group for members</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="quickGroupName">Group Name</Label>
                  <Input
                    id="quickGroupName"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    placeholder="Enter group name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="quickGroupDesc">Description</Label>
                  <Textarea
                    id="quickGroupDesc"
                    value={newGroupDescription}
                    onChange={(e) => setNewGroupDescription(e.target.value)}
                    placeholder="Enter group description"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateGroupOpen(false)}>Cancel</Button>
                <Button onClick={handleCreateGroup}>Create Group</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Card className="cursor-pointer hover:border-primary/50 transition-colors" onClick={openCreateEventDialog}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-3 rounded-lg bg-purple-500/20">
                <Calendar className="h-6 w-6 text-purple-500" />
              </div>
              <div>
                <p className="text-sm font-semibold">New Event</p>
                <p className="text-xs text-muted-foreground">Create event</p>
              </div>
            </CardContent>
          </Card>
          <Card className="cursor-pointer hover:border-primary/50 transition-colors">
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-3 rounded-lg bg-green-500/20">
                <Trophy className="h-6 w-6 text-green-500" />
              </div>
              <div>
                <p className="text-lg font-bold">{groups.length}</p>
                <p className="text-xs text-muted-foreground">Active Groups</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="members" className="space-y-6">
          <TabsList className="flex flex-wrap w-full max-w-4xl gap-1">
            <TabsTrigger value="members" className="flex items-center gap-2">
              <UserCheck className="h-4 w-4" />
              Members
            </TabsTrigger>
            <TabsTrigger value="groups" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Groups
            </TabsTrigger>
            <TabsTrigger value="events" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Events
            </TabsTrigger>
            <TabsTrigger value="workshops" className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4" />
              Workshops
            </TabsTrigger>
            <TabsTrigger value="rooms" className="flex items-center gap-2">
              <DoorOpen className="h-4 w-4" />
              Rooms
            </TabsTrigger>
            <TabsTrigger value="football" className="flex items-center gap-2">
              <Swords className="h-4 w-4" />
              Football
            </TabsTrigger>
            <TabsTrigger value="points" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              Points
            </TabsTrigger>
          </TabsList>

          {/* Members Tab */}
          <TabsContent value="members">
            <Card>
              <CardHeader>
                <CardTitle>Member Management</CardTitle>
                <CardDescription>Approve or revoke member access</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>University</TableHead>
                      <TableHead>Field of Study</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profiles.map((profile) => (
                      <TableRow key={profile.id}>
                        <TableCell className="font-medium">{profile.full_name}</TableCell>
                        <TableCell>{profile.email}</TableCell>
                        <TableCell>{profile.university || "-"}</TableCell>
                        <TableCell>{profile.field_of_study || "-"}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              profile.is_approved
                                ? "bg-green-500/20 text-green-400"
                                : "bg-yellow-500/20 text-yellow-400"
                            }`}
                          >
                            {profile.is_approved ? "Approved" : "Pending"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant={profile.is_approved ? "destructive" : "default"}
                            size="sm"
                            onClick={() => handleApproveUser(profile.user_id, profile.is_approved || false)}
                          >
                            {profile.is_approved ? "Revoke" : "Approve"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {profiles.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No members found</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Groups Tab */}
          <TabsContent value="groups">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Group Management</CardTitle>
                  <CardDescription>Create groups and assign leaders</CardDescription>
                </div>
                <Dialog open={createGroupOpen} onOpenChange={setCreateGroupOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Group
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Group</DialogTitle>
                      <DialogDescription>Add a new group for members to join</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="groupName">Group Name</Label>
                        <Input
                          id="groupName"
                          value={newGroupName}
                          onChange={(e) => setNewGroupName(e.target.value)}
                          placeholder="Enter group name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="groupDescription">Description (optional)</Label>
                        <Input
                          id="groupDescription"
                          value={newGroupDescription}
                          onChange={(e) => setNewGroupDescription(e.target.value)}
                          placeholder="Enter group description"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setCreateGroupOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleCreateGroup}>Create</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="space-y-6">
                {groups.map((group) => {
                  const members = getGroupMembers(group.id);
                  const leader = group.leader_id ? getMemberProfile(group.leader_id) : null;

                  return (
                    <Card key={group.id} className="border-border/50">
                      <CardHeader className="pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <CardTitle className="text-lg">{group.name}</CardTitle>
                            {leader && (
                              <span className="flex items-center gap-1 text-sm text-primary">
                                <Crown className="h-4 w-4" />
                                {leader.full_name}
                              </span>
                            )}
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteGroup(group.id)}
                          >
                            Delete
                          </Button>
                        </div>
                        {group.description && (
                          <CardDescription>{group.description}</CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Points:</span>
                            <span className="font-bold text-primary">{group.points}</span>
                          </div>

                          {members.length > 0 && (
                            <div className="space-y-2">
                              <Label>Assign Leader</Label>
                              <Select
                                value={group.leader_id || ""}
                                onValueChange={(value) => handleAssignLeader(group.id, value)}
                              >
                                <SelectTrigger className="w-full max-w-xs">
                                  <SelectValue placeholder="Select a leader" />
                                </SelectTrigger>
                                <SelectContent>
                                  {members.map((member) => {
                                    const profile = getMemberProfile(member.user_id);
                                    return (
                                      <SelectItem key={member.id} value={member.user_id}>
                                        {profile?.full_name || "Unknown Member"}
                                      </SelectItem>
                                    );
                                  })}
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          <div>
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-sm text-muted-foreground">
                                Members ({members.length})
                              </p>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setSelectedGroupForMember(group.id);
                                  setAddMemberDialogOpen(true);
                                }}
                              >
                                <UserPlus className="h-4 w-4 mr-1" />
                                Add Member
                              </Button>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              {members.map((member) => {
                                const profile = getMemberProfile(member.user_id);
                                return (
                                  <span
                                    key={member.id}
                                    className="px-2 py-1 bg-secondary rounded text-sm flex items-center gap-1"
                                  >
                                    {profile?.full_name || "Unknown"}
                                    {member.user_id === group.leader_id && (
                                      <Crown className="h-3 w-3 text-primary" />
                                    )}
                                    <button
                                      onClick={() => handleRemoveMemberFromGroup(member.user_id, group.id)}
                                      className="ml-1 text-muted-foreground hover:text-destructive"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  </span>
                                );
                              })}
                              {members.length === 0 && (
                                <span className="text-sm text-muted-foreground">No members yet</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {groups.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No groups created yet
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Add Member Dialog */}
            <Dialog open={addMemberDialogOpen} onOpenChange={setAddMemberDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Member to Group</DialogTitle>
                  <DialogDescription>
                    Select an approved member to add to the group
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  {getUnassignedProfiles().length > 0 ? (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {getUnassignedProfiles().map((profile) => (
                        <div
                          key={profile.id}
                          className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg"
                        >
                          <div>
                            <p className="font-medium">{profile.full_name}</p>
                            <p className="text-sm text-muted-foreground">{profile.email}</p>
                            {profile.skills && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Skills: {profile.skills}
                              </p>
                            )}
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              if (selectedGroupForMember) {
                                handleAddMemberToGroup(profile.user_id, selectedGroupForMember);
                              }
                            }}
                          >
                            Add
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground py-4">
                      No approved members available to add. All approved members are already in groups.
                    </p>
                  )}
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setAddMemberDialogOpen(false)}>
                    Close
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Event Management</CardTitle>
                  <CardDescription>Create, edit, and manage club events</CardDescription>
                </div>
                <Dialog open={eventDialogOpen} onOpenChange={(open) => {
                  setEventDialogOpen(open);
                  if (!open) resetEventForm();
                }}>
                  <DialogTrigger asChild>
                    <Button onClick={openCreateEventDialog}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Event
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{editingEvent ? "Edit Event" : "Create New Event"}</DialogTitle>
                      <DialogDescription>
                        {editingEvent ? "Update event details" : "Add a new event for club members"}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="eventTitle">Title *</Label>
                        <Input
                          id="eventTitle"
                          value={eventForm.title}
                          onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                          placeholder="Event title"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="eventDescription">Description</Label>
                        <Textarea
                          id="eventDescription"
                          value={eventForm.description}
                          onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                          placeholder="Event description"
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="eventDate">Start Date *</Label>
                          <Input
                            id="eventDate"
                            type="date"
                            value={eventForm.date}
                            onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="eventEndDate">End Date</Label>
                          <Input
                            id="eventEndDate"
                            type="date"
                            value={eventForm.end_date}
                            onChange={(e) => setEventForm({ ...eventForm, end_date: e.target.value })}
                            min={eventForm.date}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="eventTime">Time</Label>
                        <Input
                          id="eventTime"
                          type="time"
                          value={eventForm.time}
                          onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="eventLocation">Location</Label>
                        <Input
                          id="eventLocation"
                          value={eventForm.location}
                          onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                          placeholder="Event location"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="eventCategory">Category</Label>
                          <Input
                            id="eventCategory"
                            value={eventForm.category}
                            onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                            placeholder="e.g., Workshop, Meetup"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="eventMaxParticipants">Max Participants</Label>
                          <Input
                            id="eventMaxParticipants"
                            type="number"
                            value={eventForm.max_participants}
                            onChange={(e) => setEventForm({ ...eventForm, max_participants: e.target.value })}
                            placeholder="Leave empty for unlimited"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="eventImageUrl">Image URL</Label>
                        <Input
                          id="eventImageUrl"
                          value={eventForm.image_url}
                          onChange={(e) => setEventForm({ ...eventForm, image_url: e.target.value })}
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="eventPublished"
                          checked={eventForm.is_published}
                          onChange={(e) => setEventForm({ ...eventForm, is_published: e.target.checked })}
                          className="rounded border-border"
                        />
                        <Label htmlFor="eventPublished">Publish immediately</Label>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setEventDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleSaveEvent}>
                        {editingEvent ? "Update" : "Create"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Start Date</TableHead>
                      <TableHead>End Date</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events.map((event) => (
                      <TableRow key={event.id}>
                        <TableCell className="font-medium">{event.title}</TableCell>
                        <TableCell>
                          {new Date(event.date).toLocaleDateString()}
                          {event.time && ` at ${event.time}`}
                        </TableCell>
                        <TableCell>
                          {event.end_date ? new Date(event.end_date).toLocaleDateString() : "-"}
                        </TableCell>
                        <TableCell>{event.location || "-"}</TableCell>
                        <TableCell>{event.category || "-"}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs cursor-pointer ${
                              event.is_published
                                ? "bg-green-500/20 text-green-400"
                                : "bg-yellow-500/20 text-yellow-400"
                            }`}
                            onClick={() => handleTogglePublish(event)}
                          >
                            {event.is_published ? "Published" : "Draft"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              onClick={() => openEditEventDialog(event)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="destructive"
                              size="icon"
                              onClick={() => handleDeleteEvent(event.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {events.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No events created yet</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Points Tab */}
          <TabsContent value="points">
            <Card>
              <CardHeader>
                <CardTitle>Points Management</CardTitle>
                <CardDescription>Add or remove points from groups</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Rank</TableHead>
                      <TableHead>Group Name</TableHead>
                      <TableHead>Current Points</TableHead>
                      <TableHead>Adjust Points</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {groups.map((group, index) => (
                      <TableRow key={group.id}>
                        <TableCell>
                          <span className="font-bold text-primary">#{index + 1}</span>
                        </TableCell>
                        <TableCell className="font-medium">{group.name}</TableCell>
                        <TableCell>
                          <span className="font-bold text-lg">{group.points}</span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              className="w-24"
                              placeholder="Points"
                              value={pointsToAdd[group.id] || ""}
                              onChange={(e) =>
                                setPointsToAdd({
                                  ...pointsToAdd,
                                  [group.id]: parseInt(e.target.value) || 0,
                                })
                              }
                            />
                            <Button
                              size="icon"
                              variant="default"
                              onClick={() =>
                                handleUpdatePoints(group.id, pointsToAdd[group.id] || 0)
                              }
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                            <Button
                              size="icon"
                              variant="destructive"
                              onClick={() =>
                                handleUpdatePoints(group.id, -(pointsToAdd[group.id] || 0))
                              }
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {groups.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No groups to manage</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Workshops Tab */}
          <TabsContent value="workshops">
            <WorkshopsAdmin />
          </TabsContent>

          {/* Rooms Tab */}
          <TabsContent value="rooms">
            <RoomsAdmin />
          </TabsContent>

          {/* Football Tab */}
          <TabsContent value="football">
            <FootballAdmin />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPage;
