import { imageTypes } from "@/lib/imageUpload";
import React, { useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  BlogInput,
  BlogPost,
  createBlogPost,
  deleteBlogPost,
  fetchAllBlogsAdmin,
  updateBlogPost,
  uploadBlogImages,
} from "@/lib/blogsApi";
import {
  BookOpen,
  Calendar,
  Clock,
  Edit,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Link2,
  Loader2,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";

const SUGGESTED_CATEGORIES = [
  "Gemology & Origins",
  "Rare Gems",
  "Buyer's Guide",
  "Collector's Corner",
  "Care & Maintenance",
];

const emptyForm: BlogInput = {
  title: "",
  category: "Gemology & Origins",
  date: "",
  readTime: "5 min read",
  excerpt: "",
  content: "",
  images: [],
  isPublished: true,
};

export default function AdminBlogs() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [form, setForm] = useState<BlogInput>(emptyForm);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploading, setUploading] = useState(false);

  const { data: blogs = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin", "blogs"],
    queryFn: fetchAllBlogsAdmin,
    retry: false,
  });

  const invalidateBlogs = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "blogs"] });
    queryClient.invalidateQueries({ queryKey: ["public", "blogs"] });
  };

  const createMutation = useMutation({
    mutationFn: createBlogPost,
    onSuccess: () => {
      toast({ title: "Blog created successfully" });
      setIsModalOpen(false);
      invalidateBlogs();
    },
    onError: (err: any) => {
      toast({ title: "Failed to create blog", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<BlogInput> }) => updateBlogPost(id, data),
    onSuccess: () => {
      toast({ title: "Blog updated successfully" });
      setIsModalOpen(false);
      invalidateBlogs();
    },
    onError: (err: any) => {
      toast({ title: "Failed to update blog", description: err.message, variant: "destructive" });
    },
  });

  const togglePublishMutation = useMutation({
    mutationFn: ({ id, isPublished }: { id: string; isPublished: boolean }) =>
      updateBlogPost(id, { isPublished }),
    onSuccess: (updated) => {
      toast({
        title: updated.isPublished ? "Blog published" : "Blog moved to drafts",
      });
      invalidateBlogs();
    },
    onError: (err: any) => {
      toast({ title: "Action failed", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteBlogPost,
    onSuccess: () => {
      toast({ title: "Blog deleted" });
      setDeleteTarget(null);
      invalidateBlogs();
    },
    onError: (err: any) => {
      toast({ title: "Delete failed", description: err.message, variant: "destructive" });
    },
  });

  const openCreateModal = () => {
    setEditingId(null);
    const today = new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    setForm({ ...emptyForm, date: today });
    setImageUrlInput("");
    setIsModalOpen(true);
  };

  const openEditModal = (blog: BlogPost) => {
    setEditingId(blog.id);
    setForm({
      title: blog.title,
      slug: blog.slug,
      category: blog.category,
      date: blog.date,
      readTime: blog.readTime,
      excerpt: blog.excerpt,
      content: blog.content || "",
      images: Array.isArray(blog.images) ? blog.images : [],
      isPublished: blog.isPublished,
    });
    setImageUrlInput("");
    setIsModalOpen(true);
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;

    setUploading(true);
    try {
      const urls = await uploadBlogImages(files);
      setForm((f) => ({ ...f, images: [...f.images, ...urls] }));
      toast({ title: `${urls.length} image${urls.length > 1 ? "s" : ""} uploaded` });
    } catch (err: any) {
      toast({
        title: "Image upload failed",
        description: err?.message || "You can also paste an image URL below.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    setForm((f) => ({ ...f, images: [...f.images, url] }));
    setImageUrlInput("");
  };

  const removeImageAt = (index: number) => {
    setForm((f) => ({
      ...f,
      images: f.images.filter((_, i) => i !== index),
    }));
  };

  const setAsCoverImage = (index: number) => {
    if (index === 0) return;
    setForm((f) => {
      const next = [...f.images];
      const [chosen] = next.splice(index, 1);
      next.unshift(chosen);
      return { ...f, images: next };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.category.trim() || !form.excerpt.trim()) {
      toast({
        title: "Missing required fields",
        description: "Please fill in the title, category, and summary excerpt.",
        variant: "destructive",
      });
      return;
    }

    if (editingId) {
      updateMutation.mutate({ id: editingId, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const filteredBlogs = blogs.filter((b) => {
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "published" && b.isPublished) ||
      (statusFilter === "draft" && !b.isPublished);
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q) ||
      b.excerpt.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Blogs Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            Create, edit, publish, and manage multi-image articles for The Gemstone Journal.
          </p>
        </div>
        <Button onClick={openCreateModal} className="bg-amber-600 hover:bg-amber-700 text-white">
          <Plus className="h-4 w-4 mr-2" /> New Blog Post
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input
            placeholder="Search blogs by title or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-slate-200"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "published", "draft"] as const).map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={statusFilter === status ? "default" : "outline"}
              onClick={() => setStatusFilter(status)}
              className={
                statusFilter === status
                  ? "bg-amber-600 hover:bg-amber-700 text-white capitalize"
                  : "border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 capitalize"
              }
            >
              {status}
            </Button>
          ))}
        </div>
      </div>

      {/* Blog List */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {Array(4)
            .fill(0)
            .map((_, i) => (
              <Skeleton key={i} className="h-64 bg-slate-900 rounded-lg" />
            ))}
        </div>
      ) : isError ? (
        <Card className="bg-slate-900 border-red-900/50">
          <CardContent className="py-12 text-center text-slate-300 space-y-3">
            <BookOpen className="h-10 w-10 mx-auto text-red-400" />
            <p className="font-medium text-slate-100">Unable to load blogs from the backend server</p>
            <p className="text-sm text-slate-400 max-w-lg mx-auto">
              {(error as any)?.message || "The /api/blogs/all endpoint returned an error."} Please make sure the updated backend server (with the new Blogs routes) is deployed and running.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => refetch()}
              className="border-slate-700 text-slate-200 hover:bg-slate-800"
            >
              Retry
            </Button>
          </CardContent>
        </Card>
      ) : filteredBlogs.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800">
          <CardContent className="py-16 text-center text-slate-400">
            <BookOpen className="h-10 w-10 mx-auto mb-3 text-slate-600" />
            <p className="font-medium text-slate-200">No blog posts found</p>
            <p className="text-sm text-slate-500 mt-1">
              Click "New Blog Post" to write and publish your first journal article.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filteredBlogs.map((blog) => {
            const coverImage = blog.images?.[0];
            const extraCount = Math.max(0, (blog.images?.length || 0) - 1);

            return (
              <Card
                key={blog.id}
                className="bg-slate-900 border-slate-800 overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/9] bg-slate-950 overflow-hidden">
                    {coverImage ? (
                      <img
                        src={coverImage}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-600">
                        <ImageIcon className="h-10 w-10 mb-2" />
                        <span className="text-xs">No images added</span>
                      </div>
                    )}
                    <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                      <Badge className="bg-emerald-900/90 text-emerald-100 border-emerald-700/50">
                        {blog.category}
                      </Badge>
                      <Badge
                        variant={blog.isPublished ? "default" : "secondary"}
                        className={
                          blog.isPublished
                            ? "bg-amber-600/95 text-white"
                            : "bg-slate-800/95 text-slate-300"
                        }
                      >
                        {blog.isPublished ? "Published" : "Draft"}
                      </Badge>
                    </div>
                    {extraCount > 0 && (
                      <div className="absolute bottom-3 right-3 bg-black/75 text-white text-xs px-2.5 py-1 rounded-full flex items-center gap-1">
                        <ImageIcon className="h-3 w-3" />+{extraCount} more image{extraCount > 1 ? "s" : ""}
                      </div>
                    )}
                  </div>

                  <CardContent className="p-5">
                    <div className="flex items-center gap-4 text-xs text-slate-400 mb-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {blog.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {blog.readTime}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-slate-100 mb-2 line-clamp-2">
                      {blog.title}
                    </h3>
                    <p className="text-sm text-slate-400 line-clamp-3">{blog.excerpt}</p>
                  </CardContent>
                </div>

                <div className="px-5 pb-5 pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={togglePublishMutation.isPending}
                    onClick={() =>
                      togglePublishMutation.mutate({
                        id: blog.id,
                        isPublished: !blog.isPublished,
                      })
                    }
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    {blog.isPublished ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5 mr-1.5" /> Unpublish
                      </>
                    ) : (
                      <>
                        <Eye className="h-3.5 w-3.5 mr-1.5 text-amber-400" /> Publish
                      </>
                    )}
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => openEditModal(blog)}
                      className="border-slate-700 text-slate-200 hover:bg-slate-800"
                    >
                      <Edit className="h-3.5 w-3.5 mr-1.5" /> Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => setDeleteTarget(blog)}
                      className="border-red-900/50 text-red-400 hover:bg-red-950/50 hover:text-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-slate-100 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Blog Post" : "Create New Blog Post"}</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 pt-2">
            <div className="space-y-2">
              <Label>Blog Title *</Label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="e.g. Ceylon Sapphires: Why Sri Lankan Gems are the World's Most Coveted"
                className="bg-slate-950 border-slate-800"
              />
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Category *</Label>
                <Input
                  required
                  list="blog-category-suggestions"
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  placeholder="Gemology & Origins"
                  className="bg-slate-950 border-slate-800"
                />
                <datalist id="blog-category-suggestions">
                  {SUGGESTED_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-2">
                <Label>Display Date</Label>
                <Input
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                  placeholder="December 6, 2026"
                  className="bg-slate-950 border-slate-800"
                />
              </div>
              <div className="space-y-2">
                <Label>Read Time</Label>
                <Input
                  value={form.readTime}
                  onChange={(e) => setForm((f) => ({ ...f, readTime: e.target.value }))}
                  placeholder="5 min read"
                  className="bg-slate-950 border-slate-800"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Short Summary / Excerpt *</Label>
              <Textarea
                required
                rows={2}
                value={form.excerpt}
                onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                placeholder="A brief introduction displayed on the blog card..."
                className="bg-slate-950 border-slate-800"
              />
            </div>

            <div className="space-y-2">
              <Label>Full Article Content</Label>
              <Textarea
                rows={5}
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                placeholder="Write the full gemstone story, care guide, or collector insights here..."
                className="bg-slate-950 border-slate-800"
              />
            </div>

            {/* Multiple Images Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Blog Images (Multiple images supported)</Label>
                <span className="text-xs text-slate-400">
                  {form.images.length} image{form.images.length === 1 ? "" : "s"} added
                </span>
              </div>

              {form.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {form.images.map((url, idx) => (
                    <div
                      key={`${url}-${idx}`}
                      className="relative group rounded-md overflow-hidden border border-slate-700 bg-slate-950 aspect-video"
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                      {idx === 0 && (
                        <span className="absolute top-1.5 left-1.5 bg-amber-600 text-white text-[10px] font-semibold px-2 py-0.5 rounded">
                          Cover
                        </span>
                      )}
                      <div className="absolute top-1.5 right-1.5 flex gap-1">
                        {idx > 0 && (
                          <button
                            type="button"
                            title="Set as cover image"
                            onClick={() => setAsCoverImage(idx)}
                            className="bg-slate-900/85 hover:bg-amber-600 text-white rounded-full p-1 transition-colors"
                          >
                            <Star className="h-3 w-3" />
                          </button>
                        )}
                        <button
                          type="button"
                          title="Remove image"
                          onClick={() => removeImageAt(idx)}
                          className="bg-red-600/90 hover:bg-red-700 text-white rounded-full p-1 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2">
                <Label
                  htmlFor="blog-multi-image-upload"
                  className="flex-1 h-10 border border-dashed border-slate-700 rounded-md px-3 flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-800/70 transition-colors text-sm text-slate-300"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 text-amber-500" /> Upload Multiple Images
                    </>
                  )}
                </Label>
                <input
                  ref={fileInputRef}
                  id="blog-multi-image-upload"
                  type="file"
                  multiple
                  accept={imageTypes}
                  className="hidden"
                  onChange={handleFilesSelected}
                  disabled={uploading}
                />
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input
                    value={imageUrlInput}
                    onChange={(e) => setImageUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                    placeholder="Or paste an image URL and click Add..."
                    className="pl-9 bg-slate-950 border-slate-800 text-sm"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddImageUrl}
                  className="border-slate-700 text-slate-200 hover:bg-slate-800"
                >
                  Add URL
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-md bg-slate-950/60 border border-slate-800">
              <div>
                <Label className="text-slate-200">Publish Blog Post</Label>
                <p className="text-xs text-slate-400">
                  When enabled, this article is immediately visible on the public Blog page.
                </p>
              </div>
              <Switch
                checked={form.isPublished}
                onCheckedChange={(checked) => setForm((f) => ({ ...f, isPublished: checked }))}
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              disabled={createMutation.isPending || updateMutation.isPending || uploading}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {editingId ? "Save Blog Changes" : form.isPublished ? "Publish Blog Post" : "Save as Draft"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent className="bg-slate-900 border-slate-800 text-slate-100">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Blog Post?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to permanently delete "{deleteTarget?.title}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
