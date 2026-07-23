"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  captureSquareFrame,
  requestLocalCamera,
  stopLocalCamera,
} from "@/src/utils/camera";

export function useLocalCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<"idle" | "asking" | "ready" | "off">("idle");
  const [videoReady, setVideoReady] = useState(false);

  const stop = useCallback(() => {
    stopLocalCamera(streamRef.current);
    streamRef.current = null;
    setVideoReady(false);
  }, []);

  const start = useCallback(async () => {
    stop();
    setStatus("asking");
    const stream = await requestLocalCamera(
      typeof navigator === "undefined" ? undefined : navigator.mediaDevices,
    );
    if (!stream) {
      setStatus("off");
      return false;
    }
    streamRef.current = stream;
    setStatus("ready");
    return true;
  }, [stop]);

  useEffect(() => {
    if (status !== "ready" || !videoRef.current || !streamRef.current) return;
    videoRef.current.srcObject = streamRef.current;
    void videoRef.current.play().catch(() => undefined);
  }, [status]);

  useEffect(() => stop, [stop]);

  const capture = useCallback(() => {
    if (!videoRef.current) return null;
    const image = captureSquareFrame(videoRef.current);
    if (image) {
      stop();
      setStatus("idle");
    }
    return image;
  }, [stop]);

  const showCartoons = useCallback(() => {
    stop();
    setStatus("idle");
  }, [stop]);

  return {
    videoRef,
    status,
    videoReady,
    setVideoReady,
    start,
    stop: showCartoons,
    capture,
    setCameraOff: () => setStatus("off"),
  };
}
