import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import PwaControls from "./PwaControls";

const originalStorage = Object.getOwnPropertyDescriptor(navigator, "storage");

afterEach(() => {
  cleanup();
  if (originalStorage) {
    Object.defineProperty(navigator, "storage", originalStorage);
  } else {
    Reflect.deleteProperty(navigator, "storage");
  }
});

describe("installation de l’application", () => {
  it("affiche un rappel de sauvegarde si le navigateur refuse la persistance", async () => {
    const user = userEvent.setup();
    const prompt = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "storage", {
      configurable: true,
      value: { persist: vi.fn().mockResolvedValue(false) },
    });

    render(<PwaControls />);
    const installEvent = new Event("beforeinstallprompt", {
      cancelable: true,
    });
    Object.defineProperties(installEvent, {
      prompt: { value: prompt },
      userChoice: {
        value: Promise.resolve({ outcome: "accepted", platform: "web" }),
      },
    });
    window.dispatchEvent(installEvent);

    await user.click(await screen.findByRole("button", { name: "Installer" }));

    expect(installEvent.defaultPrevented).toBe(true);
    expect(prompt).toHaveBeenCalledOnce();
    expect(
      await screen.findByText(/Pensez à exporter vos données régulièrement/),
    ).toBeInTheDocument();
  });
});
