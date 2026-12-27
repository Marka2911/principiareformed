import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ErrorPage from "./ErrorPage";

test("the 404 page offers the ways back from the design", () => {
  render(
    <MemoryRouter>
      <ErrorPage />
    </MemoryRouter>
  );
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Aquesta pàgina s'ha perdut pel camí.");
  const href = (name) => screen.getByRole("link", { name }).getAttribute("href");
  expect(href("Torna a l'inici")).toBe("/");
  expect(href("Contacta amb nosaltres →")).toBe("/contacte");
  expect(href("Qui som?")).toBe("/qui-som");
  expect(href("Projectes")).toBe("/projectes");
  expect(href("Trajectòria")).toBe("/trajectoria");
});
