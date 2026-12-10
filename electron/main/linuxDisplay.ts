// The Linux display session and the Chromium switches it needs (issue #1, Marcy 2026-12-10: support X11 users). On
// Wayland the window renders in scRGB (linear, 1.0 = 80 nits), the DS5 app's measured path: KWin 6.6's color manager
// has no "srgb" transfer function, which Chromium's default asks for; scRGB (ext_linear + windows_scrgb) is the one
// that reaches the display, so HDR footage and results show as HDR. In an X11 session (no WAYLAND_DISPLAY) the window
// runs on X11 in SDR: X11 has no HDR, and Resolve users on Linux often stay on X11. X11 is used only when it is the
// session: never forced inside a Wayland session (that crash-looped the GPU process on Marcy's RTX 5080, exit 139;
// rule 13). Pure: index.ts and the tests use it.
import type { LinuxSession } from "../../src/shared/types";

/** The session the window runs in: "wayland" when WAYLAND_DISPLAY is set, else "x11"; null off Linux. */
export function linuxSession(platform: NodeJS.Platform, env: NodeJS.ProcessEnv): LinuxSession | null {
  if (platform !== "linux") return null;
  return env.WAYLAND_DISPLAY ? "wayland" : "x11";
}

/** The Chromium switches (name, value) to append before the app is ready, for a session (none off Linux). */
export function sessionSwitches(session: LinuxSession | null): [string, string][] {
  if (session === "wayland") {
    return [
      ["ozone-platform", "wayland"],
      ["force-color-profile", "scrgb-linear"],
      // follow the desktop's (fractional) display scale
      ["enable-features", "WaylandFractionalScaleV1,WaylandPerSurfaceScale"],
    ];
  }
  // X11: the session's own display, Chromium's default sRGB profile (no HDR on X11)
  if (session === "x11") return [["ozone-platform", "x11"]];
  return [];
}
