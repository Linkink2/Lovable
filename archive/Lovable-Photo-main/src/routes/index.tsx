import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Globe, User, Home } from "lucide-react";
import { ImageEditor } from "@/components/editor/ImageEditor";
import { VideoEditor } from "@/components/editor/VideoEditor";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Editor — Social Center" },
      { name: "description", content: "Edit images and videos in your browser." },
      { property: "og:title", content: "Editor — Social Center" },
      { property: "og:description", content: "Edit images and videos in your browser." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});


function Index() {
  const [mode, setMode] = useState<"image" | "video">("image");
  const Toggle = ({ id, label }: { id: "image" | "video"; label: string }) => (
    <label className="flex cursor-pointer items-center gap-2 text-sm">
      {label}
      <input type="checkbox" checked={mode === id} onChange={() => setMode(id)} className="size-4 accent-primary" />
    </label>
  );
  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex items-center border-b px-4 py-2">
        <div className="flex items-center gap-3 pr-6">
          <Globe className="size-5" /><User className="size-5" /><Home className="size-5" />
          <span className="text-xl font-semibold">Social Center</span>
        </div>
        <nav className="flex flex-1 justify-around text-lg">
          <span className="text-muted-foreground">Home</span>
          <span className="font-semibold underline underline-offset-4">Editor</span>
          <span className="text-muted-foreground">Marketplace</span>
        </nav>
      </header>
      <div className="grid grid-cols-2 border-b px-4 py-1.5">
        <Toggle id="image" label="Image Editor 2.5" />
        <Toggle id="video" label="Video Editor 4.2" />
      </div>
      <main className="min-h-0 flex-1 p-3">{mode === "image" ? <ImageEditor /> : <VideoEditor />}</main>
    </div>
  );
}
