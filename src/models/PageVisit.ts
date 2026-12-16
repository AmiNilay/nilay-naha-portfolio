import mongoose, { Schema, model, models } from "mongoose";

const PageVisitSchema = new Schema(
  {
    sessionId: { type: String, required: true, index: true },
    path: { type: String, required: true },
    // Previous page visited in the same browser session; null marks an entry page.
    referrerPath: { type: String, default: null },
  },
  { timestamps: true }
);

/** Visits auto-expire after 180 days (same retention as ChatLog / AuditLog). */
export const PAGE_VISIT_TTL_S = 60 * 60 * 24 * 180;

PageVisitSchema.index({ sessionId: 1, createdAt: 1 });
PageVisitSchema.index({ createdAt: 1 }, { expireAfterSeconds: PAGE_VISIT_TTL_S });

const PageVisit = models.PageVisit || model("PageVisit", PageVisitSchema);

let retention: Promise<void> | null = null;

/**
 * One-time, idempotent migration (memoised per server instance): older
 * deployments created a plain `createdAt_1` index, and MongoDB won't add TTL
 * to an existing index via createIndex (options conflict), while collMod
 * needs dbAdmin rights a readWrite Atlas user lacks. So: if the index exists
 * without the right TTL, drop it and recreate it with expireAfterSeconds.
 * Never throws; call after connectToDB(). MongoDB's TTL monitor then removes
 * visits older than PAGE_VISIT_TTL_S.
 */
export function ensurePageVisitRetention(): Promise<void> {
  if (!retention) {
    retention = (async () => {
      const coll = PageVisit.collection;
      const indexes = await coll.indexes().catch(() => [] as any[]); // collection may not exist yet
      const current = indexes.find((i: any) => JSON.stringify(i.key) === JSON.stringify({ createdAt: 1 }));
      if (current?.expireAfterSeconds === PAGE_VISIT_TTL_S) return;
      if (current?.name) {
        // Another instance may drop it first ("index not found") — fine.
        await coll.dropIndex(current.name).catch(() => {});
      }
      await coll.createIndex({ createdAt: 1 }, { expireAfterSeconds: PAGE_VISIT_TTL_S, name: "createdAt_1" });
    })().catch((err) => {
      console.error("PageVisit retention index setup failed:", err);
      retention = null; // retry on a later request
    });
  }
  return retention;
}

export default PageVisit;
