import { useState, useEffect, useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Gamepad2, Users, Send, MessageCircle, Settings, Trophy, LogIn, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

interface GamingRoom {
  id: string;
  name: string;
  description: string;
  capacity: number;
  games_available: string[];
  equipment: string[];
  is_available: boolean;
  image_url?: string;
}

interface RoomMember {
  id: string;
  user_id: string;
  room_id: string;
  joined_at: string;
  profile?: { full_name: string; avatar_url?: string };
}

interface ChatMessage {
  id: string;
  room_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profile?: { full_name: string; avatar_url?: string };
}

interface GamerProfile {
  id: string;
  user_id: string;
  gamer_tag?: string;
  favorite_games: string[];
  game_preferences: string[];
  skill_level: string;
  bio?: string;
  avatar_url?: string;
}

const gameIcons: Record<string, string> = {
  'Free Fire': '🔥',
  'Free Fire MAX': '🔥',
  'FIFA 24': '⚽',
  'eFootball 2024': '⚽',
  'PUBG Mobile': '🎯',
  'PUBG New State': '🎯'
};

const allGames = ['Free Fire', 'FIFA 24', 'PUBG Mobile', 'Call of Duty', 'Fortnite', 'Valorant', 'League of Legends'];
const skillLevels = ['beginner', 'intermediate', 'advanced', 'pro'];
const gamePreferences = ['Battle Royale', 'Sports', 'FPS', 'MOBA', 'Racing', 'Strategy'];

const GamingPage = () => {
  const { user } = useAuth();
  const [rooms, setRooms] = useState<GamingRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<GamingRoom | null>(null);
  const [roomMembers, setRoomMembers] = useState<RoomMember[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [gamerProfile, setGamerProfile] = useState<GamerProfile | null>(null);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [userMemberships, setUserMemberships] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Profile form state
  const [gamerTag, setGamerTag] = useState("");
  const [favoriteGames, setFavoriteGames] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<string[]>([]);
  const [skillLevel, setSkillLevel] = useState("beginner");
  const [bio, setBio] = useState("");

  useEffect(() => {
    fetchRooms();
    if (user) {
      fetchGamerProfile();
      fetchUserMemberships();
    }
  }, [user]);

  useEffect(() => {
    if (selectedRoom) {
      fetchRoomMembers();
      fetchMessages();
      
      // Subscribe to new messages
      const channel = supabase
        .channel(`room-${selectedRoom.id}`)
        .on('postgres_changes', {
          event: 'INSERT',
          schema: 'public',
          table: 'gaming_room_messages',
          filter: `room_id=eq.${selectedRoom.id}`
        }, (payload) => {
          fetchMessages();
        })
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'gaming_room_members',
          filter: `room_id=eq.${selectedRoom.id}`
        }, () => {
          fetchRoomMembers();
        })
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [selectedRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchRooms = async () => {
    try {
      console.log("[Gaming] Fetching available gaming rooms from Supabase...");
      const { data, error } = await supabase.from('gaming_rooms').select('*').eq('is_available', true);
      
      if (error) {
        console.error("[Gaming] Error fetching rooms:", error);
        toast.error("Failed to load gaming rooms. Please check your connection.");
        setRooms([]);
      } else {
        console.log("[Gaming] Successfully fetched", data?.length || 0, "gaming rooms");
        data?.forEach((room) => {
          console.log(`[Gaming] Room: ${room.name} (${room.capacity} capacity, ${room.games_available?.length || 0} games)`);
        });
        setRooms(data || []);
      }
    } catch (err) {
      console.error("[Gaming] Exception while fetching rooms:", err);
      toast.error("An unexpected error occurred while loading rooms.");
      setRooms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserMemberships = async () => {
    if (!user) {
      console.log("[Gaming] No user logged in, skipping memberships fetch");
      return;
    }
    try {
      console.log("[Gaming] Fetching user gaming room memberships for user:", user.id);
      const { data, error } = await supabase
        .from('gaming_room_members')
        .select('room_id')
        .eq('user_id', user.id);
      
      if (error) {
        console.error("[Gaming] Error fetching memberships:", error);
      } else {
        const membershipIds = data?.map(m => m.room_id) || [];
        console.log("[Gaming] User is a member of", membershipIds.length, "gaming rooms");
        setUserMemberships(membershipIds);
      }
    } catch (err) {
      console.error("[Gaming] Exception fetching user memberships:", err);
    }
  };

  const fetchGamerProfile = async () => {
    if (!user) {
      console.log("[Gaming] No user logged in, skipping profile fetch");
      return;
    }
    try {
      console.log("[Gaming] Fetching gamer profile for user:", user.id);
      const { data, error } = await supabase
        .from('gamer_profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (error) {
        console.error("[Gaming] Error fetching gamer profile:", error);
      } else if (data) {
        console.log("[Gaming] Gamer profile found:", { tag: data.gamer_tag, skill: data.skill_level });
        setGamerProfile(data);
        setGamerTag(data.gamer_tag || "");
        setFavoriteGames(data.favorite_games || []);
        setPreferences(data.game_preferences || []);
        setSkillLevel(data.skill_level || "beginner");
        setBio(data.bio || "");
      } else {
        console.log("[Gaming] No existing gamer profile found, user needs to create one");
      }
    } catch (err) {
      console.error("[Gaming] Exception fetching gamer profile:", err);
    }
  };

  const fetchRoomMembers = async () => {
    if (!selectedRoom) return;
    const { data } = await supabase
      .from('gaming_room_members')
      .select('*, profile:profiles(full_name, avatar_url)')
      .eq('room_id', selectedRoom.id);
    setRoomMembers(data?.map(m => ({ ...m, profile: m.profile as any })) || []);
  };

  const fetchMessages = async () => {
    if (!selectedRoom) return;
    const { data } = await supabase
      .from('gaming_room_messages')
      .select('*')
      .eq('room_id', selectedRoom.id)
      .order('created_at', { ascending: true })
      .limit(100);
    
    // Fetch profiles for messages
    if (data && data.length > 0) {
      const userIds = [...new Set(data.map(m => m.user_id))];
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, full_name, avatar_url')
        .in('user_id', userIds);
      
      const profileMap = new Map(profiles?.map(p => [p.user_id, p]));
      setMessages(data.map(m => ({ ...m, profile: profileMap.get(m.user_id) as any })));
    } else {
      setMessages([]);
    }
  };

  const handleJoinRoom = async (room: GamingRoom) => {
    if (!user) {
      toast.error("Please sign in to join a room");
      return;
    }

    setJoining(true);
    try {
      const { error } = await supabase.from('gaming_room_members').insert({
        room_id: room.id,
        user_id: user.id
      });

      if (error) throw error;
      
      toast.success(`Joined ${room.name}!`);
      setUserMemberships([...userMemberships, room.id]);
      setSelectedRoom(room);
    } catch (error: any) {
      toast.error(error.message || "Failed to join room");
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveRoom = async (roomId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('gaming_room_members')
        .delete()
        .eq('room_id', roomId)
        .eq('user_id', user.id);

      if (error) throw error;
      
      toast.success("Left the room");
      setUserMemberships(userMemberships.filter(id => id !== roomId));
      if (selectedRoom?.id === roomId) {
        setSelectedRoom(null);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to leave room");
    }
  };

  const handleSendMessage = async () => {
    if (!user || !selectedRoom || !newMessage.trim()) return;

    try {
      const { error } = await supabase.from('gaming_room_messages').insert({
        room_id: selectedRoom.id,
        user_id: user.id,
        content: newMessage.trim()
      });

      if (error) throw error;
      setNewMessage("");
    } catch (error: any) {
      toast.error(error.message || "Failed to send message");
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    try {
      const profileData = {
        user_id: user.id,
        gamer_tag: gamerTag,
        favorite_games: favoriteGames,
        game_preferences: preferences,
        skill_level: skillLevel,
        bio
      };

      if (gamerProfile) {
        const { error } = await supabase
          .from('gamer_profiles')
          .update(profileData)
          .eq('user_id', user.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('gamer_profiles')
          .insert(profileData);
        if (error) throw error;
      }

      toast.success("Profile saved!");
      setProfileDialogOpen(false);
      fetchGamerProfile();
    } catch (error: any) {
      toast.error(error.message || "Failed to save profile");
    }
  };

  const getSuggestedRooms = () => {
    if (!gamerProfile || gamerProfile.favorite_games.length === 0) return rooms;
    
    return rooms.sort((a, b) => {
      const aMatch = a.games_available.some(g => gamerProfile.favorite_games.includes(g));
      const bMatch = b.games_available.some(g => gamerProfile.favorite_games.includes(g));
      if (aMatch && !bMatch) return -1;
      if (!aMatch && bMatch) return 1;
      return 0;
    });
  };

  const isMemberOfRoom = (roomId: string) => userMemberships.includes(roomId);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 pt-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold flex items-center gap-3">
              <Gamepad2 className="h-10 w-10 text-primary" />
              Gaming Zone
            </h1>
            <p className="text-muted-foreground mt-2">Join rooms, chat with gamers, and dominate together!</p>
          </div>
          {user && (
            <Button onClick={() => setProfileDialogOpen(true)} variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Gamer Profile
            </Button>
          )}
        </div>

        {gamerProfile && gamerProfile.favorite_games.length > 0 && (
          <Card className="mb-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="py-4">
              <p className="text-sm">
                <Trophy className="inline h-4 w-4 mr-1 text-yellow-500" />
                Based on your preferences, we recommend: <strong>{gamerProfile.favorite_games.join(', ')}</strong>
              </p>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Rooms List */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-xl font-semibold">Gaming Rooms</h2>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading rooms...</div>
            ) : (
              getSuggestedRooms().map(room => (
                <Card 
                  key={room.id} 
                  className={`cursor-pointer transition-all hover:border-primary ${
                    selectedRoom?.id === room.id ? 'border-primary bg-primary/5' : ''
                  }`}
                  onClick={() => isMemberOfRoom(room.id) && setSelectedRoom(room)}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg flex items-center gap-2">
                          {room.games_available[0] && gameIcons[room.games_available[0]]}
                          {room.name}
                        </CardTitle>
                        <CardDescription className="mt-1">{room.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1 mb-3">
                      {room.games_available.map(game => (
                        <Badge key={game} variant="secondary" className="text-xs">
                          {game}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground flex items-center gap-1">
                        <Users className="h-4 w-4" /> {room.capacity} max
                      </span>
                      {isMemberOfRoom(room.id) ? (
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={(e) => { e.stopPropagation(); handleLeaveRoom(room.id); }}
                        >
                          <LogOut className="h-4 w-4 mr-1" /> Leave
                        </Button>
                      ) : (
                        <Button 
                          size="sm" 
                          onClick={(e) => { e.stopPropagation(); handleJoinRoom(room); }}
                          disabled={joining}
                        >
                          <LogIn className="h-4 w-4 mr-1" /> Join
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            {!selectedRoom ? (
              <Card className="h-[600px] flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <MessageCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p className="text-lg">Join a room to start chatting</p>
                  <p className="text-sm">Select a room from the list and click Join</p>
                </div>
              </Card>
            ) : (
              <Card className="h-[600px] flex flex-col">
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {selectedRoom.games_available[0] && gameIcons[selectedRoom.games_available[0]]}
                        {selectedRoom.name}
                      </CardTitle>
                      <CardDescription>
                        {roomMembers.length} members online
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                
                <Tabs defaultValue="chat" className="flex-1 flex flex-col">
                  <TabsList className="mx-4 mt-2">
                    <TabsTrigger value="chat">Chat</TabsTrigger>
                    <TabsTrigger value="members">Members ({roomMembers.length})</TabsTrigger>
                  </TabsList>

                  <TabsContent value="chat" className="flex-1 flex flex-col m-0 p-0">
                    <ScrollArea className="flex-1 p-4">
                      <div className="space-y-4">
                        {messages.length === 0 ? (
                          <p className="text-center text-muted-foreground py-8">
                            No messages yet. Start the conversation!
                          </p>
                        ) : (
                          messages.map(msg => (
                            <div key={msg.id} className={`flex gap-3 ${msg.user_id === user?.id ? 'flex-row-reverse' : ''}`}>
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={msg.profile?.avatar_url} />
                                <AvatarFallback>{msg.profile?.full_name?.[0] || 'G'}</AvatarFallback>
                              </Avatar>
                              <div className={`max-w-[70%] ${msg.user_id === user?.id ? 'text-right' : ''}`}>
                                <p className="text-xs text-muted-foreground mb-1">
                                  {msg.profile?.full_name || 'Gamer'}
                                </p>
                                <div className={`rounded-lg px-3 py-2 ${
                                  msg.user_id === user?.id 
                                    ? 'bg-primary text-primary-foreground' 
                                    : 'bg-muted'
                                }`}>
                                  {msg.content}
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>
                    
                    {isMemberOfRoom(selectedRoom.id) ? (
                      <div className="p-4 border-t">
                        <form onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }} className="flex gap-2">
                          <Input
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            placeholder="Type a message..."
                            className="flex-1"
                          />
                          <Button type="submit" disabled={!newMessage.trim()}>
                            <Send className="h-4 w-4" />
                          </Button>
                        </form>
                      </div>
                    ) : (
                      <div className="p-4 border-t text-center text-muted-foreground">
                        Join this room to send messages
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="members" className="flex-1 m-0 p-4">
                    <ScrollArea className="h-full">
                      <div className="space-y-3">
                        {roomMembers.map(member => (
                          <div key={member.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted">
                            <Avatar>
                              <AvatarImage src={member.profile?.avatar_url} />
                              <AvatarFallback>{member.profile?.full_name?.[0] || 'G'}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-medium">{member.profile?.full_name || 'Gamer'}</p>
                              <p className="text-xs text-muted-foreground">
                                Joined {new Date(member.joined_at).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </TabsContent>
                </Tabs>
              </Card>
            )}
          </div>
        </div>
      </main>
      <Footer />

      {/* Gamer Profile Dialog */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Gamer Profile</DialogTitle>
            <DialogDescription>
              Set up your gaming preferences to get personalized room recommendations
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Gamer Tag</Label>
              <Input
                value={gamerTag}
                onChange={(e) => setGamerTag(e.target.value)}
                placeholder="Your gaming nickname"
              />
            </div>
            <div>
              <Label>Favorite Games</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {allGames.map(game => (
                  <Badge
                    key={game}
                    variant={favoriteGames.includes(game) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      if (favoriteGames.includes(game)) {
                        setFavoriteGames(favoriteGames.filter(g => g !== game));
                      } else {
                        setFavoriteGames([...favoriteGames, game]);
                      }
                    }}
                  >
                    {game}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <Label>Game Preferences</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {gamePreferences.map(pref => (
                  <Badge
                    key={pref}
                    variant={preferences.includes(pref) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      if (preferences.includes(pref)) {
                        setPreferences(preferences.filter(p => p !== pref));
                      } else {
                        setPreferences([...preferences, pref]);
                      }
                    }}
                  >
                    {pref}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <Label>Skill Level</Label>
              <Select value={skillLevel} onValueChange={setSkillLevel}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {skillLevels.map(level => (
                    <SelectItem key={level} value={level} className="capitalize">
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Bio</Label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell others about your gaming style..."
                rows={3}
              />
            </div>
            <Button onClick={handleSaveProfile} className="w-full">
              Save Profile
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default GamingPage;