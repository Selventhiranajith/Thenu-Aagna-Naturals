import { useState } from "react";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Loader2,
  Trash2,
  Edit,
  ImageIcon,
  Video,
  Headphones,
} from "lucide-react";
import { toast } from "sonner";

type MediaItem = {
  type: "image" | "video" | "audio";
  url: string;
};

// ----------------- CATEGORY SETUP -----------------
const BLOG_CATEGORIES = [
  "Ayurveda Basic",
  "Diet and Nutrition",
  "Herbs and medicine",
  "Disease and Tretment",
  "Healthy lifestyle",
  "Products reviews",
] as const;

type BlogCategory = (typeof BLOG_CATEGORIES)[number];

type Blog = {
  id: string;
  title: string;
  content: string;
  excerpt: string | null;
  media: MediaItem[] | null;
  is_published: boolean;
  created_at: string;
  author_id: string;
  category?: BlogCategory | null;
};

export const BlogsManagement = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  // ─────────────────────────────
  // CREATE BLOG STATE (TOP CARD)
  // ─────────────────────────────
  const [cTitle, setCTitle] = useState("");
  const [cContent, setCContent] = useState("");
  const [cPublish, setCPublish] = useState(true);
  const [cNewFiles, setCNewFiles] = useState<File[]>([]);
  const [cCategory, setCCategory] = useState<BlogCategory>("Ayurveda Basic");

  const resetCreateForm = () => {
    setCTitle("");
    setCContent("");
    setCPublish(true);
    setCNewFiles([]);
    setCCategory("Ayurveda Basic");
  };

  // ─────────────────────────────
  // INLINE EDIT STATE (CARD)
  // ─────────────────────────────
  const [editingId, setEditingId] = useState<string | null>(null);
  const [eTitle, setETitle] = useState("");
  const [eContent, setEContent] = useState("");
  const [ePublish, setEPublish] = useState(true);
  const [eExistingMedia, setEExistingMedia] = useState<MediaItem[]>([]);
  const [eNewFiles, setENewFiles] = useState<File[]>([]);
  const [eCategory, setECategory] = useState<BlogCategory>("Ayurveda Basic");

  const resetEditForm = () => {
    setEditingId(null);
    setETitle("");
    setEContent("");
    setEPublish(true);
    setEExistingMedia([]);
    setENewFiles([]);
    setECategory("Ayurveda Basic");
  };

  // ─────────────────────────────
  // FETCH BLOGS
  // ─────────────────────────────
  const { data: blogs, isLoading } = useQuery<Blog[]>({
    queryKey: ["admin-blogs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      return (data || []).map((b: any) => {
        let media: MediaItem[] = [];
        try {
          if (Array.isArray(b.media)) media = b.media;
          else if (typeof b.media === "string") media = JSON.parse(b.media);
        } catch {
          media = [];
        }

        return {
          ...b,
          media,
          category: (b.category as BlogCategory) || "Ayurveda Basic",
        } as Blog;
      });
    },
    enabled: !!user,
  });

  // ─────────────────────────────
  // UPLOAD FILES (USED BY BOTH)
  // ─────────────────────────────
  const uploadFiles = async (files: File[]): Promise<MediaItem[]> => {
    if (!files.length) return [];
    const uploaded: MediaItem[] = [];

    for (const file of files) {
      const ext = file.name.split(".").pop();
      const path = `${user?.id}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${ext}`;

      const { error } = await supabase.storage
        .from("blog-media")
        .upload(path, file);

      if (error) throw error;

      const { data } = supabase.storage.from("blog-media").getPublicUrl(path);

      let type: MediaItem["type"] = "image";
      if (file.type.startsWith("video/")) type = "video";
      if (file.type.startsWith("audio/")) type = "audio";

      uploaded.push({ type, url: data.publicUrl });
    }
    return uploaded;
  };

  // ─────────────────────────────
  // CREATE BLOG MUTATION
  // ─────────────────────────────
  const createBlogMutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Not authenticated");
      if (!cContent.trim()) throw new Error("Content required");

      const uploaded = await uploadFiles(cNewFiles);

      const payload = {
        title: cTitle || cContent.slice(0, 60),
        content: cContent,
        excerpt:
          cContent.length > 150 ? cContent.slice(0, 150) + "..." : cContent,
        media: uploaded,
        author_id: user.id,
        is_published: cPublish,
        category: cCategory,
      };

      const { error } = await supabase.from("blogs").insert(payload);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Blog created");
      resetCreateForm();
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
    },
    onError: (err: any) =>
      toast.error(err?.message || "Failed to create blog"),
  });

  // ─────────────────────────────
  // UPDATE BLOG MUTATION (INLINE)
  // ─────────────────────────────
  const updateBlogMutation = useMutation({
    mutationFn: async () => {
      if (!editingId) throw new Error("No blog selected");

      const uploaded = await uploadFiles(eNewFiles);
      const finalMedia = [...eExistingMedia, ...uploaded];

      const payload = {
        title: eTitle,
        content: eContent,
        excerpt:
          eContent.length > 150 ? eContent.slice(0, 150) + "..." : eContent,
        media: finalMedia,
        is_published: ePublish,
        category: eCategory,
      };

      const { error } = await supabase
        .from("blogs")
        .update(payload)
        .eq("id", editingId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Blog updated");
      resetEditForm();
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
    },
    onError: (err: any) =>
      toast.error(err?.message || "Failed to update blog"),
  });

  // ─────────────────────────────
  // DELETE BLOG
  // ─────────────────────────────
  const deleteBlogMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("blogs").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Deleted");
      queryClient.invalidateQueries({ queryKey: ["admin-blogs"] });
    },
    onError: () => toast.error("Failed to delete blog"),
  });

  // ─────────────────────────────
  // HANDLERS
  // ─────────────────────────────

  // create card file change
  const handleCreateFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []) as File[];
    setCNewFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  };

  // inline edit start
  const handleEdit = (blog: Blog) => {
    setEditingId(blog.id);
    setETitle(blog.title);
    setEContent(blog.content);
    setEPublish(blog.is_published);
    setEExistingMedia(blog.media || []);
    setENewFiles([]);
    setECategory(blog.category || "Ayurveda Basic");
  };

  const handleEditFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []) as File[];
    setENewFiles((prev) => [...prev, ...files]);
    e.target.value = "";
  };

  const handleRemoveEditExistingMedia = (index: number) => {
    setEExistingMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveEditNewFile = (index: number) => {
    setENewFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const isSubmitting =
    createBlogMutation.isPending || updateBlogMutation.isPending;

  // ─────────────────────────────
  // LOADER
  // ─────────────────────────────
  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // ─────────────────────────────
  // RENDER
  // ─────────────────────────────
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* CREATE FORM (ONLY CREATE, NEVER EDIT) */}
      <Card>
        <CardHeader>
          <CardTitle>Create Blog</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createBlogMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <Label>Title</Label>
              <Input
                value={cTitle}
                 placeholder="Enter an engaging blog title..."
                onChange={(e) => setCTitle(e.target.value)}
              />
            </div>

            {/* Category */}
            <div>
              <Label>Category</Label>
              <select
                value={cCategory}
                onChange={(e) =>
                  setCCategory(e.target.value as BlogCategory)
                }
                className="mt-1 block w-full rounded-md border px-3 py-2 text-sm"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label>Content</Label>
              <Textarea
                rows={5}
                value={cContent}
                   placeholder="Write your blog content here..."
                onChange={(e) => setCContent(e.target.value)}
              />
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={cPublish}
                onCheckedChange={setCPublish}
              />
              <Label>Publish</Label>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() =>
                document.getElementById("create-blog-media")?.click()
              }
              className="flex items-center gap-2"
            >
              <ImageIcon className="h-4 w-4" />
              <Video className="h-4 w-4" />
              <Headphones className="h-4 w-4" />
              Add Media
            </Button>

            <input
              id="create-blog-media"
              type="file"
              multiple
              className="hidden"
              accept="image/*,video/*,audio/*"
              onChange={handleCreateFileChange}
            />

            {/* PREVIEW NEW FILES (CREATE) */}
            {cNewFiles.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-2">
                {cNewFiles.map((file, idx) => (
                  <div
                    key={idx}
                    className="relative border rounded p-1 max-w-[120px]"
                  >
                    {file.type.startsWith("image/") && (
                      <img
                        src={URL.createObjectURL(file)}
                        className="h-20 w-full object-cover rounded"
                      />
                    )}
                    {file.type.startsWith("video/") && (
                      <video
                        src={URL.createObjectURL(file)}
                        className="h-20 w-full rounded"
                        controls
                      />
                    )}
                    {file.type.startsWith("audio/") && (
                      <audio controls className="w-full">
                        <source src={URL.createObjectURL(file)} />
                      </audio>
                    )}

                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute -top-2 -right-2 h-6 w-6"
                      onClick={() =>
                        setCNewFiles((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <Button disabled={createBlogMutation.isPending}>
                {createBlogMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Post
              </Button>
              {cTitle || cContent || cNewFiles.length > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetCreateForm}
                >
                  Clear
                </Button>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* BLOG FEED WITH INLINE EDIT */}
      <div className="space-y-4">
        {blogs && blogs.length > 0 ? (
          blogs.map((blog) => {
            const media = blog.media || [];
            const images = media.filter((m) => m.type === "image");
            const videos = media.filter((m) => m.type === "video");
            const audios = media.filter((m) => m.type === "audio");

            const isEditing = editingId === blog.id;

            return (
              <Card key={blog.id} className="shadow-sm">
                <CardHeader className="flex justify-between gap-4">
                  <div className="flex-1">
                    {isEditing ? (
                      <>
                        <Label>Title</Label>
                        <Input
                          value={eTitle}
                          onChange={(e) => setETitle(e.target.value)}
                        />

                        {/* Category in edit */}
                        <div className="mt-2">
                          <Label>Category</Label>
                          <select
                            value={eCategory}
                            onChange={(e) =>
                              setECategory(e.target.value as BlogCategory)
                            }
                            className="mt-1 block w-full rounded-md border px-3 py-2 text-sm"
                          >
                            {BLOG_CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="mt-2 flex items-center gap-2">
                          <Switch
                            checked={ePublish}
                            onCheckedChange={setEPublish}
                          />
                          <Label>Publish</Label>
                        </div>
                      </>
                    ) : (
                      <>
                        <CardTitle className="text-base">
                          {blog.title}
                        </CardTitle>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <p>
                            {new Date(blog.created_at).toLocaleString()}
                            {blog.is_published
                              ? " • Published"
                              : " • Draft"}
                          </p>
                          <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                            {blog.category || "Ayurveda Basic"}
                          </span>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button
                          size="sm"
                          onClick={() => updateBlogMutation.mutate()}
                          disabled={updateBlogMutation.isPending}
                        >
                          {updateBlogMutation.isPending && (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          )}
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={resetEditForm}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(blog)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() =>
                            deleteBlogMutation.mutate(blog.id)
                          }
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-3">
                  {isEditing ? (
                    <>
                      <Label>Content</Label>
                      <Textarea
                        rows={5}
                        value={eContent}
                        onChange={(e) => setEContent(e.target.value)}
                      />

                      {/* EXISTING MEDIA */}
                      {eExistingMedia.length > 0 && (
                        <div className="flex flex-wrap gap-3 mt-2">
                          {eExistingMedia.map((m, idx) => (
                            <div
                              key={idx}
                              className="relative border p-1 rounded max-w-[120px]"
                            >
                              {m.type === "image" && (
                                <img
                                  src={m.url}
                                  className="h-20 w-full object-cover rounded"
                                />
                              )}
                              {m.type === "video" && (
                                <video
                                  src={m.url}
                                  className="h-20 w-full rounded"
                                  controls
                                />
                              )}
                              {m.type === "audio" && (
                                <audio
                                  controls
                                  className="w-full"
                                >
                                  <source src={m.url} />
                                </audio>
                              )}

                              <Button
                                size="icon"
                                variant="destructive"
                                className="absolute -top-2 -right-2 h-6 w-6"
                                onClick={() =>
                                  handleRemoveEditExistingMedia(idx)
                                }
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* ADD MEDIA (EDIT) */}
                      <Button
                        variant="outline"
                        className="mt-2"
                        onClick={() =>
                          document
                            .getElementById(
                              `edit-blog-media-${blog.id}`
                            )
                            ?.click()
                        }
                      >
                        Add Media
                      </Button>

                      <input
                        id={`edit-blog-media-${blog.id}`}
                        type="file"
                        multiple
                        className="hidden"
                        accept="image/*,video/*,audio/*"
                        onChange={handleEditFileChange}
                      />

                      {/* NEW FILES (EDIT) */}
                      {eNewFiles.length > 0 && (
                        <div className="flex flex-wrap gap-3 mt-2">
                          {eNewFiles.map((file, idx) => (
                            <div
                              key={idx}
                              className="relative border rounded p-1 max-w-[120px]"
                            >
                              {file.type.startsWith("image/") && (
                                <img
                                  src={URL.createObjectURL(file)}
                                  className="h-20 w-full object-cover rounded"
                                />
                              )}
                              {file.type.startsWith("video/") && (
                                <video
                                  src={URL.createObjectURL(file)}
                                  className="h-20 w-full rounded"
                                  controls
                                />
                              )}
                              {file.type.startsWith("audio/") && (
                                <audio
                                  controls
                                  className="w-full"
                                >
                                  <source
                                    src={URL.createObjectURL(file)}
                                  />
                                </audio>
                              )}

                              <Button
                                size="icon"
                                variant="destructive"
                                className="absolute -top-2 -right-2 h-6 w-6"
                                onClick={() =>
                                  handleRemoveEditNewFile(idx)
                                }
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="text-sm whitespace-pre-wrap">
                        {blog.content}
                      </p>

                      {images.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {images.slice(0, 4).map((img, idx) => (
                            <img
                              key={idx}
                              src={img.url}
                              className="w-full h-40 object-cover rounded"
                            />
                          ))}
                        </div>
                      )}

                      {videos[0] && (
                        <video
                          src={videos[0].url}
                          controls
                          className="w-full max-h-64 rounded"
                        />
                      )}

                      {audios[0] && (
                        <audio controls className="w-full">
                          <source src={audios[0].url} />
                        </audio>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            );
          })
        ) : (
          <p className="text-center text-muted-foreground">
            No blog posts yet.
          </p>
        )}
      </div>
    </div>
  );
};
