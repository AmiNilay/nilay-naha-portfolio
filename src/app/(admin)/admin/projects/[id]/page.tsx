"use client";

import { toLocalInput } from "@/lib/content";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Toast from "@/components/ui/Toast";
import LoadError from "@/components/admin/LoadError";
import { extractDriveId } from "@/lib/driveMedia";
import CaseStudyEditor, { EMPTY_CASE_STUDY, caseStudyFrom, type CaseStudy } from "../CaseStudyEditor";
import BasicsRow from "./_components/BasicsRow";
import DescriptionEditor from "./_components/DescriptionEditor";
import EditorHeader from "./_components/EditorHeader";
import ImageCropper from "./_components/ImageCropper";
import LinksCard from "./_components/LinksCard";
import MediaCard from "./_components/MediaCard";
import QuickLookPreview from "./_components/QuickLookPreview";
import TagsCard from "./_components/TagsCard";
import { buildProjectData, initialProjectForm } from "./_components/form";
import { useUnsavedGuard } from "@/components/admin/useUnsavedGuard";

export default function ProjectEditorPage() {
  const router = useRouter();
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const isNew = id === "new";

  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [availableBlogs, setAvailableBlogs] = useState<{_id: string, title: string}[]>([]);

  const [formData, setFormData] = useState(initialProjectForm);

  const [caseStudy, setCaseStudy] = useState<CaseStudy>(EMPTY_CASE_STUDY);
  const [tags, setTags] = useState<string[]>([]);

  const [fileError, setFileError] = useState<string | null>(null);
  const [newImage, setNewImage] = useState<File | null>(null);
  const [rawSelectedFile, setRawSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/blog?all=1")
      .then(res => res.json())
      .then(data => {
        if (data.posts) setAvailableBlogs(data.posts);
      })
      .catch(err => console.error("Failed to fetch blogs", err));

    if (isNew) {
      setFormData(prev => ({ ...prev, publishDate: toLocalInput(Date.now()) }));
      return;
    }
    fetch(`/api/projects?id=${id}&all=1`)
      .then((res) => {
        if (!res.ok) throw new Error(`Load failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (!data.project) throw new Error("Project missing from response");
        if (data.project) {
          const p = data.project;
          const formattedDate = toLocalInput(p.publishDate || Date.now());
          setFormData({
            title: p.title || "", slug: p.slug || "", description: p.description || "",
            githubLink: p.githubLink || "", liveLink: p.liveLink || "", appLink: p.appLink || "", image: p.image || "",
            gDriveImage: p.gDriveImage || "",
            publishDate: formattedDate, role: p.role || "", status: p.status || "Published", 
            featured: p.featured || false, frameStyle: p.frameStyle || "Browser",
            relatedBlog: p.relatedBlog || "", demoEmbed: p.demoEmbed || ""
          });
          setCaseStudy(caseStudyFrom(p));
          setTags(p.tags || (typeof p.techStack === 'string' ? p.techStack.split(',') : p.techStack) || []);
          if (p.image) setPreviewUrl(p.image);
        }
        setLoading(false);
      })
      .catch((err) => { console.error(err); setLoadError(true); setLoading(false); });
  }, [id, isNew]);

  const markSaved = useUnsavedGuard(
    JSON.stringify([formData, tags, caseStudy, newImage?.size ?? 0]),
    !loading && !loadError
  );

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    setFileError(null);
    if (!file) return;
    if (file.size > 4.5 * 1024 * 1024) {
      setFileError("Image file exceeds the 4.5MB threshold.");
      e.target.value = "";
      return;
    }
    setRawSelectedFile(file);
    // Directly apply original image with 100% full aspect ratio preserved without crop
    setNewImage(file);
    setPreviewUrl(URL.createObjectURL(file));
    setToast({ message: "Image applied in original aspect ratio! You can optionally crop/re-frame.", type: "success" });
  };

  const handleOpenCropper = () => {
    if (rawSelectedFile) {
      setImageToCrop(URL.createObjectURL(rawSelectedFile));
    } else if (previewUrl) {
      setImageToCrop(previewUrl);
    } else if (formData.image) {
      setImageToCrop(formData.image);
    }
  };

  const handleCropped = (croppedImageFile: File) => {
    setNewImage(croppedImageFile);
    setPreviewUrl(URL.createObjectURL(croppedImageFile));
    setImageToCrop(null);
    setToast({ message: "Cropped image applied successfully!", type: "success" });
  };

  const handleUseOriginal = () => {
    if (!rawSelectedFile) {
      setImageToCrop(null);
      return;
    }
    setNewImage(rawSelectedFile);
    setPreviewUrl(URL.createObjectURL(rawSelectedFile));
    setImageToCrop(null);
    setToast({ message: "Original image applied without any crop!", type: "success" });
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, image: "" }));
    setPreviewUrl(null);
    setNewImage(null);
    setRawSelectedFile(null);
    setToast({ message: "Image removed. Click Save to persist.", type: "success" });
  };

  const handleExtractGDrive = () => {
    if (!formData.gDriveImage) return;
    setExtracting(true);
    
    setTimeout(() => {
      let url = formData.gDriveImage;
      if (!url.includes("<iframe")) {
        const fileId = extractDriveId(url);
        if (fileId) {
          url = `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;
          setFormData(prev => ({ ...prev, gDriveImage: url }));
        }
      }
      setExtracting(false);
      setToast({ message: "Google Drive source processed!", type: "success" });
    }, 700);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (!formData.title || !formData.slug) {
      setToast({ message: "Please specify both Title and Slug.", type: "error" });
      setSaving(false);
      return;
    }
    try {
      const data = buildProjectData(formData, tags, caseStudy, newImage, isNew ? undefined : id);
      
      const res = await fetch("/api/projects", { method: isNew ? "POST" : "PUT", body: data });
      if (res.ok) {
        // Save stays disabled until the redirect, so a second click cannot upload again.
        markSaved();
        setToast({ message: isNew ? "Project created successfully!" : "Project updated successfully!", type: "success" });
        setTimeout(() => {
          router.push("/admin/projects");
          router.refresh();
        }, 1200);
      } else {
        const errorData = await res.json();
        setToast({ message: `Error: ${errorData.error}`, type: "error" });
        setSaving(false);
      }
    } catch {
      setToast({ message: "An unexpected error occurred while saving.", type: "error" });
      setSaving(false);
    }
  };

  if (loadError) return <LoadError what="this project" />;

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-spin" />
        <span className="text-xs font-semibold tracking-wider text-zinc-500 dark:text-zinc-400 uppercase">Loading project data...</span>
      </div>
    );
  }

  const displayPreviewImage = previewUrl || formData.gDriveImage;

  return (
    <div className="space-y-8 pb-32">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <QuickLookPreview
        open={showPreview}
        formData={formData}
        tags={tags}
        image={displayPreviewImage}
        onClose={() => setShowPreview(false)}
      />

      <ImageCropper
        src={imageToCrop}
        onCancel={() => setImageToCrop(null)}
        onUseOriginal={handleUseOriginal}
        onDone={handleCropped}
        onError={() => setToast({ message: "Failed to crop image properly.", type: "error" })}
      />

      <EditorHeader
        isNew={isNew}
        title={formData.title}
        status={formData.status}
        saving={saving}
        onPreview={() => setShowPreview(true)}
        onSave={handleSubmit}
      />

      {/* FORM BODY: BENTO ARCHITECTURE */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <BasicsRow formData={formData} setFormData={setFormData} />
        <LinksCard formData={formData} setFormData={setFormData} availableBlogs={availableBlogs} />
        <MediaCard
          formData={formData}
          setFormData={setFormData}
          previewUrl={previewUrl}
          fileError={fileError}
          extracting={extracting}
          onFileChange={handleImageSelect}
          onOpenCropper={handleOpenCropper}
          onRemove={handleRemoveImage}
          onExtract={handleExtractGDrive}
        />
        <TagsCard tags={tags} setTags={setTags} />
        <DescriptionEditor
          formData={formData}
          setFormData={setFormData}
          onTableInserted={() => setToast({ message: "Responsive table markup inserted!", type: "success" })}
        />

        <CaseStudyEditor value={caseStudy} onChange={setCaseStudy} />
      </form>
    </div>
  );
}
