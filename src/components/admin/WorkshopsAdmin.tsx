import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { format } from "date-fns";
import { Plus, Pencil, Trash2 } from "lucide-react";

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
  is_published: boolean;
  image_url: string | null;
}

export const WorkshopsAdmin = () => {
  const [workshops, setWorkshops] = useState<Workshop[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingWorkshop, setEditingWorkshop] = useState<Workshop | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "AI",
    target_year: "All",
    instructor: "",
    date: "",
    end_date: "",
    time: "",
    location: "",
    max_participants: "",
    is_published: true,
    image_url: "",
  });

  const fetchWorkshops = async () => {
    const { data, error } = await supabase
      .from("workshops")
      .select("*")
      .order("date", { ascending: true });
    if (!error && data) setWorkshops(data);
  };

  useEffect(() => {
    fetchWorkshops();
  }, []);

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      category: "AI",
      target_year: "All",
      instructor: "",
      date: "",
      end_date: "",
      time: "",
      location: "",
      max_participants: "",
      is_published: true,
      image_url: "",
    });
    setEditingWorkshop(null);
  };

  const openCreate = () => {
    resetForm();
    setDialogOpen(true);
  };

  const openEdit = (workshop: Workshop) => {
    setEditingWorkshop(workshop);
    setForm({
      title: workshop.title,
      description: workshop.description || "",
      category: workshop.category,
      target_year: workshop.target_year || "All",
      instructor: workshop.instructor || "",
      date: workshop.date.split("T")[0],
      end_date: workshop.end_date ? workshop.end_date.split("T")[0] : "",
      time: workshop.time || "",
      location: workshop.location || "",
      max_participants: workshop.max_participants?.toString() || "",
      is_published: workshop.is_published,
      image_url: workshop.image_url || "",
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.date || !form.category) {
      toast.error("Please fill in required fields");
      return;
    }

    const workshopData = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      category: form.category,
      target_year: form.target_year || null,
      instructor: form.instructor.trim() || null,
      date: form.date,
      end_date: form.end_date || null,
      time: form.time || null,
      location: form.location.trim() || null,
      max_participants: form.max_participants ? parseInt(form.max_participants) : null,
      is_published: form.is_published,
      image_url: form.image_url.trim() || null,
    };

    if (editingWorkshop) {
      const { error } = await supabase
        .from("workshops")
        .update(workshopData)
        .eq("id", editingWorkshop.id);
      if (error) {
        toast.error("Failed to update workshop");
        return;
      }
      toast.success("Workshop updated");
    } else {
      const { error } = await supabase.from("workshops").insert(workshopData);
      if (error) {
        toast.error("Failed to create workshop");
        return;
      }
      toast.success("Workshop created");
    }

    setDialogOpen(false);
    resetForm();
    fetchWorkshops();
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("workshops").delete().eq("id", id);
    if (error) {
      toast.error("Failed to delete workshop");
      return;
    }
    toast.success("Workshop deleted");
    fetchWorkshops();
  };

  const handleTogglePublish = async (workshop: Workshop) => {
    const { error } = await supabase
      .from("workshops")
      .update({ is_published: !workshop.is_published })
      .eq("id", workshop.id);
    if (error) {
      toast.error("Failed to update workshop");
      return;
    }
    toast.success(workshop.is_published ? "Workshop unpublished" : "Workshop published");
    fetchWorkshops();
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Workshop Management</CardTitle>
          <CardDescription>Create and manage skill workshops</CardDescription>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button onClick={openCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Create Workshop
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingWorkshop ? "Edit Workshop" : "Create Workshop"}</DialogTitle>
              <DialogDescription>
                {editingWorkshop ? "Update workshop details" : "Add a new workshop"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Title *</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Workshop title" />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Workshop description" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                    <option value="AI">AI</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Career Advice">Career Advice</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Target Year</Label>
                  <select value={form.target_year} onChange={(e) => setForm({ ...form, target_year: e.target.value })} className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm">
                    <option value="All">All Years</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Instructor</Label>
                <Input value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} placeholder="Instructor name" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date *</Label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} min={form.date} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Time</Label>
                  <Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Max Participants</Label>
                  <Input type="number" value={form.max_participants} onChange={(e) => setForm({ ...form, max_participants: e.target.value })} placeholder="Leave empty for unlimited" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Room or venue" />
              </div>
              <div className="space-y-2">
                <Label>Image URL</Label>
                <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="workshopPublished" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} className="rounded border-border" />
                <Label htmlFor="workshopPublished">Publish immediately</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>{editingWorkshop ? "Update" : "Create"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Target</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workshops.map((workshop) => (
              <TableRow key={workshop.id}>
                <TableCell className="font-medium">{workshop.title}</TableCell>
                <TableCell>{workshop.category}</TableCell>
                <TableCell>{format(new Date(workshop.date), "MMM d, yyyy")}</TableCell>
                <TableCell>{workshop.target_year || "All"}</TableCell>
                <TableCell>
                  <span onClick={() => handleTogglePublish(workshop)} className={`px-2 py-1 rounded-full text-xs cursor-pointer ${workshop.is_published ? "bg-green-500/20 text-green-400" : "bg-yellow-500/20 text-yellow-400"}`}>
                    {workshop.is_published ? "Published" : "Draft"}
                  </span>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(workshop)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(workshop.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {workshops.length === 0 && <p className="text-center text-muted-foreground py-8">No workshops yet</p>}
      </CardContent>
    </Card>
  );
};
