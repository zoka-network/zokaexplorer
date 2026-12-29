import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import SearchBar from "./SearchBar";
import { takeHandedOver } from "@/lib/viewkey";

const Where = () => <output>{useLocation().pathname}</output>;

function search(text: string) {
  render(
    <MemoryRouter>
      <SearchBar />
      <Where />
    </MemoryRouter>,
  );
  fireEvent.change(screen.getByLabelText("Search the chain"), { target: { value: text } });
  fireEvent.click(screen.getByRole("button", { name: "Search" }));
  return screen.getByRole("status").textContent;
}

describe("search box", () => {
  it("hands a view key of any network over in memory, without its quotes", () => {
    expect(search('"zqview2secret"')).toBe("/wallet");
    expect(takeHandedOver()).toBe("zqview2secret");
  });

  it("says what it searches instead of putting unknown text in the URL", () => {
    expect(search("abandon ability able about")).toBe("/");
    expect(screen.getByRole("alert").textContent).toContain("Search a block height");
  });

  it("opens what names something on the chain", () => {
    expect(search("#120")).toBe("/search/%23120");
  });
});
