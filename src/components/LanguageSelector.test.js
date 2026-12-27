import { fireEvent, render, screen } from "@testing-library/react";
import LanguageSelector from "./LanguageSelector";

const toggle = () => screen.getByRole("button", { name: /CAT/ });

test("CAT opens and closes the list of other languages", () => {
  render(<LanguageSelector />);
  expect(toggle()).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByRole("button", { name: /^ES/ })).toBeNull();

  fireEvent.click(toggle());
  expect(toggle()).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByRole("button", { name: /^ES/ })).toHaveAttribute("aria-disabled", "true");
  // Catalan and Spanish only for now.
  expect(screen.queryByRole("button", { name: /^EN/ })).toBeNull();

  fireEvent.click(toggle());
  expect(toggle()).toHaveAttribute("aria-expanded", "false");
});

test("Escape closes the list and returns focus to CAT", () => {
  render(<LanguageSelector />);
  fireEvent.click(toggle());
  screen.getByRole("button", { name: /^ES/ }).focus();
  fireEvent.keyDown(document.activeElement, { key: "Escape" });
  expect(toggle()).toHaveAttribute("aria-expanded", "false");
  expect(toggle()).toHaveFocus();
});

test("a click outside closes the list", () => {
  render(
    <>
      <LanguageSelector />
      <p>fora</p>
    </>
  );
  fireEvent.click(toggle());
  fireEvent.mouseDown(screen.getByText("fora"));
  expect(toggle()).toHaveAttribute("aria-expanded", "false");
});
