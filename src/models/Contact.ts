import { Schema, model, models } from "mongoose";

/**
 * A visitor message from the Contact page (POST /api/contact). Read and
 * managed in Admin → Dashboard; `read` tracks whether the admin has seen it.
 * Collection: `contacts`.
 */
const ContactSchema = new Schema(
  {
    name: String,
    email: String,
    message: String,
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const Contact = models.Contact || model("Contact", ContactSchema);
export default Contact;
