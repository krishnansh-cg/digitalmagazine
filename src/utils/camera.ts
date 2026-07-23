type CameraDevices = Pick<MediaDevices, "getUserMedia"> | undefined;

export async function requestLocalCamera(
  devices: CameraDevices,
  timeoutMs = 6000,
): Promise<MediaStream | null> {
  if (!devices?.getUserMedia) return null;
  const request = devices.getUserMedia({
    audio: false,
    video: {
      facingMode: "user",
      width: { ideal: 640 },
      height: { ideal: 640 },
    },
  });
  return new Promise((resolve) => {
    let settled = false;
    const timer = globalThis.setTimeout(() => {
      settled = true;
      resolve(null);
    }, timeoutMs);
    void request.then((stream) => {
      if (settled) {
        stopLocalCamera(stream);
        return;
      }
      settled = true;
      globalThis.clearTimeout(timer);
      resolve(stream);
    }).catch(() => {
      if (settled) return;
      settled = true;
      globalThis.clearTimeout(timer);
      resolve(null);
    });
  });
}

export function stopLocalCamera(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

export function captureSquareFrame(
  video: HTMLVideoElement,
  size = 240,
  createCanvas: () => HTMLCanvasElement = () => document.createElement("canvas"),
): string | null {
  if (!video.videoWidth || !video.videoHeight) return null;
  const sourceSize = Math.min(video.videoWidth, video.videoHeight);
  const sourceX = (video.videoWidth - sourceSize) / 2;
  const sourceY = (video.videoHeight - sourceSize) / 2;
  const canvas = createCanvas();
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.translate(size, 0);
  context.scale(-1, 1);
  context.drawImage(
    video,
    sourceX,
    sourceY,
    sourceSize,
    sourceSize,
    0,
    0,
    size,
    size,
  );
  return canvas.toDataURL("image/jpeg", 0.78);
}

export function canRetakeSelfie(selfieCaptures: number) {
  return selfieCaptures === 1;
}
