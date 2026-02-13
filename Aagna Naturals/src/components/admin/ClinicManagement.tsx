import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Edit, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

const ClinicManagement = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    benefits: "",
    available_days: "",
    available_time: "",
    phone: "",
    email: "",
    address: "",
    media_url: "",
  });

  const { data: services, isLoading } = useQuery({
    queryKey: ["clinic-services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clinic_services")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      benefits: "",
      available_days: "",
      available_time: "",
      phone: "",
      email: "",
      address: "",
      media_url: "",
    });
    setEditingItem(null);
    setUploading(false);
  };

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        // ensure frontend Clinic page .eq("is_active", true) will match
        is_active: true,
      };

      const { error } = await supabase
        .from("clinic_services")
        .insert([payload]);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clinic-services"] });
      toast.success("Clinic service added");
      setDialogOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      console.error(err);
      toast.error("Failed to add clinic service");
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: any) => {
      const { error } = await supabase
        .from("clinic_services")
        .update(data)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clinic-services"] });
      toast.success("Clinic service updated");
      setDialogOpen(false);
      resetForm();
    },
    onError: (err: any) => {
      console.error(err);
      toast.error("Failed to update clinic service");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("clinic_services")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clinic-services"] });
      toast.success("Clinic service deleted");
    },
    onError: (err: any) => {
      console.error(err);
      toast.error("Failed to delete clinic service");
    },
  });

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description || "",
      benefits: item.benefits || "",
      available_days: item.available_days || "",
      available_time: item.available_time || "",
      phone: item.phone || "",
      email: item.email || "",
      address: item.address || "",
      media_url: item.media_url || "",
    });
    setDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // optional: block submit if upload in progress
    if (uploading) {
      toast.message("Please wait, file is still uploading...");
      return;
    }

    console.log("SUBMIT FORMDATA:", formData);

    if (editingItem) {
      updateMutation.mutate({ id: editingItem.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between w-full">
          <CardTitle className="text-xl font-semibold">
            Clinic Management
          </CardTitle>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Treatment
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingItem ? "Edit Treatment" : "Add Treatment"}
                </DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label>Treatment Name *</Label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Description *</Label>
                  <Textarea
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Benefits</Label>
                  <Textarea
                    value={formData.benefits}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        benefits: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Available Days *</Label>
                  <Input
                    required
                    placeholder="Eg: Monday - Friday"
                    value={formData.available_days}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        available_days: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Available Time *</Label>
                  <Input
                    required
                    placeholder="Eg: 9.00 AM - 5.00 PM"
                    value={formData.available_time}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        available_time: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Phone *</Label>
                  <Input
                    required
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Email</Label>
                  <Input
                    value={formData.email}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Address *</Label>
                  <Textarea
                    required
                    value={formData.address}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                  />
                </div>

                <div>
                  <Label>Upload Image / Video</Label>
                  <Input
                    type="file"
                    accept="image/*,video/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;

                      try {
                        setUploading(true);

                        const ext = file.name.split(".").pop();
                        const fileName = `${Date.now()}.${ext}`;
                        const filePath = `clinic/${fileName}`;

                        const { error: uploadError } = await supabase.storage
                          .from("clinic-media")
                          .upload(filePath, file);

                        if (uploadError) {
                          console.error(uploadError);
                          toast.error("Upload failed");
                          setUploading(false);
                          return;
                        }

                        const { data } = supabase.storage
                          .from("clinic-media")
                          .getPublicUrl(filePath);

                        const publicUrl = data.publicUrl;

                        console.log("PUBLIC URL FROM SUPABASE:", publicUrl);

                        setFormData((prev) => ({
                          ...prev,
                          media_url: publicUrl,
                        }));

                        toast.success("Uploaded successfully");
                      } catch (err) {
                        console.error(err);
                        toast.error("Upload failed");
                      } finally {
                        setUploading(false);
                      }
                    }}
                  />
                  {uploading && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Uploading...
                    </p>
                  )}
                  {formData.media_url && (
                    <p className="mt-1 text-xs text-muted-foreground break-all">
                      Saved URL: {formData.media_url}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full flex items-center justify-center"
                  disabled={
                    uploading ||
                    createMutation.isPending ||
                    updateMutation.isPending
                  }
                >
                  {(createMutation.isPending ||
                    updateMutation.isPending ||
                    uploading) && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}

                  {editingItem ? "Update Treatment" : "Create Treatment"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>

      <CardContent>
        {!isLoading && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Media</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Days</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {services?.map((item: any) => (
                <TableRow key={item.id}>
                  <TableCell>
                    {item.media_url ? (
                      item.media_url.toLowerCase().includes(".mp4") ? (
                        <video
                          src={item.media_url}
                          className="w-20 h-20 rounded"
                          controls
                        />
                      ) : (
                        <img
                          src={item.media_url}
                          className="w-20 h-20 object-cover rounded"
                          alt={item.name}
                        />
                      )
                    ) : (
                      <div className="w-20 h-20 bg-gray-200 rounded flex items-center justify-center text-xs">
                        No Media
                      </div>
                    )}
                  </TableCell>

                  <TableCell>{item.name}</TableCell>
                  <TableCell>{item.available_days || "-"}</TableCell>
                  <TableCell>{item.available_time || "-"}</TableCell>
                  <TableCell>{item.phone || "-"}</TableCell>

                  <TableCell className="text-right space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(item)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>

                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => deleteMutation.mutate(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};

export default ClinicManagement;
