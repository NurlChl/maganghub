import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import AuditLog from "@/models/AuditLog";

interface LogParams {
  actorId: string | mongoose.Types.ObjectId;
  action: string;
  module: string;
  payload?: Record<string, any>;
  ipAddress?: string;
}

export async function logActivity({
  actorId,
  action,
  module,
  payload = {},
  ipAddress = "",
}: LogParams) {
  try {
    await dbConnect();

    // 1. Save locally to Database for Superadmin dashboard log viewer
    const localLog = await AuditLog.create({
      actorId: new mongoose.Types.ObjectId(actorId),
      action,
      module,
      payload,
      ipAddress,
    });

    // 2. Forward to Axiom Ingest endpoint (REST API) asynchronously
    const axiomToken = process.env.AXIOM_TOKEN || "xaat-8b571cbd-4031-4d53-8771-b49bac5c9ea5";
    const axiomDataset = process.env.AXIOM_DATASET || "maganghub";

    if (axiomToken) {
      const logEvent = {
        _time: new Date().toISOString(), // Standard Axiom timestamp field
        actorId: actorId.toString(),
        action,
        module,
        payload,
        ipAddress,
        environment: process.env.NODE_ENV || "development",
      };

      // Fire and forget, catch errors internally so it does not block Next.js response execution
      fetch(`https://api.axiom.co/v1/datasets/${axiomDataset}/ingest`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${axiomToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([logEvent]),
      }).catch((err) => {
        console.error("Failed to post audit log to Axiom:", err);
      });
    }

    return localLog;
  } catch (error) {
    console.error("Failed to write/forward activity log:", error);
  }
}
