import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AddAccountModal } from "./AddAccountModal";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolver) => {
    resolve = resolver;
  });
  return { promise, resolve };
}

function renderModal(overrides: Partial<React.ComponentProps<typeof AddAccountModal>> = {}) {
  const props: React.ComponentProps<typeof AddAccountModal> = {
    isOpen: true,
    onClose: vi.fn(),
    onImportFile: vi.fn().mockResolvedValue(undefined),
    onStartOAuth: vi.fn().mockResolvedValue({ auth_url: "https://example.com/login" }),
    onCompleteOAuth: vi.fn().mockResolvedValue(undefined),
    onCancelOAuth: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };

  return { ...render(<AddAccountModal {...props} />), props };
}

describe("AddAccountModal", () => {
  it("cancels OAuth startup when the modal closes before a login link is ready", () => {
    const startup = deferred<{ auth_url: string }>();
    const onCancelOAuth = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();
    renderModal({
      onStartOAuth: vi.fn().mockReturnValue(startup.promise),
      onCancelOAuth,
      onClose,
    });

    fireEvent.click(screen.getByRole("button", { name: "Create sign-in link" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onCancelOAuth).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("cancels OAuth startup when switching to file import", () => {
    const startup = deferred<{ auth_url: string }>();
    const onCancelOAuth = vi.fn().mockResolvedValue(undefined);
    renderModal({
      onStartOAuth: vi.fn().mockReturnValue(startup.promise),
      onCancelOAuth,
    });

    fireEvent.click(screen.getByRole("button", { name: "Create sign-in link" }));
    fireEvent.click(screen.getByRole("button", { name: "Import file" }));

    expect(onCancelOAuth).toHaveBeenCalledOnce();
    expect(screen.getByText("auth.json file")).toBeInTheDocument();
  });

  it("closes on Escape", () => {
    const { props } = renderModal();

    fireEvent.keyDown(window, { key: "Escape" });

    expect(props.onClose).toHaveBeenCalledOnce();
  });

  it("shows the sign-in link actions instead of the footer button while waiting", async () => {
    const completion = deferred<unknown>();
    renderModal({ onCompleteOAuth: vi.fn().mockReturnValue(completion.promise) });

    fireEvent.click(screen.getByRole("button", { name: "Create sign-in link" }));

    expect(await screen.findByText("Waiting for you to sign in")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open in browser" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Create sign-in link" })).not.toBeInTheDocument();
  });
});
