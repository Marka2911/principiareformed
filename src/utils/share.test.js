import { shareLink } from "./share";

const data = { title: "Demarquia", text: "Plataforma", url: "https://cooprincipia.org/projectes" };

beforeEach(() => {
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: jest.fn().mockResolvedValue() },
    configurable: true,
  });
});

afterEach(() => {
  delete navigator.share;
  delete navigator.canShare;
  delete navigator.clipboard;
});

test("uses the system share sheet when available", async () => {
  navigator.share = jest.fn().mockResolvedValue();
  await expect(shareLink(data)).resolves.toBe("shared");
  expect(navigator.share).toHaveBeenCalledWith(data);
  expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
});

test("a closed share sheet is not treated as a failure and copies nothing", async () => {
  navigator.share = jest.fn().mockRejectedValue(Object.assign(new Error(), { name: "AbortError" }));
  await expect(shareLink(data)).resolves.toBe("cancelled");
  expect(navigator.clipboard.writeText).not.toHaveBeenCalled();
});

test("copies the link when the browser cannot share", async () => {
  await expect(shareLink(data)).resolves.toBe("copied");
  expect(navigator.clipboard.writeText).toHaveBeenCalledWith(data.url);
});

test("copies the link when the share sheet fails", async () => {
  navigator.share = jest.fn().mockRejectedValue(Object.assign(new Error(), { name: "NotAllowedError" }));
  await expect(shareLink(data)).resolves.toBe("copied");
});
