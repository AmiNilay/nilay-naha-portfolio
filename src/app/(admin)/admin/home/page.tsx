"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import Toast from "@/components/ui/Toast";
import LoadError from "@/components/admin/LoadError";
import { useUnsavedGuard } from "@/components/admin/useUnsavedGuard";
import { tooLargeMessage } from "@/components/admin/uploadLimit";
import EditorHeader from "./_components/EditorHeader";
import HeadlinesCard from "./_components/HeadlinesCard";
import ImageCropper from "./_components/ImageCropper";
import ProfilePhotoCard from "./_components/ProfilePhotoCard";
import ResumeCard from "./_components/ResumeCard";
import SocialLinksCard from "./_components/SocialLinksCard";
import StatsCard from "./_components/StatsCard";
import { initialHeroForm } from "./_components/form";
import { saveHero } from "./_components/saveHero";

export default function AdminHome() {
  const [formData, setFormData] = useState(initialHeroForm);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<Blob | File | null>(null);
  const [selectedResume, setSelectedResume] = useState<File | null>(null);

  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);

  useEffect(() => {
    fetch("/api/hero", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`Load failed (${res.status})`);
        return res.json();
      })
      .then((data) => {
        if (data) {
          setFormData((prev) => ({
            ...prev,
            bio: data.subtitle || "",
            socialGithub: data.socialGithub || "",
            socialLinkedin: data.socialLinkedin || "",
            socialTwitter: data.socialTwitter || "",
            socialInstagram: data.socialInstagram || "",
            bookingUrl: data.bookingUrl || "",
            socialEmail: data.socialEmail || "",
            profilePic: data.profilePic || "",
            resumeUrl: data.resumeUrl || "",
            gDriveProfilePic: data.gDriveProfilePic || "",
            gDriveResume: data.gDriveResume || "",
            siteTitle: data.siteTitle ?? prev.siteTitle,
            siteSubtitle: data.siteSubtitle ?? prev.siteSubtitle,
            badgeText: data.badgeText ?? prev.badgeText,
            showAvailability: data.showAvailability ?? prev.showAvailability,
            line1Bold: data.line1Bold ?? prev.line1Bold,
            line1Accent: data.line1Accent ?? prev.line1Accent,
            line2Bold: data.line2Bold ?? prev.line2Bold,
            line2Accent: data.line2Accent ?? prev.line2Accent,
            techStack: data.techStack ?? prev.techStack,
            techMarqueeSpeed: Number(data.techMarqueeSpeed) || prev.techMarqueeSpeed,
            stat1Value: data.stat1Value ?? prev.stat1Value,
            stat1Label: data.stat1Label ?? prev.stat1Label,
            stat2Value: data.stat2Value ?? prev.stat2Value,
            stat2Label: data.stat2Label ?? prev.stat2Label,
            stat3Value: data.stat3Value ?? prev.stat3Value,
            stat3Label: data.stat3Label ?? prev.stat3Label,
            portfolioLastUpdated: data.portfolioLastUpdated ?? prev.portfolioLastUpdated,
          }));

          if (data.profilePic) {
            setPreviewUrl(data.profilePic);
          } else if (data.gDriveProfilePic) {
            setPreviewUrl(data.gDriveProfilePic);
          }
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadError(true);
        setLoading(false);
      });
  }, []);

  const markSaved = useUnsavedGuard(
    JSON.stringify([formData, selectedImage?.size ?? 0, selectedResume?.name ?? ""]),
    !loading && !loadError
  );

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still fires a change
    // Cropped photos are re-encoded much smaller; GIFs and videos upload as they are.
    const tooLarge = file && (file.type === "image/gif" || file.type.startsWith("video/")) ? tooLargeMessage(file) : null;
    if (tooLarge) return setToast({ message: tooLarge, type: "error" });
    // Cropping would flatten a GIF and cannot read a video: upload those as they are.
    if (file && (file.type === "image/gif" || file.type.startsWith("video/"))) {
      setSelectedImage(file);
      setPreviewUrl(`${URL.createObjectURL(file)}#${file.type === "image/gif" ? "gif" : "video"}`);
      return;
    }
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setCropSrc(reader.result as string);
        setIsCropping(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCropped = (image: Blob) => {
    setSelectedImage(image);
    setPreviewUrl(URL.createObjectURL(image));
    setIsCropping(false);
    setCropSrc(null);
  };

  const removePhoto = () => {
    setPreviewUrl(null);
    setSelectedImage(null);
    setFormData((prev) => ({ ...prev, profilePic: "", gDriveProfilePic: "" }));
  };

  const removeResume = () => {
    setSelectedResume(null);
    setFormData((prev) => ({ ...prev, resumeUrl: "", gDriveResume: "" }));
  };

  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const tooLarge = tooLargeMessage(file);
    if (tooLarge) return setToast({ message: tooLarge, type: "error" });
    setSelectedResume(file);
  };

  const extractGDriveId = (url: string) => {
    const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/);
    return match ? match[1] : null;
  };

  const handleExtractProfilePic = () => {
    const id = extractGDriveId(formData.gDriveProfilePic);
    if (id) {
      setPreviewUrl(formData.gDriveProfilePic.trim());
      setToast({ message: "Profile picture extracted successfully!", type: "success" });
    } else {
      setToast({ message: "Invalid Google Drive Image URL", type: "error" });
    }
  };

  const handleExtractResume = () => {
    const id = extractGDriveId(formData.gDriveResume);
    if (id) {
      setToast({ message: "Resume link extracted successfully!", type: "success" });
    } else {
      setToast({ message: "Invalid Google Drive Resume URL", type: "error" });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setUploadProgress(0);
    setToast(null);

    try {
      const updated = await saveHero(formData, selectedImage, selectedResume, setUploadProgress);

      if (updated.profilePic !== undefined) {
        setPreviewUrl(updated.profilePic || updated.gDriveProfilePic || null);
        setFormData((prev) => ({ ...prev, profilePic: updated.profilePic }));
      }
      if (updated.resumeUrl !== undefined) {
        setFormData((prev) => ({ ...prev, resumeUrl: updated.resumeUrl }));
      }

      setSelectedImage(null);
      setSelectedResume(null);
      // Reset the baseline once the cleared file selections have rendered.
      setTimeout(markSaved);
      setToast({ message: "Hero & Home Page updated successfully!", type: "success" });
    } catch (error) {
      setToast({ message: "Network Error or Save Failed.", type: "error" });
    } finally {
      setSaving(false);
      setUploadProgress(0);
    }
  };

  if (loadError) return <LoadError what="the home page settings" />;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-cyan-500" />
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          Loading Home Settings...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-20 select-none">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <ImageCropper
        open={isCropping}
        src={cropSrc}
        onCancel={() => setIsCropping(false)}
        onDone={handleCropped}
        onError={() => setToast({ message: "Failed to crop image", type: "error" })}
      />

      <EditorHeader saving={saving} uploadProgress={uploadProgress} onSave={handleSave} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT COLUMN: Media & Resume (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <ProfilePhotoCard
            formData={formData}
            setFormData={setFormData}
            previewUrl={previewUrl}
            onFileChange={handleImageChange}
            onRemove={removePhoto}
            onExtract={handleExtractProfilePic}
          />
          <ResumeCard
            formData={formData}
            setFormData={setFormData}
            selectedResume={selectedResume}
            onFileChange={handleResumeChange}
            onRemove={removeResume}
            onExtract={handleExtractResume}
          />
        </div>

        {/* RIGHT COLUMN: Headlines & Content (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          <HeadlinesCard formData={formData} setFormData={setFormData} />
          <SocialLinksCard formData={formData} setFormData={setFormData} />
          <StatsCard formData={formData} setFormData={setFormData} />
        </div>
      </div>
    </div>
  );
}
