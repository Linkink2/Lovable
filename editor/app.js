"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const mediaStatus = $("#media-status");

function showMediaError(error) {
  console.error(error);
  mediaStatus.textContent = error instanceof Error ? `Media save failed: ${error.message}` : "Media save failed.";
}

async function saveToSharedMedia(blob, name) {
  if (!window.MakerRowMedia) throw new Error("The shared media library is unavailable.");
  const asset = await window.MakerRowMedia.save(blob, name);
  mediaStatus.textContent = `Saved ${asset.name} for Studio and listings.`;
}

function canvasToBlob(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not export this canvas."));
    }, "image/png");
  });
}

const imageCanvas = $("#image-canvas");
const imageOverlay = $("#image-overlay");
const imageContext = imageCanvas.getContext("2d", { willReadFrequently: true });
const overlayContext = imageOverlay.getContext("2d");
const imageStack = [];
let currentTool = "brush";
let brushColor = $("#brush-color").value;
let brushSize = Number($("#brush-size").value);
let drawingStart = null;

const toolDetails = {
  brush: ["Brush", "Paint freehand strokes with the selected color and size."],
  eraser: ["Eraser", "Erase parts of the image back to white."],
  line: ["Line", "Click and drag to draw a straight line."],
  rect: ["Rectangle", "Click and drag to draw a rectangle outline."],
  ellipse: ["Ellipse", "Click and drag to draw an ellipse outline."],
  text: ["Text", "Click the canvas to place text. Brush size controls the text size."],
  fill: ["Flood fill", "Click an area to fill connected pixels with the selected color."],
  picker: ["Color picker", "Click the canvas to pick a color from the image."],
};

function resetImageCanvas(width = 1200, height = 800) {
  imageCanvas.width = imageOverlay.width = width;
  imageCanvas.height = imageOverlay.height = height;
  imageContext.fillStyle = "#ffffff";
  imageContext.fillRect(0, 0, width, height);
  overlayContext.clearRect(0, 0, width, height);
}

function saveImageHistory() {
  imageStack.push(imageContext.getImageData(0, 0, imageCanvas.width, imageCanvas.height));
  if (imageStack.length > 30) imageStack.shift();
}

function imagePoint(event) {
  const bounds = imageOverlay.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) / bounds.width) * imageCanvas.width,
    y: ((event.clientY - bounds.top) / bounds.height) * imageCanvas.height,
  };
}

function drawShape(context, start, end) {
  context.strokeStyle = brushColor;
  context.lineWidth = brushSize;
  context.lineCap = "round";
  context.beginPath();
  if (currentTool === "line") {
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
  } else if (currentTool === "rect") {
    context.rect(start.x, start.y, end.x - start.x, end.y - start.y);
  } else {
    context.ellipse(
      (start.x + end.x) / 2,
      (start.y + end.y) / 2,
      Math.abs(end.x - start.x) / 2,
      Math.abs(end.y - start.y) / 2,
      0,
      0,
      Math.PI * 2,
    );
  }
  context.stroke();
}

function floodFill(x, y) {
  const image = imageContext.getImageData(0, 0, imageCanvas.width, imageCanvas.height);
  const pixels = image.data;
  const width = image.width;
  const height = image.height;
  const startX = Math.floor(x);
  const startY = Math.floor(y);
  const startIndex = (startY * width + startX) * 4;
  const target = [pixels[startIndex], pixels[startIndex + 1], pixels[startIndex + 2]];
  const fill = [
    parseInt(brushColor.slice(1, 3), 16),
    parseInt(brushColor.slice(3, 5), 16),
    parseInt(brushColor.slice(5, 7), 16),
  ];
  if (target.every((value, index) => Math.abs(value - fill[index]) < 2)) return;

  const visited = new Uint8Array(width * height);
  const stack = [startY * width + startX];
  const matches = (pixel) => {
    const index = pixel * 4;
    return Math.abs(pixels[index] - target[0]) < 32
      && Math.abs(pixels[index + 1] - target[1]) < 32
      && Math.abs(pixels[index + 2] - target[2]) < 32;
  };
  visited[stack[0]] = 1;

  while (stack.length) {
    const pixel = stack.pop();
    const index = pixel * 4;
    pixels[index] = fill[0];
    pixels[index + 1] = fill[1];
    pixels[index + 2] = fill[2];
    pixels[index + 3] = 255;
    const px = pixel % width;
    const py = Math.floor(pixel / width);
    const neighbours = [];
    if (px > 0) neighbours.push(pixel - 1);
    if (px + 1 < width) neighbours.push(pixel + 1);
    if (py > 0) neighbours.push(pixel - width);
    if (py + 1 < height) neighbours.push(pixel + width);
    for (const neighbour of neighbours) {
      if (!visited[neighbour] && matches(neighbour)) {
        visited[neighbour] = 1;
        stack.push(neighbour);
      }
    }
  }
  imageContext.putImageData(image, 0, 0);
}

function applyImageFilter(filter) {
  saveImageHistory();
  const copy = document.createElement("canvas");
  copy.width = imageCanvas.width;
  copy.height = imageCanvas.height;
  copy.getContext("2d").drawImage(imageCanvas, 0, 0);
  imageContext.save();
  imageContext.filter = filter;
  imageContext.drawImage(copy, 0, 0);
  imageContext.restore();
}

function transformImage(kind) {
  saveImageHistory();
  const copy = document.createElement("canvas");
  copy.width = imageCanvas.width;
  copy.height = imageCanvas.height;
  copy.getContext("2d").drawImage(imageCanvas, 0, 0);

  if (kind === "rotate") {
    imageCanvas.width = imageOverlay.width = copy.height;
    imageCanvas.height = imageOverlay.height = copy.width;
    imageContext.translate(imageCanvas.width, 0);
    imageContext.rotate(Math.PI / 2);
    imageContext.drawImage(copy, 0, 0);
  } else {
    imageContext.translate(imageCanvas.width, 0);
    imageContext.scale(-1, 1);
    imageContext.drawImage(copy, 0, 0);
  }
  imageContext.setTransform(1, 0, 0, 1, 0, 0);
}

async function runImageAction(action) {
  switch (action) {
    case "rotate":
      transformImage("rotate");
      break;
    case "flip":
      transformImage("flip");
      break;
    case "brightness":
      applyImageFilter("brightness(1.15)");
      break;
    case "contrast":
      applyImageFilter("contrast(1.2)");
      break;
    case "grayscale":
      applyImageFilter("grayscale(1)");
      break;
    case "blur":
      applyImageFilter("blur(2px)");
      break;
    case "undo": {
      const previous = imageStack.pop();
      if (previous) {
        imageCanvas.width = imageOverlay.width = previous.width;
        imageCanvas.height = imageOverlay.height = previous.height;
        imageContext.putImageData(previous, 0, 0);
      }
      break;
    }
    case "download": {
      const link = document.createElement("a");
      link.download = "image.png";
      link.href = imageCanvas.toDataURL("image/png");
      link.click();
      break;
    }
    case "save":
      await saveToSharedMedia(await canvasToBlob(imageCanvas), "edited-image.png");
      break;
    default:
      break;
  }
}

$("#image-tools").addEventListener("click", (event) => {
  const button = event.target.closest("[data-tool]");
  if (!button) return;
  currentTool = button.dataset.tool;
  $$("#image-tools [data-tool]").forEach((item) => item.classList.toggle("is-selected", item === button));
  $("#tool-name").textContent = toolDetails[currentTool][0];
  $("#tool-info").textContent = toolDetails[currentTool][1];
});

$("#image-tools").addEventListener("pointerover", (event) => {
  const button = event.target.closest("[data-tool]");
  if (!button) return;
  $("#tool-name").textContent = toolDetails[button.dataset.tool][0];
  $("#tool-info").textContent = toolDetails[button.dataset.tool][1];
});

$("#image-tools").addEventListener("pointerleave", () => {
  $("#tool-name").textContent = toolDetails[currentTool][0];
  $("#tool-info").textContent = toolDetails[currentTool][1];
});

$("#brush-color").addEventListener("input", (event) => {
  brushColor = event.target.value;
});
$("#brush-size").addEventListener("input", (event) => {
  brushSize = Number(event.target.value);
  $("#brush-size-value").value = brushSize;
  $("#brush-size-value").textContent = brushSize;
});
$$("[data-image-action]").forEach((button) => {
  button.addEventListener("click", () => runImageAction(button.dataset.imageAction).catch(showMediaError));
});

$("#image-file").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  const image = new Image();
  const objectUrl = URL.createObjectURL(file);
  image.onload = () => {
    saveImageHistory();
    imageCanvas.width = imageOverlay.width = image.naturalWidth;
    imageCanvas.height = imageOverlay.height = image.naturalHeight;
    imageContext.drawImage(image, 0, 0);
    URL.revokeObjectURL(objectUrl);
  };
  image.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    window.alert("This image could not be opened.");
  };
  image.src = objectUrl;
  event.target.value = "";
});

imageOverlay.addEventListener("pointerdown", (event) => {
  const point = imagePoint(event);
  if (currentTool === "picker") {
    const pixel = imageContext.getImageData(Math.floor(point.x), Math.floor(point.y), 1, 1).data;
    brushColor = `#${[pixel[0], pixel[1], pixel[2]].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
    $("#brush-color").value = brushColor;
    return;
  }
  saveImageHistory();
  if (currentTool === "fill") {
    floodFill(point.x, point.y);
    return;
  }
  if (currentTool === "text") {
    const text = window.prompt("Text to add:");
    if (!text) {
      imageStack.pop();
      return;
    }
    imageContext.fillStyle = brushColor;
    imageContext.font = `${brushSize * 4}px sans-serif`;
    imageContext.fillText(text, point.x, point.y);
    return;
  }
  drawingStart = point;
  imageOverlay.setPointerCapture(event.pointerId);
  if (currentTool === "brush" || currentTool === "eraser") {
    imageContext.beginPath();
    imageContext.moveTo(point.x, point.y);
  }
});

imageOverlay.addEventListener("pointermove", (event) => {
  if (!drawingStart) return;
  const point = imagePoint(event);
  if (currentTool === "brush" || currentTool === "eraser") {
    imageContext.strokeStyle = currentTool === "eraser" ? "#ffffff" : brushColor;
    imageContext.lineWidth = currentTool === "eraser" ? brushSize * 3 : brushSize;
    imageContext.lineCap = "round";
    imageContext.lineJoin = "round";
    imageContext.lineTo(point.x, point.y);
    imageContext.stroke();
  } else {
    overlayContext.clearRect(0, 0, imageOverlay.width, imageOverlay.height);
    drawShape(overlayContext, drawingStart, point);
  }
});

function endImageStroke(event) {
  if (!drawingStart) return;
  if (["line", "rect", "ellipse"].includes(currentTool)) {
    drawShape(imageContext, drawingStart, imagePoint(event));
    overlayContext.clearRect(0, 0, imageOverlay.width, imageOverlay.height);
  }
  drawingStart = null;
}
imageOverlay.addEventListener("pointerup", endImageStroke);
imageOverlay.addEventListener("pointercancel", endImageStroke);
resetImageCanvas();

const modeButtons = $$(".mode-tab");
modeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const isImageMode = button.dataset.mode === "image";
    $("#image-editor").hidden = !isImageMode;
    $("#video-editor").hidden = isImageMode;
    modeButtons.forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
  });
});

const video = $("#video-preview");
const videoFrame = $("#video-frame");
const videoFileInput = $("#video-file");
let currentVideoFile = null;
const videoTimeline = $("#video-timeline");
const trimStartInput = $("#trim-start");
const trimEndInput = $("#trim-end");
const videoSettings = $("#video-settings");
let videoObjectUrl = null;
let videoDuration = 0;
let trimStart = 0;
let trimEnd = 0;
let videoLoop = false;
let videoRotation = 0;
let flipHorizontal = false;
let flipVertical = false;
let videoZoom = 100;
let playbackRate = 1;
let videoMuted = false;
let videoVolume = 1;
let captionText = "";
let captionSize = 32;
let captionColor = "#ffffff";
let captionPosition = "bottom";

const defaultAdjustments = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  hue: 0,
  blur: 0,
  grayscale: 0,
  sepia: 0,
  invert: 0,
  opacity: 100,
};
const adjustments = { ...defaultAdjustments };
const adjustmentSliders = [
  ["brightness", "Brightness", 0, 200, "%"],
  ["contrast", "Contrast", 0, 200, "%"],
  ["saturate", "Saturation", 0, 300, "%"],
  ["hue", "Hue shift", -180, 180, "°"],
  ["blur", "Blur", 0, 10, "px"],
  ["grayscale", "Grayscale", 0, 100, "%"],
  ["sepia", "Sepia", 0, 100, "%"],
  ["invert", "Invert", 0, 100, "%"],
  ["opacity", "Opacity", 0, 100, "%"],
];
const presets = {
  Original: {},
  Vivid: { saturate: 160, contrast: 115 },
  Noir: { grayscale: 100, contrast: 140 },
  Vintage: { sepia: 60, contrast: 90, brightness: 105 },
  Cool: { hue: 25, saturate: 110 },
  Warm: { hue: -15, sepia: 25 },
};

function formatTime(seconds) {
  const safeSeconds = Number.isFinite(seconds) ? Math.max(0, seconds) : 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = (safeSeconds % 60).toFixed(1).padStart(4, "0");
  return `${minutes}:${remainder}`;
}

function cssFilter() {
  return `brightness(${adjustments.brightness}%) contrast(${adjustments.contrast}%) `
    + `saturate(${adjustments.saturate}%) hue-rotate(${adjustments.hue}deg) `
    + `blur(${adjustments.blur}px) grayscale(${adjustments.grayscale}%) `
    + `sepia(${adjustments.sepia}%) invert(${adjustments.invert}%) opacity(${adjustments.opacity}%)`;
}

function updateVideoAppearance() {
  video.style.filter = cssFilter();
  video.style.transform = `rotate(${videoRotation}deg) scaleX(${flipHorizontal ? -1 : 1}) `
    + `scaleY(${flipVertical ? -1 : 1}) scale(${videoZoom / 100})`;
  $("#video-caption").textContent = captionText;
  $("#video-caption").hidden = !captionText;
  $("#video-caption").dataset.position = captionPosition;
  $("#video-caption").style.color = captionColor;
  $("#video-caption").style.fontSize = `${captionSize}px`;
}

function setVideoError(message, error) {
  $("#video-title").textContent = message;
  $("#clip-name").textContent = message;
  if (error) console.error(error);
}

function updateVideoTime() {
  const current = video.currentTime || 0;
  $("#current-time").textContent = formatTime(current);
  videoTimeline.value = String(current);
  $("#trim-start-value").textContent = formatTime(trimStart);
  $("#trim-end-value").textContent = formatTime(trimEnd);
}

function seekVideo(time) {
  if (!video.src || !videoDuration) return;
  video.currentTime = Math.max(trimStart, Math.min(trimEnd || videoDuration, time));
}

function setAdjustments(values) {
  Object.assign(adjustments, defaultAdjustments, values);
  updateVideoAppearance();
  $$("[data-adjust]", videoSettings).forEach((input) => {
    input.value = adjustments[input.dataset.adjust];
    const output = $(`[data-output="${input.dataset.adjust}"]`, videoSettings);
    if (output) output.textContent = `${input.value}${input.dataset.unit}`;
  });
  $$(".preset-button", videoSettings).forEach((button) => {
    button.classList.toggle("is-selected", Object.keys(values).length === 0 ? button.dataset.preset === "Original" : false);
  });
}

function renderSettings(panel) {
  if (panel === "adjust") {
    const sliderMarkup = adjustmentSliders.map(([key, label, min, max, unit]) => `
      <label class="range-control">
        <span>${label}<output data-output="${key}">${adjustments[key]}${unit}</output></span>
        <input type="range" min="${min}" max="${max}" value="${adjustments[key]}" data-adjust="${key}" data-unit="${unit}">
      </label>`).join("");
    const presetMarkup = Object.keys(presets).map((name) =>
      `<button class="preset-button${name === "Original" ? " is-selected" : ""}" type="button" data-preset="${name}">${name}</button>`,
    ).join("");
    videoSettings.innerHTML = `<div class="preset-grid">${presetMarkup}</div>${sliderMarkup}`;
  } else if (panel === "transform") {
    videoSettings.innerHTML = `
      <label class="range-control"><span>Rotation<output data-value="rotation">${videoRotation}°</output></span><input type="range" min="0" max="359" value="${videoRotation}" data-video-value="rotation"></label>
      <label class="range-control"><span>Zoom<output data-value="zoom">${videoZoom}%</output></span><input type="range" min="50" max="300" value="${videoZoom}" data-video-value="zoom"></label>
      <label class="range-control"><span>Playback speed<output data-value="speed">${playbackRate}x</output></span><input type="range" min="0.25" max="4" step="0.25" value="${playbackRate}" data-video-value="speed"></label>`;
  } else if (panel === "audio") {
    videoSettings.innerHTML = `
      <button class="button button-secondary" type="button" data-audio-action="mute">${videoMuted ? "Unmute audio" : "Mute audio"}</button>
      <label class="range-control" style="margin-top:14px"><span>Volume<output data-value="volume">${Math.round(videoVolume * 100)}%</output></span><input type="range" min="0" max="100" value="${Math.round(videoVolume * 100)}" data-video-value="volume"></label>
      <label class="settings-inline">Keep pitch when speed changes<input type="checkbox" data-audio-action="pitch" checked></label>`;
  } else {
    videoSettings.innerHTML = `
      <label class="settings-field">Caption<input type="text" maxlength="160" placeholder="Type a caption..." data-caption="text"></label>
      <label class="range-control"><span>Font size<output data-value="caption-size">${captionSize}px</output></span><input type="range" min="12" max="96" value="${captionSize}" data-video-value="caption-size"></label>
      <label class="settings-inline">Text color<input type="color" value="${captionColor}" data-caption="color"></label>
      <div class="segmented" aria-label="Caption position">${["top", "center", "bottom"].map((position) =>
        `<button type="button" data-caption-position="${position}" class="${position === captionPosition ? "is-selected" : ""}">${position}</button>`,
      ).join("")}</div>`;
  }
}

function updateTimelineControls() {
  const hasVideo = Boolean(video.src);
  $("#play-button").disabled = !hasVideo;
  $("#save-frame").disabled = !hasVideo;
  videoTimeline.disabled = !hasVideo;
  trimStartInput.disabled = !hasVideo;
  trimEndInput.disabled = !hasVideo;
}

async function takeVideoSnapshot() {
  if (!video.videoWidth || !video.videoHeight) return;
  const swapsDimensions = Math.abs(videoRotation % 180) === 90;
  const output = document.createElement("canvas");
  output.width = swapsDimensions ? video.videoHeight : video.videoWidth;
  output.height = swapsDimensions ? video.videoWidth : video.videoHeight;
  const context = output.getContext("2d");
  context.filter = cssFilter();
  context.translate(output.width / 2, output.height / 2);
  context.rotate((videoRotation * Math.PI) / 180);
  context.scale(flipHorizontal ? -1 : 1, flipVertical ? -1 : 1);
  context.drawImage(video, -video.videoWidth / 2, -video.videoHeight / 2);
  if (captionText) {
    const y = captionPosition === "top"
      ? output.height * 0.12
      : captionPosition === "center" ? output.height / 2 : output.height * 0.92;
    context.filter = "none";
    context.fillStyle = captionColor;
    context.font = `bold ${captionSize * (output.height / 400)}px sans-serif`;
    context.textAlign = "center";
    context.shadowColor = "rgba(0,0,0,.8)";
    context.shadowBlur = 4;
    context.fillText(captionText, output.width / 2, y, output.width * 0.9);
  }
  const link = document.createElement("a");
  const filename = `frame-${(video.currentTime || 0).toFixed(1)}s.png`;
  link.download = filename;
  link.href = output.toDataURL("image/png");
  link.click();
  await saveToSharedMedia(await canvasToBlob(output), filename);
}

videoFileInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;
  currentVideoFile = file;
  $("#save-video-source").disabled = false;
  if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
  video.pause();
  videoObjectUrl = URL.createObjectURL(file);
  video.src = videoObjectUrl;
  video.load();
  $("#video-title").textContent = file.name;
  $("#clip-name").textContent = file.name;
  $("#video-empty").hidden = true;
  updateTimelineControls();
  event.target.value = "";
});

$("#save-video-source").addEventListener("click", () => {
  if (!currentVideoFile) return;
  saveToSharedMedia(currentVideoFile, currentVideoFile.name).catch(showMediaError);
});
$("#save-frame").addEventListener("click", () => takeVideoSnapshot().catch(showMediaError));

video.addEventListener("loadedmetadata", () => {
  videoDuration = video.duration;
  trimStart = 0;
  trimEnd = videoDuration;
  videoTimeline.max = String(videoDuration);
  trimStartInput.max = trimEndInput.max = String(videoDuration);
  trimStartInput.value = "0";
  trimEndInput.value = String(videoDuration);
  $("#total-time").textContent = formatTime(videoDuration);
  video.playbackRate = playbackRate;
  video.volume = videoVolume;
  video.muted = videoMuted;
  updateTimelineControls();
  updateVideoTime();
});
video.addEventListener("error", () => {
  setVideoError("This video could not be opened. Try another file.");
});
video.addEventListener("timeupdate", () => {
  if (video.currentTime >= trimEnd && trimEnd > trimStart) {
    if (videoLoop) video.currentTime = trimStart;
    else video.pause();
  }
  updateVideoTime();
});
video.addEventListener("play", () => {
  $("#play-button").textContent = "Pause";
  $("#play-button").setAttribute("aria-label", "Pause");
});
video.addEventListener("pause", () => {
  $("#play-button").textContent = "Play";
  $("#play-button").setAttribute("aria-label", "Play");
});
video.addEventListener("click", () => {
  if (video.paused) video.play().catch((error) => setVideoError("Unable to play this video.", error));
  else video.pause();
});

function toggleVideoPlayback() {
  if (!video.src) return;
  if (video.paused) {
    if (video.currentTime >= trimEnd) video.currentTime = trimStart;
    video.play().catch((error) => setVideoError("Unable to play this video.", error));
  } else {
    video.pause();
  }
}
$("#play-button").addEventListener("click", toggleVideoPlayback);
videoTimeline.addEventListener("input", (event) => seekVideo(Number(event.target.value)));
trimStartInput.addEventListener("input", (event) => {
  trimStart = Math.min(Number(event.target.value), trimEnd);
  if (video.currentTime < trimStart) video.currentTime = trimStart;
  updateVideoTime();
});
trimEndInput.addEventListener("input", (event) => {
  trimEnd = Math.max(Number(event.target.value), trimStart);
  if (video.currentTime > trimEnd) video.currentTime = trimEnd;
  updateVideoTime();
});

$$("[data-video-action]").forEach((button) => {
  button.addEventListener("click", () => {
    switch (button.dataset.videoAction) {
      case "start": seekVideo(trimStart); break;
      case "prev": seekVideo(video.currentTime - 1 / 30); break;
      case "next": seekVideo(video.currentTime + 1 / 30); break;
      case "end": seekVideo(trimEnd); break;
      case "loop":
        videoLoop = !videoLoop;
        button.setAttribute("aria-pressed", String(videoLoop));
        button.classList.toggle("is-selected", videoLoop);
        break;
      case "rotate":
        videoRotation = (videoRotation + 90) % 360;
        updateVideoAppearance();
        break;
      case "flip-h":
        flipHorizontal = !flipHorizontal;
        button.classList.toggle("is-selected", flipHorizontal);
        updateVideoAppearance();
        break;
      case "flip-v":
        flipVertical = !flipVertical;
        button.classList.toggle("is-selected", flipVertical);
        updateVideoAppearance();
        break;
      case "trim-start":
        trimStart = Math.min(video.currentTime, trimEnd);
        trimStartInput.value = String(trimStart);
        updateVideoTime();
        break;
      case "trim-end":
        trimEnd = Math.max(video.currentTime, trimStart);
        trimEndInput.value = String(trimEnd);
        updateVideoTime();
        break;
      case "snapshot": takeVideoSnapshot().catch(showMediaError); break;
      case "reset":
        setAdjustments({});
        videoRotation = 0;
        flipHorizontal = false;
        flipVertical = false;
        videoZoom = 100;
        playbackRate = 1;
        captionText = "";
        captionSize = 32;
        captionColor = "#ffffff";
        captionPosition = "bottom";
        video.playbackRate = playbackRate;
        updateVideoAppearance();
        renderSettings($(".subtab.is-active").dataset.panel);
        $(`[data-video-action="flip-h"]`).classList.remove("is-selected");
        $(`[data-video-action="flip-v"]`).classList.remove("is-selected");
        break;
      default: break;
    }
  });
});

$$(".subtab").forEach((button) => {
  button.addEventListener("click", () => {
    $$(".subtab").forEach((tab) => {
      const active = tab === button;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    renderSettings(button.dataset.panel);
  });
});

videoSettings.addEventListener("input", (event) => {
  const target = event.target;
  if (target.dataset.adjust) {
    adjustments[target.dataset.adjust] = Number(target.value);
    $(`[data-output="${target.dataset.adjust}"]`, videoSettings).textContent = `${target.value}${target.dataset.unit}`;
    updateVideoAppearance();
  } else if (target.dataset.videoValue) {
    const value = Number(target.value);
    switch (target.dataset.videoValue) {
      case "rotation": videoRotation = value; target.previousElementSibling.lastElementChild.textContent = `${value}°`; break;
      case "zoom": videoZoom = value; target.previousElementSibling.lastElementChild.textContent = `${value}%`; break;
      case "speed":
        playbackRate = value;
        video.playbackRate = value;
        target.previousElementSibling.lastElementChild.textContent = `${value}x`;
        break;
      case "volume":
        videoVolume = value / 100;
        video.volume = videoVolume;
        target.previousElementSibling.lastElementChild.textContent = `${value}%`;
        break;
      case "caption-size":
        captionSize = value;
        target.previousElementSibling.lastElementChild.textContent = `${value}px`;
        break;
      default: break;
    }
    updateVideoAppearance();
  }
});

videoSettings.addEventListener("change", (event) => {
  const target = event.target;
  if (target.dataset.preset) {
    setAdjustments(presets[target.dataset.preset]);
    $$(".preset-button", videoSettings).forEach((button) => {
      button.classList.toggle("is-selected", button === target);
    });
  } else if (target.dataset.caption === "text") {
    captionText = target.value;
    updateVideoAppearance();
  } else if (target.dataset.caption === "color") {
    captionColor = target.value;
    updateVideoAppearance();
  } else if (target.dataset.audioAction === "pitch") {
    video.preservesPitch = target.checked;
  }
});

videoSettings.addEventListener("input", (event) => {
  if (event.target.dataset.caption === "text") {
    captionText = event.target.value;
    updateVideoAppearance();
  } else if (event.target.dataset.caption === "color") {
    captionColor = event.target.value;
    updateVideoAppearance();
  }
});

videoSettings.addEventListener("click", (event) => {
  const presetButton = event.target.closest("[data-preset]");
  if (presetButton) {
    setAdjustments(presets[presetButton.dataset.preset]);
    $$(".preset-button", videoSettings).forEach((button) => {
      button.classList.toggle("is-selected", button === presetButton);
    });
    return;
  }
  const positionButton = event.target.closest("[data-caption-position]");
  if (positionButton) {
    captionPosition = positionButton.dataset.captionPosition;
    $$(".segmented button", videoSettings).forEach((button) => button.classList.toggle("is-selected", button === positionButton));
    updateVideoAppearance();
    return;
  }
  const audioButton = event.target.closest('[data-audio-action="mute"]');
  if (audioButton) {
    videoMuted = !videoMuted;
    video.muted = videoMuted;
    audioButton.textContent = videoMuted ? "Unmute audio" : "Mute audio";
  }
});

renderSettings("adjust");
updateVideoAppearance();
updateTimelineControls();
window.addEventListener("beforeunload", () => {
  if (videoObjectUrl) URL.revokeObjectURL(videoObjectUrl);
});
