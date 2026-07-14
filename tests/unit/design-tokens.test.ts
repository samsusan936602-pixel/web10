import { designTokens } from "@/src/design/tokens";

it("locks the approved Obsidian Archive palette", () => {
  expect(designTokens.color).toEqual({
    obsidian: "#0A0B0D",
    graphite: "#15181D",
    warmWhite: "#F5F2EA",
    paperWhite: "#FBFAF6",
    ink: "#16181C",
    ultraviolet: "#7C5CFF",
    icyCyan: "#78E8FF",
    success: "#18794E",
    warning: "#A15C00",
    error: "#B42318",
  });
});
