import { useEffect, useRef, useState, type ChangeEvent, type PointerEvent } from "react";
import {
  Brush, Eraser, Slash, Square, Circle, Type, PaintBucket, Pipette,
  RotateCw, FlipHorizontal2, Sun, Contrast, Droplets, Blend, Undo2, Download, Upload, type LucideIcon,
} from "lucide-react";


type ToolId =
  | "brush" | "eraser" | "line" | "rect" | "ellipse" | "text" | "fill" | "picker"
  | "rotate" | "flip" | "brightness" | "contrast" | "grayscale" | "blur" | "undo" | "download";


interface Tool { id: ToolId; name: string; icon: LucideIcon; info: string; action?: boolean }


const TOOLS: Tool[] = [
  { id: "brush", name: "Brush", icon: Brush, info: "Paint freehand strokes with the selected color and size. Click and drag on the canvas." },
  { id: "eraser", name: "Eraser", icon: Eraser, info: "Erase parts of the image back to white. Size controls the eraser width." },
  { id: "line", name: "Line", icon: Slash, info: "Click and drag to draw a straight line." },
  { id: "rect", name: "Rectangle", icon: Square, info: "Click and drag to draw a rectangle outline." },
  { id: "ellipse", name: "Ellipse", icon: Circle, info: "Click and drag to draw an ellipse outline." },
  { id: "text", name: "Text", icon: Type, info: "Click anywhere on the canvas to place text. Size sets the font size." },
  { id: "fill", name: "Fill", icon: PaintBucket, info: "Click an area to flood-fill it with the selected color." },
  { id: "picker", name: "Color picker", icon: Pipette, info: "Click the canvas to pick a color from the image." },
  { id: "rotate", name: "Rotate", icon: RotateCw, info: "Rotate the whole image 90° clockwise.", action: true },
  { id: "flip", name: "Flip", icon: FlipHorizontal2, info: "Mirror the image horizontally.", action: true },
  { id: "brightness", name: "Brighten", icon: Sun, info: "Increase the brightness of the whole image by 15%.", action: true },
  { id: "contrast", name: "Contrast", icon: Contrast, info: "Boost the contrast of the whole image by 20%.", action: true },
  { id: "grayscale", name: "Grayscale", icon: Blend, info: "Convert the image to black and white.", action: true },
  { id: "blur", name: "Blur", icon: Droplets, info: "Soften the whole image with a light blur.", action: true },
  { id: "undo", name: "Undo", icon: Undo2, info: "Step back to the previous version of the image.", action: true },
  { id: "download", name: "Export", icon: Download, info: "Download the current image as a PNG file.", action: true },
];


export function ImageEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const history = useRef<ImageData[]>([]);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [tool, setTool] = useState<ToolId>("brush");
  const [color, setColor] = useState("#1f2937");
  const [size, setSize] = useState(6);
  const [hovered, setHovered] = useState<Tool | null>(null);


  const ctx = () => canvasRef.current?.getContext("2d", { willReadFrequently: true }) ?? null;


  useEffect(() => {
    const c = canvasRef.current, o = overlayRef.current;
    if (!c || !o) return;
    c.width = o.width = 1200; c.height = o.height = 800;
    const g = ctx(); if (!g) return;
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, c.width, c.height);
  }, []);


  const snapshot = () => {
    const g = ctx(), c = canvasRef.current; if (!g || !c) return;
    history.current.push(g.getImageData(0, 0, c.width, c.height));
    if (history.current.length > 30) history.current.shift();
  };


  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current!; const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };


  const applyFilter = (filter: string) => {
    const c = canvasRef.current, g = ctx(); if (!c || !g) return;
    snapshot();
    const tmp = document.createElement("canvas"); tmp.width = c.width; tmp.height = c.height;
    tmp.getContext("2d")!.drawImage(c, 0, 0);
    g.save(); g.filter = filter; g.drawImage(tmp, 0, 0); g.restore();
  };


  const transform = (kind: "rotate" | "flip") => {
    const c = canvasRef.current, o = overlayRef.current, g = ctx(); if (!c || !o || !g) return;
    snapshot();
    const tmp = document.createElement("canvas"); tmp.width = c.width; tmp.height = c.height;
    tmp.getContext("2d")!.drawImage(c, 0, 0);
    if (kind === "rotate") {
      c.width = o.width = tmp.height; c.height = o.height = tmp.width;
      g.translate(c.width, 0); g.rotate(Math.PI / 2); g.drawImage(tmp, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
    } else {
      g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(tmp, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
    }
  };


  const runAction = (id: ToolId) => {
    const c = canvasRef.current, o = overlayRef.current, g = ctx(); if (!c || !g) return;
    switch (id) {
      case "rotate": case "flip": return transform(id);
      case "brightness": return applyFilter("brightness(1.15)");
      case "contrast": return applyFilter("contrast(1.2)");
      case "grayscale": return applyFilter("grayscale(1)");
      case "blur": return applyFilter("blur(2px)");
      case "undo": {
        const prev = history.current.pop(); if (!prev) return;
        if (o) { c.width = o.width = prev.width; c.height = o.height = prev.height; }
        g.putImageData(prev, 0, 0); return;
      }
      case "download": {
        const a = document.createElement("a"); a.download = "image.png"; a.href = c.toDataURL("image/png"); a.click(); return;
      }
    }
  };


  const floodFill = (sx: number, sy: number) => {
    const c = canvasRef.current!, g = ctx()!;
    const img = g.getImageData(0, 0, c.width, c.height); const d = img.data;
    const x0 = Math.floor(sx), y0 = Math.floor(sy); const i0 = (y0 * c.width + x0) * 4;
    const target = [d[i0] ?? 0, d[i0 + 1] ?? 0, d[i0 + 2] ?? 0];
    const fill = [parseInt(color.slice(1, 3), 16), parseInt(color.slice(3, 5), 16), parseInt(color.slice(5, 7), 16)];
    if (target.every((v, k) => Math.abs(v - (fill[k] ?? 0)) < 2)) return;
    const match = (i: number) => Math.abs((d[i] ?? 0) - (target[0] ?? 0)) < 32 && Math.abs((d[i + 1] ?? 0) - (target[1] ?? 0)) < 32 && Math.abs((d[i + 2] ?? 0) - (target[2] ?? 0)) < 32;
    const stack: number[] = [x0, y0];
    while (stack.length) {
      const y = stack.pop()!, x = stack.pop()!;
      if (x < 0 || y < 0 || x >= c.width || y >= c.height) continue;
      const i = (y * c.width + x) * 4; if (!match(i)) continue;
      d[i] = fill[0] ?? 0; d[i + 1] = fill[1] ?? 0; d[i + 2] = fill[2] ?? 0; d[i + 3] = 255;
      stack.push(x + 1, y, x - 1, y, x, y + 1, x, y - 1);
    }
    g.putImageData(img, 0, 0);
  };


  const drawShape = (g: CanvasRenderingContext2D, a: { x: number; y: number }, b: { x: number; y: number }) => {
    g.strokeStyle = color; g.lineWidth = size; g.lineCap = "round"; g.beginPath();
    if (tool === "line") { g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); }
    else if (tool === "rect") g.rect(a.x, a.y, b.x - a.x, b.y - a.y);
    else g.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2, Math.abs(b.y - a.y) / 2, 0, 0, Math.PI * 2);
    g.stroke();
  };


  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const g = ctx(); if (!g) return; const p = pos(e);
    if (tool === "picker") {
      const [r = 0, gg = 0, b = 0] = g.getImageData(p.x, p.y, 1, 1).data;
      setColor("#" + [r, gg, b].map((v) => v.toString(16).padStart(2, "0")).join("")); return;
    }
    snapshot();
    if (tool === "fill") return floodFill(p.x, p.y);
    if (tool === "text") {
      const t = window.prompt("Text to add:"); if (!t) { history.current.pop(); return; }
      g.fillStyle = color; g.font = `${size * 4}px sans-serif`; g.fillText(t, p.x, p.y); return;
    }
    start.current = p; e.currentTarget.setPointerCapture(e.pointerId);
    if (tool === "brush" || tool === "eraser") { g.beginPath(); g.moveTo(p.x, p.y); }
  };


  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const a = start.current, g = ctx(); if (!a || !g) return; const p = pos(e);
    if (tool === "brush" || tool === "eraser") {
      g.strokeStyle = tool === "eraser" ? "#ffffff" : color; g.lineWidth = tool === "eraser" ? size * 3 : size;
      g.lineCap = "round"; g.lineJoin = "round"; g.lineTo(p.x, p.y); g.stroke();
    } else {
      const o = overlayRef.current!, og = o.getContext("2d")!; og.clearRect(0, 0, o.width, o.height); drawShape(og, a, p);
    }
  };


  const onUp = (e: PointerEvent<HTMLCanvasElement>) => {
    const a = start.current, g = ctx(); start.current = null; if (!a || !g) return;
    if (["line", "rect", "ellipse"].includes(tool)) {
      drawShape(g, a, pos(e)); const o = overlayRef.current!; o.getContext("2d")!.clearRect(0, 0, o.width, o.height);
    }
  };


  const onUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; if (!f) return;
    const img = new Image();
    img.onload = () => {
      const c = canvasRef.current, o = overlayRef.current, g = ctx(); if (!c || !o || !g) return;
      snapshot(); c.width = o.width = img.width; c.height = o.height = img.height; g.drawImage(img, 0, 0);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(f); e.target.value = "";
  };


  const selected = TOOLS.find((t) => t.id === tool)!;
  const shown = hovered ?? selected;


  return (
    <div className="grid h-full min-h-0 grid-cols-[220px_minmax(0,1fr)] gap-3">
      <aside className="flex min-h-0 flex-col gap-3">
        <div className="grid grid-cols-4 gap-1 rounded-md border bg-card p-1.5">
          {TOOLS.map((t) => {
            const Icon = t.icon; const active = !t.action && t.id === tool;
            return (
              <button key={t.id} type="button" title={t.name} aria-label={t.name} aria-pressed={t.action ? undefined : active}
                onMouseEnter={() => setHovered(t)} onMouseLeave={() => setHovered(null)}
                onClick={() => (t.action ? runAction(t.id) : setTool(t.id))}
                className={`flex aspect-square items-center justify-center rounded-md transition-colors ${active ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-accent"}`}>
                <Icon className={`size-5`} />
              </button>
            );
          })}
        </div>
        <div className="space-y-3 rounded-md border bg-card p-3 text-sm">
          <label className="flex items-center justify-between gap-2">Color
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-7 w-12 cursor-pointer rounded border bg-transparent" />
          </label>
          <label className="block">Size: {size}
            <input type="range" min={1} max={40} value={size} onChange={(e) => setSize(Number(e.target.value))} className="mt-1 w-full accent-primary" />
          </label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-1.5 hover:bg-accent">
            <Upload className="size-4" /> Open image
            <input type="file" accept="image/*" onChange={onUpload} className="sr-only" />
          </label>
        </div>
        <div className="min-h-0 flex-1 overflow-auto rounded-md border bg-card">
          <h3 className="border-b px-3 py-1.5 text-center text-sm font-semibold">Tool information</h3>
          <div className="p-3 text-sm">
            <p className="flex items-center gap-2 font-medium"><shown.icon className="size-4" />{shown.name}</p>
            <p className="mt-2 text-muted-foreground">{shown.info}</p>
          </div>
        </div>
      </aside>
      <div className="relative flex min-h-0 items-center justify-center overflow-auto rounded-md border-2 bg-muted p-4">
        <div className="relative max-h-full max-w-full">
          <canvas ref={canvasRef} className="block max-h-[calc(100vh-160px)] max-w-full bg-white shadow-md" />
          <canvas ref={overlayRef} data-testid="editor-canvas" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none" />
        </div>
      </div>
    </div>
  );
}
