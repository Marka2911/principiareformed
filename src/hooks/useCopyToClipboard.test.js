import { act, renderHook } from "@testing-library/react";
import useCopyToClipboard from "./useCopyToClipboard";

let writeText;

beforeEach(() => {
  writeText = jest.fn().mockResolvedValue();
  Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
  document.execCommand = jest.fn().mockReturnValue(false);
});

afterEach(() => {
  jest.useRealTimers();
  delete navigator.clipboard;
  delete document.execCommand;
});

test("copies the text and reports success", async () => {
  const { result } = renderHook(() => useCopyToClipboard());
  await act(() => result.current.copy("principia.coop@gmail.com"));
  expect(writeText).toHaveBeenCalledWith("principia.coop@gmail.com");
  expect(result.current.status).toBe("copied");
});

test("falls back to execCommand when the Clipboard API refuses", async () => {
  writeText.mockRejectedValue(new Error("denied"));
  document.execCommand.mockReturnValue(true);
  const { result } = renderHook(() => useCopyToClipboard());
  await act(() => result.current.copy("cooprincipia"));
  expect(document.execCommand).toHaveBeenCalledWith("copy");
  expect(result.current.status).toBe("copied");
});

test("reports an error when nothing can copy", async () => {
  writeText.mockRejectedValue(new Error("denied"));
  const { result } = renderHook(() => useCopyToClipboard());
  await act(() => result.current.copy("x"));
  expect(result.current.status).toBe("error");
});

test("returns to idle after resetAfter", async () => {
  jest.useFakeTimers();
  const { result } = renderHook(() => useCopyToClipboard({ resetAfter: 2000 }));
  await act(() => result.current.copy("x"));
  expect(result.current.status).toBe("copied");
  act(() => jest.advanceTimersByTime(2000));
  expect(result.current.status).toBe("idle");
});
