// The app shell: the page and its panel on the left, the rail on the right
// edge (the house layout). Drop clips anywhere.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppState } from "../shared/types";
import { mergeBlocks, type BlockList } from "./console/model";
import { dots, jobToSelect, pageOr, tasksOf, type PageId, setupNeeded } from "../shared/tasks";
import { AppRail } from "./rail/AppRail";
import { railPress } from "./rail/railModel";
import { NARROW } from "./panel/SplitView";
import { usePref } from "./prefs";
import { useTheme } from "./theme/useTheme";
import { QueuePage } from "./pages/QueuePage";
import { EnginePage } from "./pages/EnginePage";
import { ConsolePage } from "./pages/ConsolePage";
import { SettingsPage } from "./pages/SettingsPage";
import { AboutPage } from "./pages/AboutPage";
import { SetupPage } from "./pages/SetupPage";
import { HomeContext } from "./PathText";
import { SdrNotice } from "./SdrNotice";
import { UpdateBanner } from "./UpdateBanner";

export function App() {
  const [state, setState] = useState<AppState | null>(null);
  const [storedPage, setPage] = usePref<PageId>("ck.page", "queue");
  // the stored value is checked: an unknown page would show nothing
  const page = pageOr(storedPage, "queue");
  // Panels start shown (Marcy 2026-10-22: shown is the default); a hide lasts until the page is opened again.
  const [panels, setPanels] = useState<Partial<Record<PageId, boolean>>>({});
  const [focus, setFocus] = useState<{ page: PageId; section: string; n: number } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState(window.innerWidth);
  // the Console's output, kept here so it outlives a switch to another page
  const [consoleBlocks, setConsoleBlocks] = useState<BlockList>({ blocks: [], clearedTo: 0 });

  useEffect(() => {
    void window.ck.getState().then(setState);
    const off = window.ck.onState(setState);
    const offBlocks = window.ck.onConsoleBlocks((blocks) => setConsoleBlocks((old) => mergeBlocks(old, blocks)));
    // The GPU readout runs only while the window is shown (main process gates it).
    const vis = () => window.ck.setVisible(document.visibilityState === "visible");
    vis();
    document.addEventListener("visibilitychange", vis);
    const onResize = () => setWidth(window.innerWidth);
    // lifetime: OK — both removed on unmount
    window.addEventListener("resize", onResize);
    return () => {
      off();
      offBlocks();
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useTheme(state?.settings.appearance ?? { theme: "system", accent: "builtin", glass: false }, state?.desktopPalette ?? null);

  // Select the first clip when nothing (or a removed clip) is selected.
  useEffect(() => {
    if (!state) return;
    // loop: HOT-PATH-OK — the queue's jobs per state push (≤ 10/s while shown)
    if (!selected || !state.jobs.some((j) => j.id === selected)) setSelected(state.jobs[0]?.id ?? null);
  }, [state, selected]);

  // At start: the setup page while setup has work, else never left on it (once per launch; ffmpeg's first check
  // must have answered so a missing ffmpeg counts too)
  const startPage = useRef(false);
  useEffect(() => {
    if (!state || startPage.current || !state.ffmpeg.checked) return;
    startPage.current = true;
    if (setupNeeded(state)) setPage("setup");
    else if (page === "setup") setPage("queue");
  }, [state, page, setPage]);

  const tasks = useMemo(() => (state ? tasksOf(state) : []), [state]);
  const d = useMemo(() => dots(tasks), [tasks]);
  const narrow = width < NARROW;
  // Wide: a panel is shown unless hidden; narrow: it's a drawer, closed unless opened.
  const panelShown = (p: PageId) => panels[p] ?? !narrow;
  const setPanel = useCallback((p: PageId, shown: boolean) => setPanels((old) => ({ ...old, [p]: shown })), [setPanels]);

  const onPress = (pressed: PageId) => {
    const target = d.targets[pressed] ?? null;
    const r = railPress(pressed, page, panelShown(page), target);
    setPage(r.page);
    if (r.panel === "show") setPanel(r.page, true);
    if (r.panel === "hide") setPanel(r.page, false);
    // a deep link holds until the next press (a plain press clears it, so a page opened again doesn't jump back)
    setFocus(r.section ? { page: r.page, section: r.section, n: Date.now() } : null);
    // a queue task about one clip selects it
    const job = jobToSelect(tasks, pressed);
    if (job) setSelected(job);
  };

  if (!state) return null;
  const glass = state.settings.appearance.glass;
  const common = { narrow, glass, hidePanel: () => setPanel(page, false), focus: focus?.page === page ? focus : null };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    // loop: NOT-WORTH — the dropped files, once per drop
    const paths = [...e.dataTransfer.files].map((f) => window.ck.pathForFile(f)).filter(Boolean);
    if (paths.length) {
      void window.ck.addPaths(paths);
      // on the setup page the drop ticks step 3 there; elsewhere the queue shows the new clips
      if (page !== "setup") setPage("queue");
    }
  };

  return (
    <div
      className="shell"
      onDragOver={(e) => {
        e.preventDefault();
        if (!dragging) setDragging(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target || !e.relatedTarget) setDragging(false);
      }}
      onDrop={onDrop}
    >
      <HomeContext.Provider value={state.system.home}>
        <main className="shell-page">
          <UpdateBanner update={state.update} restartWait={state.restartWait} />
          <SdrNotice display={state.system.display} />
          {page === "queue" && <QueuePage state={state} selected={selected} onSelect={setSelected} panelShown={panelShown("queue")} sectionTasks={d.sections} {...common} />}
          {page === "engine" && <EnginePage state={state} panelShown={panelShown("engine")} sectionTasks={d.sections} openSetup={() => setPage("setup")} {...common} />}
          {page === "console" && <ConsolePage state={state} blocks={consoleBlocks} setBlocks={setConsoleBlocks} panelShown={panelShown("console")} {...common} />}
          {page === "settings" && <SettingsPage state={state} panelShown={panelShown("settings")} sectionTasks={d.sections} {...common} />}
          {page === "about" && <AboutPage version={state.version} panelShown={panelShown("about")} {...common} />}
          {page === "setup" && <SetupPage state={state} openQueue={() => setPage("queue")} openGuide={() => setPage("about")} />}
        </main>
      </HomeContext.Provider>
      <AppRail state={state} page={page} pageDots={d.pages} onPress={onPress} glass={glass} windowWidth={width} />
      {dragging && <div className="drop-overlay">Drop to add to the queue</div>}
    </div>
  );
}
