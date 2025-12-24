import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, BookOpen, Gamepad2 } from "lucide-react";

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

export const RoomsAdmin = () => {
  const [studyRooms, setStudyRooms] = useState<StudyRoom[]>([]);
  const [gamingRooms, setGamingRooms] = useState<GamingRoom[]>([]);
  const [studyDialogOpen, setStudyDialogOpen] = useState(false);
  const [gamingDialogOpen, setGamingDialogOpen] = useState(false);
  const [editingStudyRoom, setEditingStudyRoom] = useState<StudyRoom | null>(null);
  const [editingGamingRoom, setEditingGamingRoom] = useState<GamingRoom | null>(null);

  const [studyForm, setStudyForm] = useState({
    name: "",
    description: "",
    capacity: "10",
    target_year: "All",
    amenities: "",
    image_url: "",
    is_available: true,
  });

  const [gamingForm, setGamingForm] = useState({
    name: "",
    description: "",
    capacity: "8",
    games_available: "",
    equipment: "",
    image_url: "",
    is_available: true,
  });

  const fetchRooms = async () => {
    const [studyRes, gamingRes] = await Promise.all([
      supabase.from("study_rooms").select("*").order("name"),
      supabase.from("gaming_rooms").select("*").order("name"),
    ]);
    if (studyRes.data) setStudyRooms(studyRes.data);
    if (gamingRes.data) setGamingRooms(gamingRes.data);
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Study Room handlers
  const resetStudyForm = () => {
    setStudyForm({ name: "", description: "", capacity: "10", target_year: "All", amenities: "", image_url: "", is_available: true });
    setEditingStudyRoom(null);
  };

  const openCreateStudy = () => { resetStudyForm(); setStudyDialogOpen(true); };

  const openEditStudy = (room: StudyRoom) => {
    setEditingStudyRoom(room);
    setStudyForm({
      name: room.name,
      description: room.description || "",
      capacity: room.capacity.toString(),
      target_year: room.target_year || "All",
      amenities: room.amenities?.join(", ") || "",
      image_url: room.image_url || "",
      is_available: room.is_available,
    });
    setStudyDialogOpen(true);
  };

  const handleSaveStudy = async () => {
    if (!studyForm.name.trim()) { toast.error("Please enter a room name"); return; }
    const roomData = {
      name: studyForm.name.trim(),
      description: studyForm.description.trim() || null,
      capacity: parseInt(studyForm.capacity) || 10,
      target_year: studyForm.target_year || null,
      amenities: studyForm.amenities ? studyForm.amenities.split(",").map(a => a.trim()).filter(Boolean) : null,
      image_url: studyForm.image_url.trim() || null,
      is_available: studyForm.is_available,
    };

    if (editingStudyRoom) {
      const { error } = await supabase.from("study_rooms").update(roomData).eq("id", editingStudyRoom.id);
      if (error) { toast.error("Failed to update room"); return; }
      toast.success("Study room updated");
    } else {
      const { error } = await supabase.from("study_rooms").insert(roomData);
      if (error) { toast.error("Failed to create room"); return; }
      toast.success("Study room created");
    }
    setStudyDialogOpen(false);
    resetStudyForm();
    fetchRooms();
  };

  const handleDeleteStudy = async (id: string) => {
    const { error } = await supabase.from("study_rooms").delete().eq("id", id);
    if (error) { toast.error("Failed to delete room"); return; }
    toast.success("Study room deleted");
    fetchRooms();
  };

  // Gaming Room handlers
  const resetGamingForm = () => {
    setGamingForm({ name: "", description: "", capacity: "8", games_available: "", equipment: "", image_url: "", is_available: true });
    setEditingGamingRoom(null);
  };

  const openCreateGaming = () => { resetGamingForm(); setGamingDialogOpen(true); };

  const openEditGaming = (room: GamingRoom) => {
    setEditingGamingRoom(room);
    setGamingForm({
      name: room.name,
      description: room.description || "",
      capacity: room.capacity.toString(),
      games_available: room.games_available?.join(", ") || "",
      equipment: room.equipment?.join(", ") || "",
      image_url: room.image_url || "",
      is_available: room.is_available,
    });
    setGamingDialogOpen(true);
  };

  const handleSaveGaming = async () => {
    if (!gamingForm.name.trim()) { toast.error("Please enter a room name"); return; }
    const roomData = {
      name: gamingForm.name.trim(),
      description: gamingForm.description.trim() || null,
      capacity: parseInt(gamingForm.capacity) || 8,
      games_available: gamingForm.games_available ? gamingForm.games_available.split(",").map(g => g.trim()).filter(Boolean) : null,
      equipment: gamingForm.equipment ? gamingForm.equipment.split(",").map(e => e.trim()).filter(Boolean) : null,
      image_url: gamingForm.image_url.trim() || null,
      is_available: gamingForm.is_available,
    };

    if (editingGamingRoom) {
      const { error } = await supabase.from("gaming_rooms").update(roomData).eq("id", editingGamingRoom.id);
      if (error) { toast.error("Failed to update room"); return; }
      toast.success("Gaming room updated");
    } else {
      const { error } = await supabase.from("gaming_rooms").insert(roomData);
      if (error) { toast.error("Failed to create room"); return; }
      toast.success("Gaming room created");
    }
    setGamingDialogOpen(false);
    resetGamingForm();
    fetchRooms();
  };

  const handleDeleteGaming = async (id: string) => {
    const { error } = await supabase.from("gaming_rooms").delete().eq("id", id);
    if (error) { toast.error("Failed to delete room"); return; }
    toast.success("Gaming room deleted");
    fetchRooms();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Room Management</CardTitle>
        <CardDescription>Manage study and gaming rooms</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="study">
          <TabsList className="mb-4">
            <TabsTrigger value="study" className="flex items-center gap-2"><BookOpen className="h-4 w-4" />Study Rooms</TabsTrigger>
            <TabsTrigger value="gaming" className="flex items-center gap-2"><Gamepad2 className="h-4 w-4" />Gaming Rooms</TabsTrigger>
          </TabsList>

          <TabsContent value="study">
            <div className="flex justify-end mb-4">
              <Dialog open={studyDialogOpen} onOpenChange={(open) => { setStudyDialogOpen(open); if (!open) resetStudyForm(); }}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateStudy}><Plus className="h-4 w-4 mr-2" />Add Study Room</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingStudyRoom ? "Edit Study Room" : "Create Study Room"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Name *</Label>
                      <Input value={studyForm.name} onChange={(e) => setStudyForm({ ...studyForm, name: e.target.value })} placeholder="Room name" />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea value={studyForm.description} onChange={(e) => setStudyForm({ ...studyForm, description: e.target.value })} placeholder="Description" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Capacity</Label>
                        <Input type="number" value={studyForm.capacity} onChange={(e) => setStudyForm({ ...studyForm, capacity: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Target Year</Label>
                        <select value={studyForm.target_year} onChange={(e) => setStudyForm({ ...studyForm, target_year: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                          <option value="All">All Years</option>
                          <option value="1st Year">1st Year</option>
                          <option value="2nd Year">2nd Year</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Amenities (comma-separated)</Label>
                      <Input value={studyForm.amenities} onChange={(e) => setStudyForm({ ...studyForm, amenities: e.target.value })} placeholder="whiteboard, projector, wifi" />
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input value={studyForm.image_url} onChange={(e) => setStudyForm({ ...studyForm, image_url: e.target.value })} placeholder="https://..." />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="studyAvailable" checked={studyForm.is_available} onChange={(e) => setStudyForm({ ...studyForm, is_available: e.target.checked })} className="rounded border-border" />
                      <Label htmlFor="studyAvailable">Available for booking</Label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setStudyDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSaveStudy}>{editingStudyRoom ? "Update" : "Create"}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studyRooms.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="font-medium">{room.name}</TableCell>
                    <TableCell>{room.capacity}</TableCell>
                    <TableCell>{room.target_year || "All"}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${room.is_available ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                        {room.is_available ? "Available" : "Unavailable"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditStudy(room)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteStudy(room.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {studyRooms.length === 0 && <p className="text-center text-muted-foreground py-8">No study rooms yet</p>}
          </TabsContent>

          <TabsContent value="gaming">
            <div className="flex justify-end mb-4">
              <Dialog open={gamingDialogOpen} onOpenChange={(open) => { setGamingDialogOpen(open); if (!open) resetGamingForm(); }}>
                <DialogTrigger asChild>
                  <Button onClick={openCreateGaming}><Plus className="h-4 w-4 mr-2" />Add Gaming Room</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingGamingRoom ? "Edit Gaming Room" : "Create Gaming Room"}</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Name *</Label>
                      <Input value={gamingForm.name} onChange={(e) => setGamingForm({ ...gamingForm, name: e.target.value })} placeholder="Room name" />
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Textarea value={gamingForm.description} onChange={(e) => setGamingForm({ ...gamingForm, description: e.target.value })} placeholder="Description" />
                    </div>
                    <div className="space-y-2">
                      <Label>Capacity</Label>
                      <Input type="number" value={gamingForm.capacity} onChange={(e) => setGamingForm({ ...gamingForm, capacity: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>Games Available (comma-separated)</Label>
                      <Input value={gamingForm.games_available} onChange={(e) => setGamingForm({ ...gamingForm, games_available: e.target.value })} placeholder="FIFA, Valorant, CS2" />
                    </div>
                    <div className="space-y-2">
                      <Label>Equipment (comma-separated)</Label>
                      <Input value={gamingForm.equipment} onChange={(e) => setGamingForm({ ...gamingForm, equipment: e.target.value })} placeholder="PS5, PC, Monitors" />
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input value={gamingForm.image_url} onChange={(e) => setGamingForm({ ...gamingForm, image_url: e.target.value })} placeholder="https://..." />
                    </div>
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="gamingAvailable" checked={gamingForm.is_available} onChange={(e) => setGamingForm({ ...gamingForm, is_available: e.target.checked })} className="rounded border-border" />
                      <Label htmlFor="gamingAvailable">Available for booking</Label>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setGamingDialogOpen(false)}>Cancel</Button>
                    <Button onClick={handleSaveGaming}>{editingGamingRoom ? "Update" : "Create"}</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Capacity</TableHead>
                  <TableHead>Games</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {gamingRooms.map((room) => (
                  <TableRow key={room.id}>
                    <TableCell className="font-medium">{room.name}</TableCell>
                    <TableCell>{room.capacity}</TableCell>
                    <TableCell>{room.games_available?.slice(0, 2).join(", ") || "-"}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${room.is_available ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}`}>
                        {room.is_available ? "Available" : "Unavailable"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditGaming(room)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteGaming(room.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {gamingRooms.length === 0 && <p className="text-center text-muted-foreground py-8">No gaming rooms yet</p>}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
