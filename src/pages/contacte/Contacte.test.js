import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Contacte, { buildMail } from "./Contacte";

const formData = (fields) => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => data.append(key, value));
  return data;
};

const decode = (href) => {
  const url = new URL(href);
  return {
    to: url.pathname,
    subject: url.searchParams.get("subject"),
    body: url.searchParams.get("body"),
  };
};

test("a suggestion link pre-fills the message", () => {
  const text = "Hola, considero que hauríeu de tenir en compte dins dels vostres valors…";
  render(
    <MemoryRouter initialEntries={[`/contacte?missatge=${encodeURIComponent(text)}`]}>
      <Contacte />
    </MemoryRouter>
  );
  expect(screen.getByLabelText("Missatge")).toHaveValue(text);
});

test("the form fields are labelled and the required ones are marked", () => {
  render(
    <MemoryRouter initialEntries={["/contacte"]}>
      <Contacte />
    </MemoryRouter>
  );
  expect(screen.getByLabelText("Nom complet")).toBeRequired();
  expect(screen.getByLabelText("Correu electrònic")).toBeRequired();
  expect(screen.getByLabelText("Missatge")).toBeRequired();
  expect(screen.getByLabelText("Assumpte")).not.toBeRequired();
});

test("builds a mailto link with every field, accents intact", () => {
  const mail = decode(
    buildMail(
      formData({
        nom: "Anna Puig",
        organitzacio: "Cooperativa La Fàbrica",
        correu: "anna@exemple.cat",
        assumpte: "Col·laboració",
        missatge: "Hola!\nParlem-ne.",
        butlleti: "on",
      })
    )
  );
  expect(mail.to).toBe("principia.coop@gmail.com");
  expect(mail.subject).toBe("Col·laboració");
  expect(mail.body).toBe(
    "Nom: Anna Puig\nOrganització / Cooperativa: Cooperativa La Fàbrica\nCorreu electrònic: anna@exemple.cat\n\nHola!\nParlem-ne.\n\nVull rebre el butlletí i actualitzacions de projectes."
  );
});

test("leaves out empty optional fields and uses a default subject", () => {
  const mail = decode(buildMail(formData({ nom: "Anna", correu: "a@b.cat", missatge: "Hola" })));
  expect(mail.subject).toBe("Contacte des de la web");
  expect(mail.body).toBe("Nom: Anna\nCorreu electrònic: a@b.cat\n\nHola");
});
