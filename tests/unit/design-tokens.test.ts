import { designTokens } from "@/src/design/tokens";

it("locks the approved Bright Archive palette", () => {
  expect(designTokens.color).toEqual({
    obsidian: "#202733",
    graphite: "#414A58",
    warmWhite: "#F4F1E9",
    paperWhite: "#FFFFFF",
    ink: "#1E2633",
    ultraviolet: "#6750A4",
    icyCyan: "#DDECEF",
    archiveSage: "#DDE4DA",
    archiveClay: "#E3D2C2",
    archiveLine: "#D8D3C9",
    success: "#18794E",
    warning: "#A15C00",
    error: "#B42318",
  });
});
