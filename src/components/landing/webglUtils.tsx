"use client";

import React, { useSyncExternalStore } from "react";

let cachedWebglSupport: boolean | null = null;

function getClientWebglSnapshot(): boolean | null {
  if (typeof window === "undefined") return null;
  if (cachedWebglSupport !== null) return cachedWebglSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false });
    cachedWebglSupport = gl !== null;
  } catch {
    cachedWebglSupport = false;
  }
  return cachedWebglSupport;
}

function getServerWebglSnapshot(): boolean | null {
  return null;
}

function subscribeNoop(): () => void {
  return () => {};
}

export function useWebglSupport(): boolean | null {
  return useSyncExternalStore(
    subscribeNoop,
    getClientWebglSnapshot,
    getServerWebglSnapshot,
  );
}

export interface WebglErrorBoundaryProps {
  onError: () => void;
  children: React.ReactNode;
}

interface WebglErrorBoundaryState {
  hasError: boolean;
}

export class WebglErrorBoundary extends React.Component<
  WebglErrorBoundaryProps,
  WebglErrorBoundaryState
> {
  constructor(props: WebglErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebglErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
