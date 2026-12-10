import { describe, expect, it } from "vitest";
import { linuxSession, sessionSwitches } from "../../electron/main/linuxDisplay";

describe("linuxSession", () => {
  it("is wayland when WAYLAND_DISPLAY is set", () => {
    expect(linuxSession("linux", { WAYLAND_DISPLAY: "wayland-0", DISPLAY: ":0" })).toBe("wayland");
  });
  it("is x11 in an X11 session (issue #1: Mint's X11 desktop)", () => {
    expect(linuxSession("linux", { DISPLAY: ":0" })).toBe("x11");
    expect(linuxSession("linux", { WAYLAND_DISPLAY: "", DISPLAY: ":0" })).toBe("x11");
  });
  it("is null off Linux", () => {
    expect(linuxSession("win32", { WAYLAND_DISPLAY: "wayland-0" })).toBeNull();
    expect(linuxSession("darwin", {})).toBeNull();
  });
});

describe("sessionSwitches", () => {
  it("renders Wayland in scRGB (HDR) with fractional scaling", () => {
    expect(sessionSwitches("wayland")).toEqual([
      ["ozone-platform", "wayland"],
      ["force-color-profile", "scrgb-linear"],
      ["enable-features", "WaylandFractionalScaleV1,WaylandPerSurfaceScale"],
    ]);
  });
  it("runs X11 on X11 in SDR: no scRGB profile, no Wayland switch", () => {
    const sw = sessionSwitches("x11");
    expect(sw).toEqual([["ozone-platform", "x11"]]);
  });
  it("adds nothing off Linux", () => {
    expect(sessionSwitches(null)).toEqual([]);
  });
});
