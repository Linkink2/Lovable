import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  Upload, Play, Pause, SkipBack, SkipForward, ChevronsLeft, ChevronsRight, Repeat, Volume2, VolumeX,
  RotateCw, FlipHorizontal2, FlipVertical2, Camera, RotateCcw, Scissors, Type,
} from "lucide-react";


type Adjust = { brightness: number; contrast: number; saturate: number; hue: number; blur: number; grayscale: number; sepia: number; invert: number; opacity: number };
const DEFAULT: Adjust = { brightness: 100, contrast: 100, saturate: 100, hue: 0, blur: 0, grayscale: 0, sepia: 0, invert: 0, opacity: 100 };
const SLIDERS: { key: keyof Adjust; label: string; min: number; max: number; unit: string }[] = [
  { key: "brightness", label: "Brightness", min: 0, max: 200, unit: "%" },
  { key: "contrast", label: "Contrast", min: 0, max: 200, unit: "%" },
  { key: "saturate", label: "Saturation", min: 0, max: 300, unit: "%" },
  { key: "hue", label: "Hue shift", min: -180, max: 180, unit: "°" },
  { key: "blur", label: "Blur", min: 0, max: 10, unit: "px" },
  { key: "grayscale", label: "Grayscale", min: 0, max: 100, unit: "%" },
  { key: "sepia", label: "Sepia", min: 0, max: 100, unit: "%" },
  { key: "invert", label: "Invert", min: 0, max: 100, unit: "%" },
  { key: "opacity", label: "Opacity", min: 0, max: 100, unit: "%" },
];
const PRESETS: { name: string; v: Partial<Adjust> }[] = [
  { name: "Original", v: {} },
  { name: "Vivid", v: { saturate: 160, contrast: 115 } },
  { name: "Noir", v: { grayscale: 100, contrast: 140 } },
  { name: "Vintage", v: { sepia: 60, contrast: 90, brightness: 105 } },
  { name: "Cool", v: { hue: 25, saturate: 110 } },
  { name: "Warm", v: { hue: -15, sepia: 25 } },
];
const fmt = (s: number) => `{(s % 60).toFixed(1).padStart(4, "0")}`;


export function VideoEditor() {
  const ref = useRef<HTMLVideoElement>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [rate, setRate] = useState(1);
  const [loop, setLoop] = useState(false);
  const [duration, setDuration] = useState(0);
  const [time, setTime] = useState(0);
  const [trim, setTrim] = useState<[number, number]>([0, 0]);
  const [adj, setAdj] = useState<Adjust>(DEFAULT);
  const [rotate, setRotate] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [caption, setCaption] = useState("");
  const [captionSize, setCaptionSize] = useState(32);
  const [captionColor, setCaptionColor] = useState("#ffffff");
  const [captionPos, setCaptionPos] = useState<"top" | "center" | "bottom">("bottom");
  const [panel, setPanel] = useState<"adjust" | "transform" | "audio" | "text">("adjust");


  const filter = `brightness({adj.contrast}%) saturate({adj.hue}deg) blur({adj.grayscale}%) sepia({adj.invert}%) opacity(${adj.opacity}%)`;
  const transform = `rotate({(flipH ? -1 : 1) * zoom / 100}, ${(flipV ? -1 : 1) * zoom / 100})`;


  const onUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    if (src) URL.revokeObjectURL(src); setSrc(URL.createObjectURL(f)); setName(f.name); setPlaying(false); e.target.value = "";
  };
  const v = () => ref.current;
  const seek = (t: number) => { const el = v(); if (el) el.currentTime = Math.max(trim[0], Math.min(trim[1], t)); };
  const toggle = () => { const el = v(); if (!el) return; if (el.paused) { if (el.currentTime >= trim[1] - 0.05) el.currentTime = trim[0]; void el.play(); } else el.pause(); };
  const snapshot = () => {
    const el = v(); if (!el) return;
    const c = document.createElement("canvas"); const swap = rotate % 180 !== 0;
    c.width = swap ? el.videoHeight : el.videoWidth; c.height = swap ? el.videoWidth : el.videoHeight;
    const g = c.getContext("2d")!; g.filter = filter;
    g.translate(c.width / 2, c.height / 2); g.rotate((rotate * Math.PI) / 180); g.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    g.drawImage(el, -el.videoWidth / 2, -el.videoHeight / 2); g.setTransform(1, 0, 0, 1, 0, 0);
    if (caption) { g.filter = "none"; g.fillStyle = captionColor; g.font = `bold ${captionSize * (c.height / 400)}px sans-serif`; g.textAlign = "center";
      const y = captionPos === "top" ? c.height * 0.12 : captionPos === "center" ? c.height / 2 : c.height * 0.92; g.fillText(caption, c.width / 2, y); }
    const a = document.createElement("a"); a.download = `frame-${time.toFixed(1)}s.png`; a.href = c.toDataURL("image/png"); a.click();
  };
  const resetAll = () => { setAdj(DEFAULT); setRotate(0); setFlipH(false); setFlipV(false); setZoom(100); setCaption(""); };


  const IconBtn = ({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: ReactNode }) => (
    <button type="button" title={label} aria-label={label} onClick={onClick} disabled={!src}
      className={`flex aspect-square items-center justify-center rounded-md transition-colors disabled:opacity-40 ${active ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>{children}</button>
  );
  const Slider = ({ label, value, min, max, step = 1, unit = "", onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) => (
    <label className="block text-xs">
      <span className="flex justify-between"><span>{label}</span><span className="text-muted-foreground">{value}{unit}</span></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-primary" />
    </label>
  );


  const pct = (t: number) => (duration ? (t / duration) * 100 : 0);


  return (
    <div className="grid h-full min-h-0 grid-cols-[240px_minmax(0,1fr)] gap-3">
      <aside className="flex min-h-0 flex-col gap-3">
        <div className="grid grid-cols-4 gap-1 rounded-md border bg-card p-1.5">
          <IconBtn label="Jump to start" onClick={() => seek(trim[0])}><SkipBack className="size-5" /></IconBtn>
          <IconBtn label="Previous frame" onClick={() => seek(time - 1 / 30)}><ChevronsLeft className="size-5" /></IconBtn>
          <IconBtn label="Next frame" onClick={() => seek(time + 1 / 30)}><ChevronsRight className="size-5" /></IconBtn>
          <IconBtn label="Jump to end" onClick={() => seek(trim[1])}><SkipForward className="size-5" /></IconBtn>
          <IconBtn label="Loop" active={loop} onClick={() => setLoop((l) => !l)}><Repeat className="size-5" /></IconBtn>
          <IconBtn label="Rotate" onClick={() => setRotate((r) => (r + 90) % 360)}><RotateCw className="size-5" /></IconBtn>
          <IconBtn label="Flip horizontal" active={flipH} onClick={() => setFlipH((f) => !f)}><FlipHorizontal2 className="size-5" /></IconBtn>
          <IconBtn label="Flip vertical" active={flipV} onClick={() => setFlipV((f) => !f)}><FlipVertical2 className="size-5" /></IconBtn>
          <IconBtn label="Set trim start here" onClick={() => setTrim([Math.min(time, trim[1]), trim[1]])}><Scissors className="size-5" /></IconBtn>
          <IconBtn label="Set trim end here" onClick={() => setTrim([trim[0], Math.max(time, trim[0])])}><Scissors className="size-5 -scale-x-100" /></IconBtn>
          <IconBtn label="Save frame as image" onClick={snapshot}><Camera className="size-5" /></IconBtn>
          <IconBtn label="Reset all edits" onClick={resetAll}><RotateCcw className="size-5" /></IconBtn>
        </div>
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border bg-card px-3 py-1.5 text-sm hover:bg-accent">
          <Upload className="size-4" /> Open video
          <input type="file" accept="video/*" onChange={onUpload} className="sr-only" />
        </label>
        <div className="flex min-h-0 flex-1 flex-col rounded-md border bg-card">
          <div role="tablist" className="grid grid-cols-4 border-b text-xs">
            {(["adjust", "transform", "audio", "text"] as const).map((p) => (
              <button key={p} role="tab" aria-selected={panel === p} type="button" onClick={() => setPanel(p)}
                className={`py-1.5 capitalize ${panel === p ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>{p}</button>
            ))}
          </div>
          <div className="min-h-0 flex-1 space-y-2 overflow-auto p-3">
            {panel === "adjust" && <>
              <div className="grid grid-cols-3 gap-1">
                {PRESETS.map((p) => (
                  <button key={p.name} type="button" onClick={() => setAdj({ ...DEFAULT, ...p.v })} className="rounded border px-1 py-1 text-xs hover:bg-accent">{p.name}</button>
                ))}
              </div>
              {SLIDERS.map((s) => <Slider key={s.key} label={s.label} value={adj[s.key]} min={s.min} max={s.max} unit={s.unit} onChange={(n) => setAdj({ ...adj, [s.key]: n })} />)}
            </>}
            {panel === "transform" && <>
              <Slider label="Rotation" value={rotate} min={0} max={359} unit="°" onChange={setRotate} />
              <Slider label="Zoom" value={zoom} min={50} max={300} unit="%" onChange={setZoom} />
              <Slider label="Playback speed" value={rate} min={0.25} max={4} step={0.25} unit="x" onChange={(n) => { setRate(n); const el = v(); if (el) el.playbackRate = n; }} />
            </>}
            {panel === "audio" && <>
              <button type="button" onClick={() => setMuted((m) => !m)} className="flex w-full items-center justify-center gap-2 rounded border py-1.5 text-sm hover:bg-accent">
                {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}{muted ? "Unmute" : "Mute"}
              </button>
              <Slider label="Volume" value={Math.round(volume * 100)} min={0} max={100} unit="%" onChange={(n) => { setVolume(n / 100); const el = v(); if (el) el.volume = n / 100; }} />
              <label className="flex items-center justify-between text-xs">Keep pitch when speed changes
                <input type="checkbox" defaultChecked onChange={(e) => { const el = v(); if (el) el.preservesPitch = e.target.checked; }} className="accent-primary" />
              </label>
            </>}
            {panel === "text" && <>
              <label className="block text-xs"><span className="flex items-center gap-1"><Type className="size-3" />Caption</span>
                <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Type a caption…" className="mt-1 w-full rounded border bg-background px-2 py-1 text-sm" />
              </label>
              <Slider label="Font size" value={captionSize} min={12} max={96} unit="px" onChange={setCaptionSize} />
              <label className="flex items-center justify-between text-xs">Color
                <input type="color" value={captionColor} onChange={(e) => setCaptionColor(e.target.value)} className="h-6 w-10 rounded border" />
              </label>
              <div className="grid grid-cols-3 gap-1">
                {(["top", "center", "bottom"] as const).map((p) => (
                  <button key={p} type="button" onClick={() => setCaptionPos(p)} className={`rounded border py-1 text-xs capitalize ${captionPos === p ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>{p}</button>
                ))}
              </div>
            </>}
          </div>
        </div>
      </aside>


      <div className="flex min-h-0 flex-col gap-2">
        <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-md border-2 bg-muted p-4">
          {src ? (
            <div className="relative max-h-full max-w-full" style={{ transform }}>
              <video ref={ref} src={src} muted={muted} className="block max-h-[calc(100vh-260px)] max-w-full shadow-md" style={{ filter }}
                onLoadedMetadata={(e) => { const d = e.currentTarget.duration; setDuration(d); setTrim([0, d]); e.currentTarget.playbackRate = rate; e.currentTarget.volume = volume; }}
                onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onClick={toggle}
                onTimeUpdate={(e) => { const el = e.currentTarget; setTime(el.currentTime);
                  if (el.currentTime >= trim[1]) { if (loop) el.currentTime = trim[0]; else el.pause(); } }} />
              {caption && (
                <p className={`pointer-events-none absolute inset-x-0 px-4 text-center font-bold drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] ${captionPos === "top" ? "top-4" : captionPos === "center" ? "top-1/2 -translate-y-1/2" : "bottom-4"}`}
                  style={{ color: captionColor, fontSize: captionSize }}>{caption}</p>
              )}
            </div>
          ) : <p className="text-muted-foreground">Open a video to start editing</p>}
        </div>


        <div className="rounded-md border bg-card p-3">
          <div className="mb-2 flex items-center gap-3 text-sm">
            <button type="button" onClick={toggle} disabled={!src} aria-label={playing ? "Pause" : "Play"} className="rounded-full bg-primary p-2 text-primary-foreground disabled:opacity-40">
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
            <span className="tabular-nums">{fmt(time)} / {fmt(duration)}</span>
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{name}</span>
            <span className="text-xs text-muted-foreground">Clip: {fmt(trim[0])} – {fmt(trim[1])} ({(trim[1] - trim[0]).toFixed(1)}s)</span>
          </div>
          <div className="relative h-10 rounded bg-muted">
            <div className="absolute inset-y-0 rounded bg-primary/25 border-x-4 border-primary" style={{ left: `{pct(trim[1]) - pct(trim[0])}%` }} />
            <div className="absolute inset-y-0 w-0.5 bg-destructive" style={{ left: `${pct(time)}%` }} />
            <input type="range" aria-label="Timeline" min={0} max={duration || 0} step={0.01} value={time} disabled={!src}
              onChange={(e) => seek(Number(e.target.value))} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <Slider label="Trim start" value={Number(trim[0].toFixed(1))} min={0} max={Number(duration.toFixed(1))} step={0.1} unit="s" onChange={(n) => setTrim([Math.min(n, trim[1]), trim[1]])} />
            <Slider label="Trim end" value={Number(trim[1].toFixed(1))} min={0} max={Number(duration.toFixed(1))} step={0.1} unit="s" onChange={(n) => setTrim([trim[0], Math.max(n, trim[0])])} />
          </div>
        </div>
      </div>
    </div>
  );
}
