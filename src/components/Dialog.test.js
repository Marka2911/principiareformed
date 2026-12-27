import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Dialog from "./Dialog";

function Scene({ onClose = () => {} }) {
  const [open, setOpen] = useState(false);
  const close = () => {
    onClose();
    setOpen(false);
  };
  return (
    <>
      <button onClick={() => setOpen(true)}>Obrir</button>
      {open && (
        <Dialog onClose={close} labelledBy="t" backdropClassName="backdrop" className="box">
          <h2 id="t">Títol</h2>
          <button>Primer</button>
          <button>Últim</button>
        </Dialog>
      )}
    </>
  );
}

const openDialog = () => {
  const opener = screen.getByText("Obrir");
  opener.focus();
  fireEvent.click(opener);
  return opener;
};

test("opens as a labelled modal dialog, focuses inside and locks page scroll", () => {
  render(<Scene />);
  openDialog();
  const dialog = screen.getByRole("dialog", { name: "Títol" });
  expect(dialog).toHaveAttribute("aria-modal", "true");
  expect(screen.getByText("Primer")).toHaveFocus();
  expect(document.body.style.overflow).toBe("hidden");
});

test("Escape closes, restores scrolling and returns focus to the opener", () => {
  const onClose = jest.fn();
  render(<Scene onClose={onClose} />);
  const opener = openDialog();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(document.body.style.overflow).toBe("");
  expect(opener).toHaveFocus();
});

test("a click on the backdrop closes, a click inside does not", () => {
  const onClose = jest.fn();
  const { container } = render(<Scene onClose={onClose} />);
  openDialog();
  fireEvent.mouseDown(screen.getByText("Títol"));
  expect(onClose).not.toHaveBeenCalled();
  fireEvent.mouseDown(container.querySelector(".backdrop"));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("Tab and Shift+Tab wrap around inside the dialog", () => {
  render(<Scene />);
  openDialog();
  const first = screen.getByText("Primer");
  const last = screen.getByText("Últim");
  last.focus();
  fireEvent.keyDown(document, { key: "Tab" });
  expect(first).toHaveFocus();
  fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
  expect(last).toHaveFocus();
});
