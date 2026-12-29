// @vitest-environment happy-dom
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

import { useLivePhotoPlayback } from "../../src/renderer/live-photo-overlay";

function PlaybackProbe({ url }: { url: string }) {
  const { playback, onControlDown } = useLivePhotoPlayback(url);
  return createElement("button", { onPointerDown: onControlDown }, playback);
}

it("resets Live Photo playback and cancels a pending hold when the source changes", () => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.createElement("div");
  const root = createRoot(container);
  const show = (url: string) => act(() => {
    root.render(createElement(PlaybackProbe, { url }));
  });
  const press = () => act(() => {
    container.querySelector("button")!.dispatchEvent(new Event("pointerdown", { bubbles: true }));
  });
  try {
    show("first");
    press();
    expect(container.textContent).toBe("holdArming");
    show("second");
    expect(container.textContent).toBe("idle");
    expect(vi.getTimerCount()).toBe(0);
    press();
    act(() => { window.dispatchEvent(new Event("pointerup")); });
    expect(container.textContent).toBe("playingPinned");
    show("first");
    expect(container.textContent).toBe("idle");
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
    vi.useRealTimers();
  }
});
