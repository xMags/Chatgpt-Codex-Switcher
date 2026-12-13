import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SelectMenu } from "./SelectMenu";

const options = [
  { value: "a", label: "Soonest reset", group: "reset" },
  { value: "b", label: "Latest reset", group: "reset" },
  { value: "c", label: "Most usage left", group: "remaining" },
] as const;

function renderMenu(onChange = vi.fn()) {
  render(
    <div>
      <SelectMenu label="Sort" value="a" options={options} onChange={onChange} />
      <button type="button">Outside</button>
    </div>
  );
  return onChange;
}

describe("SelectMenu", () => {
  it("shows the current choice and picks another with the mouse", async () => {
    const user = userEvent.setup();
    const onChange = renderMenu();

    const trigger = screen.getByRole("button", { name: "Sort: Soonest reset" });
    await user.click(trigger);

    expect(screen.getByRole("option", { name: "Soonest reset" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    await user.click(screen.getByRole("option", { name: "Most usage left" }));

    expect(onChange).toHaveBeenCalledWith("c");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("supports the keyboard and closes on Escape without changing", async () => {
    const user = userEvent.setup();
    const onChange = renderMenu();

    screen.getByRole("button", { name: /Sort/ }).focus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("listbox")).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenCalledWith("c");
  });

  it("closes when clicking outside", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.click(screen.getByRole("button", { name: /Sort/ }));
    await user.click(screen.getByRole("button", { name: "Outside" }));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});
