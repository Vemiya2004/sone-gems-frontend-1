import { sessionFetch } from "@/lib/sessionFetch";
import { checkImages, uploadError } from "./imageUpload";
import { customFetch } from "@/api-client/custom-fetch";

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string;
  images: string[];
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface BlogInput {
  title: string;
  slug?: string;
  category: string;
  date?: string;
  readTime?: string;
  excerpt: string;
  content?: string;
  images: string[];
  isPublished: boolean;
}

export const getApiBaseUrl = () =>
  (import.meta as any).env?.VITE_API_URL || "https://api.sonegems.store";

export async function fetchPublishedBlogs(): Promise<BlogPost[]> {
  return customFetch<BlogPost[]>("/api/blogs", { method: "GET" });
}

export async function fetchAllBlogsAdmin(): Promise<BlogPost[]> {
  return customFetch<BlogPost[]>("/api/blogs/all", { method: "GET" });
}

export async function createBlogPost(data: BlogInput): Promise<BlogPost> {
  return customFetch<BlogPost>("/api/blogs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function updateBlogPost(id: string, data: Partial<BlogInput>): Promise<BlogPost> {
  return customFetch<BlogPost>(`/api/blogs/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export async function deleteBlogPost(id: string): Promise<void> {
  await customFetch<void>(`/api/blogs/${id}`, {
    method: "DELETE",
  });
}

export async function uploadBlogImages(files: File[]): Promise<string[]> {
  const token = localStorage.getItem("wg_session") || "";
  await checkImages(files);
  const formData = new FormData();
  files.forEach((file) => formData.append("files", file));

  const res = await sessionFetch(`${getApiBaseUrl()}/api/upload/image`, {
    method: "POST",
    headers: token ? { "X-Sone-Session": `${token}` } : {},
    body: formData,
  });

  if (!res.ok) throw await uploadError(res);

  const data = await res.json();
  return Array.isArray(data.urls) ? data.urls : [];
}
