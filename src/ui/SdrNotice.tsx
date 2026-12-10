// The X11 session's notice, pinned above every page (issue #1): in an X11 session the window is SDR (X11 has no HDR;
// electron/main/linuxDisplay.ts), so HDR clips show tone-mapped. Keying and the files written are the same. Got it
// hides it for good on this computer (localStorage). Idle cost: none (renders with the state push; no timers).
import type { LinuxSession } from "../shared/types";
import { usePref } from "./prefs";

/** Set once the X11 notice is dismissed (localStorage). */
export const DISMISSED_SDR = "ck.dismissedSdrNotice";

export function SdrNotice({ display }: { display: LinuxSession | null }) {
  const [dismissed, setDismissed] = usePref<boolean>(DISMISSED_SDR, false);
  if (display !== "x11" || dismissed === true) return null;
  return (
    <section className="notice pinned-banner" aria-label="Display">
      <p>This is an X11 session, so HDR clips are shown in SDR. Keying and the files it writes are the same. For HDR, log in to a Wayland session.</p>
      <div className="btn-row">
        <button type="button" className="btn small" onClick={() => setDismissed(true)}>
          Got it
        </button>
      </div>
    </section>
  );
}
