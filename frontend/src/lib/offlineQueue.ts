import { openDB, type IDBPDatabase } from "idb";
import { sosApi } from "./api";
import type { SOSRequest } from "../types";

const DB_NAME = "genrescue-offline";
const STORE_NAME = "pending_sos";
const DB_VERSION = 1;

export interface QueuedSOS {
  client_ref: string;
  reporter_name: string;
  message: string;
  emergency_type: string;
  lat: number;
  lng: number;
  address: string;
  image_url: string;
  voice_url: string;
  queued_at: string;
  // Raw attachments captured while offline — IndexedDB stores Blobs natively.
  // These are uploaded to obtain a real URL only once connectivity returns.
  imageBlob?: Blob;
  voiceBlob?: Blob;
}

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "client_ref" });
        }
      },
    });
  }
  return dbPromise;
}

export async function queueSOSRequest(
  payload: Omit<QueuedSOS, "client_ref" | "queued_at">
): Promise<QueuedSOS> {
  const db = await getDb();
  const entry: QueuedSOS = {
    ...payload,
    client_ref: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    queued_at: new Date().toISOString(),
  };
  await db.put(STORE_NAME, entry);
  return entry;
}

export async function getQueuedSOSRequests(): Promise<QueuedSOS[]> {
  const db = await getDb();
  return db.getAll(STORE_NAME);
}

export async function removeQueuedSOSRequest(client_ref: string) {
  const db = await getDb();
  await db.delete(STORE_NAME, client_ref);
}

export interface SyncResult {
  synced: number;
  failed: number;
  // Maps a locally-queued client_ref to the server-assigned SOS id, so
  // callers (e.g. the tracking UI) can promote "queued locally" entries to
  // real, trackable server records instead of leaving them stuck forever.
  resolvedRefs: { client_ref: string; server_id: number }[];
}

/** Attempts to flush every locally-queued SOS request to the backend. Safe to call repeatedly. */
export async function syncQueuedSOSRequests(): Promise<SyncResult> {
  const queued = await getQueuedSOSRequests();
  let synced = 0;
  let failed = 0;
  const resolvedRefs: SyncResult["resolvedRefs"] = [];

  for (const item of queued) {
    try {
      let image_url = item.image_url;
      let voice_url = item.voice_url;

      if (item.imageBlob) {
        const uploaded = await sosApi.upload(new File([item.imageBlob], "sos-photo.jpg", { type: item.imageBlob.type || "image/jpeg" }));
        image_url = uploaded.url;
      }
      if (item.voiceBlob) {
        const uploaded = await sosApi.upload(new File([item.voiceBlob], "voice-note.webm", { type: item.voiceBlob.type || "audio/webm" }));
        voice_url = uploaded.url;
      }

      const created = await sosApi.create({
        client_ref: item.client_ref,
        reporter_name: item.reporter_name,
        message: item.message,
        emergency_type: item.emergency_type,
        lat: item.lat,
        lng: item.lng,
        address: item.address,
        image_url,
        voice_url,
      } as unknown as Partial<SOSRequest> & { lat: number; lng: number });

      await removeQueuedSOSRequest(item.client_ref);
      resolvedRefs.push({ client_ref: item.client_ref, server_id: created.id });
      synced += 1;
    } catch {
      failed += 1;
    }
  }
  return { synced, failed, resolvedRefs };
}
