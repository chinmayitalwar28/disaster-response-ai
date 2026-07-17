import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import toast from "react-hot-toast";
import { getQueuedSOSRequests, syncQueuedSOSRequests, type SyncResult } from "../lib/offlineQueue";

interface OfflineContextValue {
  isOnline: boolean;
  pendingCount: number;
  refreshPendingCount: () => Promise<void>;
  syncNow: () => Promise<void>;
  /** Client-ref -> server-id mappings from the most recent sync, so tracking UIs can
   *  promote "queued locally" entries to real server records instead of getting stuck. */
  lastResolvedRefs: SyncResult["resolvedRefs"];
}

const OfflineContext = createContext<OfflineContextValue | undefined>(undefined);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [pendingCount, setPendingCount] = useState(0);
  const [lastResolvedRefs, setLastResolvedRefs] = useState<SyncResult["resolvedRefs"]>([]);

  const refreshPendingCount = async () => {
    const queued = await getQueuedSOSRequests();
    setPendingCount(queued.length);
  };

  const syncNow = async () => {
    const { synced, failed, resolvedRefs } = await syncQueuedSOSRequests();
    if (synced > 0) {
      toast.success(`Synced ${synced} queued SOS request${synced > 1 ? "s" : ""} to the server.`);
      setLastResolvedRefs(resolvedRefs);
    }
    if (failed > 0) {
      toast.error(`${failed} queued request${failed > 1 ? "s" : ""} still couldn't reach the server.`);
    }
    await refreshPendingCount();
  };

  useEffect(() => {
    refreshPendingCount();

    const handleOnline = () => {
      setIsOnline(true);
      toast.success("Back online — syncing pending emergency requests...");
      syncNow();
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast("You're offline. SOS requests will be saved and sent when you reconnect.", { icon: "\u{1F4F6}" });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <OfflineContext.Provider value={{ isOnline, pendingCount, refreshPendingCount, syncNow, lastResolvedRefs }}>
      {children}
    </OfflineContext.Provider>
  );
}

export function useOffline() {
  const ctx = useContext(OfflineContext);
  if (!ctx) throw new Error("useOffline must be used within OfflineProvider");
  return ctx;
}
