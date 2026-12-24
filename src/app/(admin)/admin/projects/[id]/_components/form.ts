import { appendCaseStudy, type CaseStudy } from "../../CaseStudyEditor";

/** Everything the Project editor edits (besides tags, case study and the new image file). */
export const initialProjectForm = {
  title: "", slug: "", description: "", githubLink: "", liveLink: "", appLink: "", image: "",
  gDriveImage: "",
  publishDate: "", role: "", status: "Published", featured: false, frameStyle: "Browser",
  relatedBlog: "", demoEmbed: ""
};

export type ProjectForm = typeof initialProjectForm;

/** The body sent to /api/projects. Pass `id` only when updating an existing project. */
export function buildProjectData(
  formData: ProjectForm,
  tags: string[],
  caseStudy: CaseStudy,
  newImage: File | null,
  id?: string
): FormData {
  const data = new FormData();
  Object.entries(formData).forEach(([key, value]) => {
    if (key !== "image") data.append(key, value as string);
  });
  data.append("tags", tags.join(","));
  if (formData.publishDate) data.set("publishDate", new Date(formData.publishDate).toISOString());
  appendCaseStudy(data, caseStudy);

  if (newImage) {
    data.append("image", newImage);
  } else if (formData.image === "") {
    data.append("image", "");
  } else if (formData.image) {
    data.append("image", formData.image);
  }

  if (id) data.append("id", id);

  return data;
}
