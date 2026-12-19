/** What the floating video shows. */
export interface ClockFace {
  clock: string;
  status: string;
}

const W = 480;
const H = 270;

/**
 * The clock drawn as a video, for browsers where only video can float (Safari).
 * Prepared ahead of time, because the click that opens it can't wait for loading.
 */
export function createVideoClock(companionSrc: string, frame: { w: number; h: number }) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const brush = canvas.getContext("2d")!;
  const companion = new Image();
  companion.src = companionSrc;
  const font = getComputedStyle(document.documentElement).getPropertyValue("--font-press-start-2p");

  let face: ClockFace = { clock: "", status: "" };
  const draw = () => {
    brush.imageSmoothingEnabled = false;
    brush.fillStyle = "#8A5A3C";
    brush.fillRect(0, 0, W, H);
    brush.fillStyle = "#3A2620";
    for (let y = 0; y < H; y += 45) brush.fillRect(0, y, W, 4);
    brush.fillRect(0, 0, W, 140);
    brush.textAlign = "center";
    brush.fillStyle = "#FFF7B1";
    brush.font = `${face.clock.length > 5 ? 56 : 80}px ${font}, monospace`;
    if (face.clock) brush.fillText(face.clock, W / 2, 98);
    brush.font = `${face.clock ? 16 : 32}px ${font}, monospace`;
    brush.fillStyle = "#EBCB98";
    brush.fillText(face.status.toUpperCase(), W / 2, face.clock ? 126 : 84);
    const scale = 4;
    if (companion.complete) {
      brush.drawImage(companion, 0, 0, frame.w, frame.h, (W - frame.w * scale) / 2, H - frame.h * scale + 12, frame.w * scale, frame.h * scale);
    }
  };
  companion.onload = draw;
  draw();

  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = canvas.captureStream();
  void video.play().catch(() => {});

  return {
    show(next: ClockFace) {
      if (next.clock === face.clock && next.status === face.status) return;
      face = next;
      draw();
    },
    /** Must be called from a click. */
    async open(onClose: () => void) {
      draw();
      void video.play().catch(() => {});
      await video.requestPictureInPicture();
      video.addEventListener("leavepictureinpicture", onClose, { once: true });
    },
    close: () => document.exitPictureInPicture().catch(() => {}),
  };
}

export type VideoClock = ReturnType<typeof createVideoClock>;
