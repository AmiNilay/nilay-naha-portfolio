import mongoose, { Schema, model, models } from "mongoose";

const PostSchema = new Schema(
  {
    title: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    excerpt: String,
    content: { type: String, required: true },
    coverImage: String,
    gDriveImage: String,
    category: String,
    tags: [String],
    published: { type: Boolean, default: false },
    featured: { type: Boolean, default: false }, // Starred in Admin → Blog
    readTime: String,
    publishDate: { type: Date, default: Date.now }, // Sort key for lists; set from the admin editor
    views: { type: Number, default: 0 },
    // SEO overrides from the editor; empty means "use the post's own title/excerpt".
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    canonicalUrl: { type: String, default: "" },
    relatedProject: { type: String, default: "" }, // ✅ NEW: Link to a Project
  },
  { timestamps: true }
);

const Post = models.Post || model("Post", PostSchema);
export default Post;
