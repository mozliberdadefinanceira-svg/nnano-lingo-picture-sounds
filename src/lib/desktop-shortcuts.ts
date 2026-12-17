import { useEffect } from "react";

function visible(element: HTMLElement) {
  return !element.hasAttribute("disabled") && element.getAttribute("aria-disabled") !== "true" && element.getClientRects().length > 0;
}

/** Desktop-only choice shortcuts. Number keys select; Enter activates the selection or an explicit confirmation. */
export function useDesktopLessonShortcuts(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || !window.matchMedia("(min-width: 1024px)").matches) return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const main = document.querySelector("main");
      if (!main) return;
      const choices = Array.from(main.querySelectorAll<HTMLElement>("[data-lesson-choice]")).filter(visible);
      if (/^[1-4]$/.test(event.key)) {
        const choice = choices[Number(event.key) - 1];
        if (!choice) return;
        event.preventDefault();
        for (const item of choices) {
          item.classList.remove("desktop-choice-selected");
          item.removeAttribute("data-shortcut-selected");
        }
        choice.classList.add("desktop-choice-selected");
        choice.setAttribute("data-shortcut-selected", "true");
        choice.focus();
        return;
      }
      if (event.key !== "Enter") return;
      const selected = choices.find(choice => choice.getAttribute("data-shortcut-selected") === "true");
      const confirmation = Array.from(main.querySelectorAll<HTMLElement>("[data-lesson-confirm]")).filter(visible)[0];
      const action = selected ?? confirmation;
      if (!action) return;
      event.preventDefault();
      action.click();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
