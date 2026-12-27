import { fireEvent, render, screen } from "@testing-library/react";
import ValorsTemplate from "./ValorsTemplate";
import valorsDetall from "../data/valorsDetall";
import valors from "../data/valors";

test("every value has its list of variables", () => {
  valors.forEach(({ id }) => expect(valorsDetall[id]?.length).toBeGreaterThan(0));
});

test("Llegir més shows and hides the enumerated variables", () => {
  render(
    <ValorsTemplate valorsTitle="Educació" valorsDescription="…" variables={valorsDetall.educacio} />
  );
  const button = screen.getByRole("button", { name: "Llegir més" });
  expect(button).toHaveAttribute("aria-expanded", "false");
  expect(screen.queryByText(/Dignitat universal/)).not.toBeInTheDocument();

  fireEvent.click(button);
  expect(button).toHaveAttribute("aria-expanded", "true");
  expect(button).toHaveTextContent("Llegir menys");
  expect(screen.getByText(/1\.1\. Dignitat universal/)).toBeInTheDocument();

  fireEvent.click(button);
  expect(screen.queryByText(/Dignitat universal/)).not.toBeInTheDocument();
});

test("no video and no Llegir més button when there is nothing to show", () => {
  const { container } = render(<ValorsTemplate valorsTitle="X" valorsDescription="…" />);
  expect(container.querySelector("iframe")).toBeNull();
  expect(screen.queryByRole("button", { name: /Llegir/ })).toBeNull();
  // Figma shows "Veure Vídeo"; until the video is published it does nothing.
  expect(screen.getByRole("button", { name: "Veure Vídeo" })).toHaveAttribute("aria-disabled", "true");
});
