import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  LogOut,
  User,
  Calendar,
  LayoutDashboard,
  Bell,
  ChevronRight,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  Trophy,
  Crown,
  Shield,
  Camera,
  Loader2,
  Pencil,
} from "lucide-react";
import numidiansLogo from "@/assets/numidians-logo.jpg";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { AIChatbot } from "@/components/AIChatbot";

interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  university: string | null;
  field_of_study: string | null;
  year_of_study: string | null;
  skills: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_approved: boolean;
}

interface Event {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  date: string;
  time: string | null;
  location: string | null;
  image_url: string | null;
}

interface Registration {
  id: string;
  event_id: string;
  status: string;
  registered_at: string;
  events: Event;
}

interface Group {
  id: string;
  name: string;
  description: string | null;
  leader_id: string | null;
  points: number;
  avatar_url: string | null;
}

interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: string;
  joined_at: string;
}

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [myGroup, setMyGroup] = useState<Group | null>(null);
  const [groupMembers, setGroupMembers] = useState<GroupMember[]>([]);
  const [isGroupLeader, setIsGroupLeader] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingGroupAvatar, setUploadingGroupAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const groupAvatarInputRef = useRef<HTMLInputElement>(null);
  const [profileForm, setProfileForm] = useState({
    full_name: "",
    phone: "",
    university: "",
    field_of_study: "",
    year_of_study: "",
    skills: "",
    bio: "",
  });
  const [groupForm, setGroupForm] = useState({
    name: "",
    description: "",
  });
  const [editingGroup, setEditingGroup] = useState(false);
  const [savingGroup, setSavingGroup] = useState(false);
  const [memberProfiles, setMemberProfiles] = useState<Record<string, Profile>>({});
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchData();
  }, [user, navigate]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Fetch profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (profileData) {
        setProfile(profileData);
        setProfileForm({
          full_name: profileData.full_name || "",
          phone: profileData.phone || "",
          university: profileData.university || "",
          field_of_study: profileData.field_of_study || "",
          year_of_study: profileData.year_of_study || "",
          skills: profileData.skills || "",
          bio: profileData.bio || "",
        });
      }

      // Fetch events
      const { data: eventsData } = await supabase
        .from("events")
        .select("*")
        .eq("is_published", true)
        .order("date", { ascending: true });

      if (eventsData) {
        setEvents(eventsData);
      }

      // Fetch user's registrations
      const { data: registrationsData } = await supabase
        .from("event_registrations")
        .select(`
          id,
          event_id,
          status,
          registered_at,
          events (
            id,
            title,
            description,
            category,
            date,
            time,
            location,
            image_url
          )
        `)
        .eq("user_id", user.id);

      if (registrationsData) {
        setRegistrations(registrationsData as unknown as Registration[]);
      }

      // Fetch all groups
      const { data: groupsData } = await supabase
        .from("groups")
        .select("*")
        .order("points", { ascending: false });

      if (groupsData) {
        setGroups(groupsData);
      }

      // Check if user is in a group
      const { data: membershipData } = await supabase
        .from("group_members")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (membershipData && groupsData) {
        const userGroup = groupsData.find((g) => g.id === membershipData.group_id);
        setMyGroup(userGroup || null);
        setIsGroupLeader(userGroup?.leader_id === user.id);

        // Set group form for leaders
        if (userGroup && userGroup.leader_id === user.id) {
          setGroupForm({
            name: userGroup.name || "",
            description: userGroup.description || "",
          });
        }

        // Fetch group members if in a group
        if (userGroup) {
          const { data: membersData } = await supabase
            .from("group_members")
            .select("*")
            .eq("group_id", userGroup.id);

          if (membersData) {
            setGroupMembers(membersData);
            
            // Fetch profiles for all members
            const memberUserIds = membersData.map(m => m.user_id);
            if (memberUserIds.length > 0) {
              const { data: profilesData } = await supabase
                .from("profiles")
                .select("*")
                .in("user_id", memberUserIds);
              
              if (profilesData) {
                const profilesMap: Record<string, Profile> = {};
                profilesData.forEach(p => {
                  profilesMap[p.user_id] = p;
                });
                setMemberProfiles(profilesMap);
              }
            }
          }
        }
      }

      // Check if user is admin
      const { data: adminRole } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();

      setIsAdmin(!!adminRole);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Remove handleJoinGroup - users can't join groups by themselves
  // Admin assigns them to groups

  const handleSaveGroup = async () => {
    if (!user || !myGroup || !isGroupLeader) return;

    if (!groupForm.name.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a group name.",
        variant: "destructive",
      });
      return;
    }

    if (groupForm.name.trim().length > 50) {
      toast({
        title: "Name Too Long",
        description: "Group name must be less than 50 characters.",
        variant: "destructive",
      });
      return;
    }

    setSavingGroup(true);

    const { error } = await supabase
      .from("groups")
      .update({
        name: groupForm.name.trim(),
        description: groupForm.description.trim() || null,
      })
      .eq("id", myGroup.id);

    if (error) {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Group Updated",
        description: "Your group details have been saved.",
      });
      setEditingGroup(false);
      fetchData();
    }

    setSavingGroup(false);
  };

  const handleGroupAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !myGroup || !isGroupLeader) return;

    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadingGroupAvatar(true);

    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${myGroup.id}/avatar.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("group-avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("group-avatars")
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from("groups")
        .update({ avatar_url: urlData.publicUrl })
        .eq("id", myGroup.id);

      if (updateError) throw updateError;

      toast({
        title: "Avatar Updated",
        description: "Group avatar has been updated.",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploadingGroupAvatar(false);
    }
  };

  const handleLeaveGroup = async () => {
    if (!user || !myGroup) return;

    const { error } = await supabase
      .from("group_members")
      .delete()
      .eq("user_id", user.id)
      .eq("group_id", myGroup.id);

    if (error) {
      toast({
        title: "Failed to leave",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Left group",
        description: "You have left the group.",
      });
      setMyGroup(null);
      setIsGroupLeader(false);
      fetchData();
    }
  };

  const handleRegisterForEvent = async (eventId: string) => {
    if (!user) return;

    const { error } = await supabase.from("event_registrations").insert({
      event_id: eventId,
      user_id: user.id,
    });

    if (error) {
      if (error.code === "23505") {
        toast({
          title: "Already Registered",
          description: "You're already registered for this event.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Registration Failed",
          description: error.message,
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "Registered!",
        description: "You have successfully registered for this event.",
      });
      fetchData();
    }
  };

  const handleCancelRegistration = async (registrationId: string) => {
    const { error } = await supabase
      .from("event_registrations")
      .delete()
      .eq("id", registrationId);

    if (error) {
      toast({
        title: "Failed to Cancel",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Registration Cancelled",
        description: "You have cancelled your registration.",
      });
      fetchData();
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update(profileForm)
      .eq("user_id", user.id);

    if (error) {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated.",
      });
      fetchData();
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload an image smaller than 5MB.",
        variant: "destructive",
      });
      return;
    }

    setUploadingAvatar(true);

    try {
      const fileExt = file.name.split(".").pop();
      const filePath = `${user.id}/avatar.${fileExt}`;

      // Upload file to storage
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      // Update profile with avatar URL
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: urlData.publicUrl })
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      toast({
        title: "Avatar Updated",
        description: "Your profile picture has been updated.",
      });

      fetchData();
    } catch (error: any) {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const isRegistered = (eventId: string) => {
    return registrations.some((r) => r.event_id === eventId);
  };

  const getRegistrationId = (eventId: string) => {
    const registration = registrations.find((r) => r.event_id === eventId);
    return registration?.id;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-card border-r border-border p-6 hidden lg:flex flex-col">
        <Link to="/" className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-lg overflow-hidden ring-2 ring-primary/30">
            <img src={numidiansLogo} alt="Logo" className="w-full h-full object-cover" />
          </div>
          <span className="text-xl font-bold text-foreground">Numidians</span>
        </Link>

        <nav className="flex-1 space-y-2">
          {[
            { id: "overview", icon: LayoutDashboard, label: "Overview" },
            { id: "groups", icon: Users, label: "Groups" },
            { id: "events", icon: Calendar, label: "Events" },
            { id: "profile", icon: User, label: "Profile" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeTab === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}

          {isAdmin && (
            <Link
              to="/admin"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
            >
              <Shield size={20} />
              Admin Panel
            </Link>
          )}
        </nav>

        <Button variant="outline" onClick={handleSignOut} className="mt-auto">
          <LogOut size={18} />
          Sign Out
        </Button>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-40 glass border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {activeTab === "overview" && "Dashboard"}
                {activeTab === "groups" && "Groups"}
                {activeTab === "events" && "Events"}
                {activeTab === "profile" && "Profile Settings"}
              </h1>
              <p className="text-muted-foreground">
                Welcome back, {profile?.full_name || user?.email}
                {isGroupLeader && (
                  <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-500 text-xs font-semibold">
                    <Crown size={12} /> Group Leader
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button className="relative p-2 rounded-lg bg-secondary text-muted-foreground hover:text-foreground transition-colors">
                <Bell size={20} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
              </button>
              <div className="lg:hidden">
                <select
                  value={activeTab}
                  onChange={(e) => setActiveTab(e.target.value)}
                  className="bg-secondary border border-border rounded-lg px-3 py-2 text-foreground"
                >
                  <option value="overview">Overview</option>
                  <option value="groups">Groups</option>
                  <option value="events">Events</option>
                  <option value="profile">Profile</option>
                </select>
              </div>
            </div>
          </div>
        </header>

        <div className="p-6">
          {/* Overview Tab */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Stats */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="glass rounded-xl p-6 card-shadow">
                  <p className="text-muted-foreground text-sm mb-1">My Registrations</p>
                  <p className="text-3xl font-bold text-foreground">{registrations.length}</p>
                </div>
                <div className="glass rounded-xl p-6 card-shadow">
                  <p className="text-muted-foreground text-sm mb-1">Upcoming Events</p>
                  <p className="text-3xl font-bold text-foreground">{events.length}</p>
                </div>
                <div className="glass rounded-xl p-6 card-shadow">
                  <p className="text-muted-foreground text-sm mb-1">My Group</p>
                  <p className="text-lg font-bold text-foreground">{myGroup?.name || "Not joined"}</p>
                </div>
                <div className="glass rounded-xl p-6 card-shadow">
                  <p className="text-muted-foreground text-sm mb-1">Group Points</p>
                  <p className="text-3xl font-bold text-gradient">{myGroup?.points || 0}</p>
                </div>
              </div>

              {/* Leader Panel */}
              {isGroupLeader && myGroup && (
                <div className="glass rounded-xl p-6 card-shadow border-2 border-yellow-500/30">
                  <div className="flex items-center gap-3 mb-4">
                    <Crown className="text-yellow-500" size={24} />
                    <h2 className="text-xl font-bold text-foreground">Leader Dashboard</h2>
                  </div>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="bg-secondary/50 rounded-lg p-4">
                      <p className="text-muted-foreground text-sm">Group Name</p>
                      <p className="text-lg font-bold text-foreground">{myGroup.name}</p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-4">
                      <p className="text-muted-foreground text-sm">Total Members</p>
                      <p className="text-lg font-bold text-foreground">{groupMembers.length}</p>
                    </div>
                    <div className="bg-secondary/50 rounded-lg p-4">
                      <p className="text-muted-foreground text-sm">Total Points</p>
                      <p className="text-lg font-bold text-gradient">{myGroup.points}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Leaderboard */}
              <div className="glass rounded-xl p-6 card-shadow">
                <div className="flex items-center gap-3 mb-4">
                  <Trophy className="text-primary" size={24} />
                  <h2 className="text-xl font-bold text-foreground">Group Leaderboard</h2>
                </div>
                <div className="space-y-3">
                  {groups.slice(0, 5).map((group, index) => (
                    <div
                      key={group.id}
                      className={`flex items-center gap-4 p-4 rounded-lg ${
                        myGroup?.id === group.id ? "bg-primary/10 border border-primary/30" : "bg-secondary/50"
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0
                            ? "bg-yellow-500 text-yellow-900"
                            : index === 1
                            ? "bg-gray-300 text-gray-700"
                            : index === 2
                            ? "bg-amber-600 text-amber-100"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <p className="font-semibold text-foreground">{group.name}</p>
                        <p className="text-sm text-muted-foreground">{group.description}</p>
                      </div>
                      <p className="text-xl font-bold text-gradient">{group.points} pts</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Upcoming Events Preview */}
              <div className="glass rounded-xl p-6 card-shadow">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-foreground">Upcoming Events</h2>
                  <button
                    onClick={() => setActiveTab("events")}
                    className="text-primary text-sm flex items-center gap-1 hover:underline"
                  >
                    View All <ChevronRight size={16} />
                  </button>
                </div>
                <div className="space-y-4">
                  {events.slice(0, 3).map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={event.image_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=100"}
                          alt={event.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-foreground truncate">{event.title}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-2">
                          <Calendar size={14} />
                          {new Date(event.date).toLocaleDateString()}
                        </p>
                      </div>
                      {isRegistered(event.id) ? (
                        <span className="text-green-500 flex items-center gap-1 text-sm">
                          <CheckCircle size={16} /> Registered
                        </span>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRegisterForEvent(event.id)}
                        >
                          Register
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Groups Tab */}
          {activeTab === "groups" && (
            <div className="space-y-6">
              {/* My Group */}
              {myGroup && (
                <div className="glass rounded-xl p-6 card-shadow border border-primary/30">
                  <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Users className="text-primary" />
                    My Group
                    {isGroupLeader && (
                      <span className="ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/20 text-yellow-500 text-xs font-semibold">
                        <Crown size={12} /> Leader
                      </span>
                    )}
                  </h2>

                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Group Avatar & Info */}
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        {/* Group Avatar */}
                        <div className="relative">
                          <div className="w-20 h-20 rounded-xl overflow-hidden bg-secondary/50 ring-2 ring-primary/30">
                            {myGroup.avatar_url ? (
                              <img
                                src={myGroup.avatar_url}
                                alt={myGroup.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                <Users size={32} />
                              </div>
                            )}
                          </div>
                          {isGroupLeader && (
                            <>
                              <input
                                ref={groupAvatarInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleGroupAvatarUpload}
                                className="hidden"
                              />
                              <button
                                onClick={() => groupAvatarInputRef.current?.click()}
                                disabled={uploadingGroupAvatar}
                                className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                              >
                                {uploadingGroupAvatar ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Camera size={14} />
                                )}
                              </button>
                            </>
                          )}
                        </div>

                        {/* Group Details */}
                        <div className="flex-1">
                          {isGroupLeader && editingGroup ? (
                            <div className="space-y-4">
                              <div>
                                <Label htmlFor="groupName">Group Name</Label>
                                <Input
                                  id="groupName"
                                  value={groupForm.name}
                                  onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
                                  placeholder="Enter your group name"
                                  maxLength={50}
                                  className="mt-1"
                                />
                              </div>
                              <div>
                                <Label htmlFor="groupDescription">Description</Label>
                                <Textarea
                                  id="groupDescription"
                                  value={groupForm.description}
                                  onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
                                  placeholder="Describe your group's focus and goals"
                                  maxLength={500}
                                  className="mt-1"
                                  rows={3}
                                />
                              </div>
                              <div className="flex gap-3">
                                <Button onClick={handleSaveGroup} disabled={savingGroup}>
                                  {savingGroup ? "Saving..." : "Save Changes"}
                                </Button>
                                <Button
                                  variant="outline"
                                  onClick={() => {
                                    setEditingGroup(false);
                                    setGroupForm({
                                      name: myGroup.name || "",
                                      description: myGroup.description || "",
                                    });
                                  }}
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-start justify-between">
                                <div>
                                  <h3 className="text-2xl font-bold text-foreground">
                                    {myGroup.name || <span className="text-muted-foreground italic">Unnamed Group</span>}
                                  </h3>
                                  <p className="text-muted-foreground mb-4">
                                    {myGroup.description || <span className="italic">No description set</span>}
                                  </p>
                                </div>
                                <div className="flex gap-2">
                                  {isGroupLeader && (
                                    <Button variant="outline" size="sm" onClick={() => setEditingGroup(true)}>
                                      <Pencil size={14} className="mr-1" />
                                      Edit
                                    </Button>
                                  )}
                                  {!isGroupLeader && (
                                    <Button variant="outline" size="sm" onClick={handleLeaveGroup}>
                                      Leave Group
                                    </Button>
                                  )}
                                </div>
                              </div>
                              <div className="flex gap-6">
                                <div>
                                  <p className="text-sm text-muted-foreground">Members</p>
                                  <p className="text-xl font-bold">{groupMembers.length}</p>
                                </div>
                                <div>
                                  <p className="text-sm text-muted-foreground">Points</p>
                                  <p className="text-xl font-bold text-gradient">{myGroup.points}</p>
                                </div>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Group Members List */}
                  <div className="mt-6 pt-6 border-t border-border">
                    <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Users size={18} className="text-primary" />
                      Team Members ({groupMembers.length})
                    </h3>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {groupMembers.map((member) => {
                        const memberProfile = memberProfiles[member.user_id];
                        const isMemberLeader = myGroup.leader_id === member.user_id;
                        return (
                          <div
                            key={member.id}
                            className={`flex items-center gap-3 p-3 rounded-lg ${
                              isMemberLeader ? "bg-yellow-500/10 border border-yellow-500/30" : "bg-secondary/50"
                            }`}
                          >
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
                              {memberProfile?.avatar_url ? (
                                <img
                                  src={memberProfile.avatar_url}
                                  alt={memberProfile.full_name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                  <User size={18} />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground truncate">
                                {memberProfile?.full_name || "Unknown"}
                              </p>
                              <p className="text-xs text-muted-foreground flex items-center gap-1">
                                {isMemberLeader && (
                                  <>
                                    <Crown size={12} className="text-yellow-500" />
                                    Leader
                                  </>
                                )}
                                {!isMemberLeader && member.role}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* All Groups */}
              <div className="glass rounded-xl p-6 card-shadow">
                <h2 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <Users className="text-primary" />
                  All Groups
                </h2>
                <p className="text-muted-foreground text-sm mb-6">
                  Groups are assigned by administrators based on your profile and skills.
                </p>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groups.map((group, index) => (
                    <div key={group.id} className="bg-secondary/50 rounded-xl p-4">
                      <div className="flex items-center gap-3 mb-2">
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                            index === 0
                              ? "bg-yellow-500 text-yellow-900"
                              : index === 1
                              ? "bg-gray-300 text-gray-700"
                              : index === 2
                              ? "bg-amber-600 text-amber-100"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {index + 1}
                        </span>
                        <h3 className="font-bold text-foreground">{group.name}</h3>
                        {myGroup?.id === group.id && (
                          <span className="ml-auto px-2 py-1 rounded-full text-xs bg-primary/20 text-primary font-semibold">
                            Your Group
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {group.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <Trophy className="text-primary" size={16} />
                        <span className="font-bold text-gradient">{group.points} pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Events Tab */}
          {activeTab === "events" && (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <div key={event.id} className="glass rounded-xl overflow-hidden card-shadow">
                  <div className="h-40 relative">
                    <img
                      src={event.image_url || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400"}
                      alt={event.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground">
                      {event.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-bold text-foreground mb-2">{event.title}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {event.description}
                    </p>
                    <div className="space-y-2 text-sm text-muted-foreground mb-4">
                      <p className="flex items-center gap-2">
                        <Calendar size={14} className="text-primary" />
                        {new Date(event.date).toLocaleDateString()}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock size={14} className="text-primary" />
                        {event.time}
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin size={14} className="text-primary" />
                        {event.location}
                      </p>
                    </div>
                    {isRegistered(event.id) ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => handleCancelRegistration(getRegistrationId(event.id)!)}
                      >
                        <XCircle size={16} /> Cancel Registration
                      </Button>
                    ) : (
                      <Button
                        variant="hero"
                        className="w-full"
                        onClick={() => handleRegisterForEvent(event.id)}
                      >
                        Register Now
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === "profile" && (
            <form onSubmit={handleUpdateProfile} className="max-w-2xl">
              <div className="glass rounded-xl p-8 card-shadow">
                <h2 className="text-xl font-bold text-foreground mb-6">Edit Profile</h2>
                
                {/* Avatar Upload Section */}
                <div className="flex items-center gap-6 mb-8 pb-6 border-b border-border">
                  <div className="relative">
                    <div className="w-24 h-24 rounded-full bg-secondary overflow-hidden flex items-center justify-center">
                      {profile?.avatar_url ? (
                        <img 
                          src={profile.avatar_url} 
                          alt="Profile" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-12 h-12 text-muted-foreground" />
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50"
                    >
                      {uploadingAvatar ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Camera className="w-4 h-4" />
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">Profile Picture</h3>
                    <p className="text-sm text-muted-foreground">Click the camera icon to upload a new photo</p>
                    <p className="text-xs text-muted-foreground mt-1">Max size: 5MB • JPG, PNG, GIF</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Full Name</Label>
                    <Input
                      id="full_name"
                      value={profileForm.full_name}
                      onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                      className="bg-secondary/50 border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="bg-secondary/50 border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="university">University</Label>
                    <Input
                      id="university"
                      value={profileForm.university}
                      onChange={(e) => setProfileForm({ ...profileForm, university: e.target.value })}
                      className="bg-secondary/50 border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="field_of_study">Field of Study</Label>
                    <Input
                      id="field_of_study"
                      value={profileForm.field_of_study}
                      onChange={(e) => setProfileForm({ ...profileForm, field_of_study: e.target.value })}
                      className="bg-secondary/50 border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="year_of_study">Year of Study</Label>
                    <select
                      id="year_of_study"
                      value={profileForm.year_of_study}
                      onChange={(e) => setProfileForm({ ...profileForm, year_of_study: e.target.value })}
                      className="w-full h-10 px-3 rounded-lg bg-secondary/50 border border-border text-foreground"
                    >
                      <option value="">Select year</option>
                      <option value="1st Year">1st Year</option>
                      <option value="2nd Year">2nd Year</option>
                      <option value="3rd Year">3rd Year</option>
                      <option value="4th Year">4th Year</option>
                      <option value="5th Year">5th Year</option>
                      <option value="Graduate">Graduate</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="skills">Skills</Label>
                    <Input
                      id="skills"
                      value={profileForm.skills}
                      onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                      placeholder="e.g., Python, React, Unity"
                      className="bg-secondary/50 border-border"
                    />
                  </div>
                </div>
                <div className="space-y-2 mt-6">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    placeholder="Tell us about yourself..."
                    rows={4}
                    className="bg-secondary/50 border-border resize-none"
                  />
                </div>
                <Button type="submit" variant="hero" size="lg" className="mt-6">
                  Save Changes
                </Button>
              </div>
            </form>
          )}
        </div>
      </main>

      {/* AI Chatbot */}
      <AIChatbot />
    </div>
  );
};

export default DashboardPage;
