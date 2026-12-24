import type { HeroForm } from "./form";

/** Sends the form (and any new files) to /api/hero, reporting upload progress. */
export async function saveHero(
  formData: HeroForm,
  selectedImage: Blob | File | null,
  selectedResume: File | null,
  setUploadProgress: (percent: number) => void
): Promise<any> {
  const data = new FormData();

  const generatedTitle = `${formData.line1Bold} <span class="text-zinc-400 font-medium">${formData.line1Accent}</span>  
 ${formData.line2Bold} <span class="text-zinc-400 font-medium">${formData.line2Accent}</span>`;
  const generatedBadge = formData.showAvailability
    ? `<span class="flex items-center gap-2"><span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> ${formData.badgeText}</span>`
    : formData.badgeText;

  data.append("title", generatedTitle);
  data.append("badge", generatedBadge);
  data.append("subtitle", formData.bio);

  Object.entries(formData).forEach(([key, value]) => {
    if (key !== "bio" && key !== "profilePic" && key !== "resumeUrl") {
      data.append(key, String(value));
    }
  });

  if (selectedImage) data.append("image", selectedImage, selectedImage instanceof File ? selectedImage.name : "profile-pic.jpg");
  else if (formData.profilePic === "") data.append("removeImage", "true");

  if (selectedResume) data.append("resume", selectedResume);
  else if (formData.resumeUrl === "") data.append("removeResume", "true");

  return new Promise<any>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", "/api/hero");

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentComplete = Math.round((event.loaded / event.total) * 100);
        setUploadProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText));
      } else {
        reject(new Error("Failed to save"));
      }
    };

    xhr.onerror = () => reject(new Error("Network Error"));
    xhr.send(data);
  });
}
