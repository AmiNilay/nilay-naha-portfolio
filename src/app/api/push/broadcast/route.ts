import { NextResponse } from "next/server";
import { connectToDB } from "@/lib/server/connectToDB";
import Subscription from "@/models/Subscription";
import webpush from "web-push";
import { isAdminRequest } from "@/lib/adminAuth";
import { audit } from "@/lib/server/audit";

export const dynamic = "force-dynamic";

// Configure web-push with your VAPID keys
const publicVapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!;
const privateVapidKey = process.env.VAPID_PRIVATE_KEY!;
const vapidSubject = process.env.VAPID_SUBJECT || "mailto:admin@nilaynaha.com";

if (publicVapidKey && privateVapidKey) {
  webpush.setVapidDetails(vapidSubject, publicVapidKey, privateVapidKey);
}

// GET: Fetch total subscriber count for the admin dashboard
export async function GET(req: Request) {
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized Access" }, { status: 401 });
  }
  try {
    await connectToDB();
    const count = await Subscription.countDocuments();
    return NextResponse.json({ count }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: "Failed to fetch subscriber count" }, { status: 500 });
  }
}

// POST: Send a broadcast notification to all subscribers
export async function POST(req: Request) {
  // Defence in depth: middleware already requires an admin session for this route.
  if (!(await isAdminRequest(req))) {
    return NextResponse.json({ error: "Unauthorized Access" }, { status: 401 });
  }
  try {
    await connectToDB();
    const input = await req.json();
    const title = typeof input?.title === "string" ? input.title.slice(0, 120) : "";
    const body = typeof input?.body === "string" ? input.body.slice(0, 400) : "";
    // Notifications may only link within this site.
    const url = typeof input?.url === "string" && input.url ? input.url : "/";
    if (!url.startsWith("/") || url.startsWith("//")) {
      return NextResponse.json({ error: "The link must be a page on this site, for example /blog." }, { status: 400 });
    }

    if (!title || !body) {
      return NextResponse.json({ error: "Title and body are required" }, { status: 400 });
    }

    const subscriptions = await Subscription.find();
    if (subscriptions.length === 0) {
      return NextResponse.json({ message: "No subscribers found." }, { status: 200 });
    }

    const payload = JSON.stringify({ 
      title, 
      body, 
      url
    });
    await audit(req, { actor: "admin", action: "push.broadcast", target: title });

    let successCount = 0;
    let failCount = 0;

    // Send to all subscribers in parallel
    const sendPromises = subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: sub.keys },
          payload
        );
        successCount++;
      } catch (error: any) {
        // If the subscription is expired or no longer valid (404 or 410), remove it from DB
        if (error.statusCode === 404 || error.statusCode === 410) {
          await Subscription.findByIdAndDelete(sub._id);
        }
        failCount++;
      }
    });

    await Promise.all(sendPromises);

    return NextResponse.json({ 
      message: `Broadcast complete! Sent: ${successCount}, Failed/Removed: ${failCount}` 
    }, { status: 200 });

  } catch (error: any) {
    console.error("Broadcast Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
