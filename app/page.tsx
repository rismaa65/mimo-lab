"use client";

import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Sidebar, type PanelId } from "@/components/Sidebar";
import { ApiKeyDialog } from "@/components/ApiKeyDialog";
import { ChatPanel } from "@/components/panels/ChatPanel";
import { VisionPanel } from "@/components/panels/VisionPanel";
import { TTSPanel } from "@/components/panels/TTSPanel";
import { ComparePanel } from "@/components/panels/ComparePanel";
import { LibraryPanel } from "@/components/panels/LibraryPanel";
import { AboutPanel } from "@/components/panels/AboutPanel";
import { getApiKey } from "@/lib/storage";

export default function Home() {
  const [panel, setPanel] = useState<PanelId>("chat");
  const [keyDialog, setKeyDialog] = useState(false);
  const [serverHasKey, setServerHasKey] = useState(false);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setServerHasKey(Boolean(d.serverKey)))
      .catch(() => {
        /* */
      });
  }, []);

  // Auto-prompt for key on first interaction if none configured
  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen = window.sessionStorage.getItem("mimo-lab.welcomed");
    if (!seen && !getApiKey() && !serverHasKey) {
      const t = setTimeout(() => {
        setKeyDialog(true);
        window.sessionStorage.setItem("mimo-lab.welcomed", "1");
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [serverHasKey]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header onConnectClick={() => setKeyDialog(true)} />

      <div className="flex flex-1 flex-col sm:flex-row overflow-hidden">
        <Sidebar active={panel} onChange={setPanel} />

        <main className="flex-1 overflow-hidden">
          <div className="h-full">
            {panel === "chat" ? <ChatPanel /> : null}
            {panel === "vision" ? <VisionPanel /> : null}
            {panel === "speech" ? <TTSPanel /> : null}
            {panel === "compare" ? <ComparePanel /> : null}
            {panel === "library" ? (
              <LibraryPanel onUse={() => setPanel("chat")} />
            ) : null}
            {panel === "about" ? <AboutPanel /> : null}
          </div>
        </main>
      </div>

      <ApiKeyDialog
        open={keyDialog}
        onClose={() => setKeyDialog(false)}
        onSaved={() => {
          // trigger storage event for badge refresh
          window.dispatchEvent(new StorageEvent("storage"));
        }}
      />
    </div>
  );
}
