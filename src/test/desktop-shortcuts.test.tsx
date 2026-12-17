import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useDesktopLessonShortcuts } from "@/lib/desktop-shortcuts";

function Harness({ onChoose, onConfirm }: { onChoose: (choice: string) => void; onConfirm: () => void }) {
  useDesktopLessonShortcuts(true);
  return <main>
    {["First", "Second", "Third", "Fourth"].map(choice => <button key={choice} data-lesson-choice onClick={() => onChoose(choice)}>{choice}</button>)}
    <button data-lesson-confirm onClick={onConfirm}>Confirm</button>
  </main>;
}

describe("desktop lesson shortcuts", () => {
  beforeEach(() => {
    const nativeMatchMedia = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({ ...nativeMatchMedia(query), matches: query.includes("min-width") }));
    vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue([{}] as unknown as DOMRectList);
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it("uses 1–4 to select and Enter to activate that answer", () => {
    const choose = vi.fn();
    render(<Harness onChoose={choose} onConfirm={vi.fn()} />);
    fireEvent.keyDown(window, { key: "2" });
    expect(screen.getByRole("button", { name: "Second" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "Second" })).toHaveClass("desktop-choice-selected");
    expect(choose).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "Enter" });
    expect(choose).toHaveBeenCalledExactlyOnceWith("Second");
  });

  it("uses Enter on an explicit confirmation when no answer is selected", () => {
    const confirm = vi.fn();
    render(<Harness onChoose={vi.fn()} onConfirm={confirm} />);
    fireEvent.keyDown(window, { key: "Enter" });
    expect(confirm).toHaveBeenCalledOnce();
  });
});
