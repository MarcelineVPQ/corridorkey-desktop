// The app states the unit tests start from, one typed builder each: sensible defaults (a set-up app with nothing
// to do: ffmpeg found, nothing missing, TensorRT off, the queue empty) plus the overrides a test is about.
import {
  DEFAULT_APPEARANCE,
  DEFAULT_OPTIONS,
  type AppState,
  type ClipInfo,
  type FfmpegState,
  type InstallState,
  type Job,
  type Settings,
  type TrtState,
  type UpdateState,
} from "../../src/shared/types";
import { DEFAULT_TRT_SIZES } from "../../src/shared/trt";

/** A readable 640×360 video clip of 24 frames, /c/<id>.mp4. */
export const clipInfo = (id: string, over: Partial<ClipInfo> = {}): ClipInfo => ({
  path: `/c/${id}.mp4`,
  name: id,
  kind: "video",
  width: 640,
  height: 360,
  fps: 24,
  frames: 24,
  thumb: null,
  companionFirstFrame: null,
  companionHintVideo: null,
  exrFrames: false,
  probeError: null,
  ...over,
});

/** A waiting job for clipInfo(id), with the default options, results in /c/out_<id>. */
export const job = (id: string, over: Partial<Job> = {}): Job => ({
  id,
  clip: clipInfo(id),
  options: { ...DEFAULT_OPTIONS },
  outputDir: `/c/out_${id}`,
  status: "waiting",
  stage: null,
  stageDetail: null,
  framesDone: 0,
  framesTotal: 24,
  framesPerSecond: null,
  memory: null,
  startedAt: null,
  finishedAt: null,
  outputs: [],
  stills: [],
  error: null,
  partial: null,
  log: [],
  ...over,
});

/** The first-run install with nothing missing, idle. */
export const installState = (over: Partial<InstallState> = {}): InstallState => ({
  dir: "/d",
  needRuntime: false,
  needModels: false,
  bytes: 0,
  runtimeBytes: 0,
  modelsBytes: 0,
  gpuOk: true,
  gpuProblem: null,
  runtimeWhat: "",
  amd: false,
  modelSets: [{ name: "2.0.0-onnx.5", installed: true, bytes: 0 }],
  status: "idle",
  step: null,
  done: 0,
  total: 0,
  error: null,
  ...over,
});

/** TensorRT supported, off, nothing to download. */
export const trtState = (over: Partial<TrtState> = {}): TrtState => ({
  supported: true,
  on: false,
  ready: false,
  needLibs: false,
  needProvider: false,
  needModels: false,
  bytes: 0,
  fullBytes: 0,
  status: "idle",
  step: null,
  done: 0,
  total: 0,
  error: null,
  built: [],
  prebuild: { status: "idle", ranges: [], startedAt: null, note: null },
  onDisk: [],
  sizes: [],
  windows: null,
  windowsNote: null,
  scan: { status: "idle", folder: null, clips: 0, found: [], unreadable: 0, capped: false, note: null },
  ...over,
});

/** ffmpeg checked and found. */
export const ffmpegState = (over: Partial<FfmpegState> = {}): FfmpegState => ({
  checked: true,
  ok: true,
  problem: null,
  command: "",
  canInstall: false,
  runHint: "",
  note: null,
  installing: false,
  installError: null,
  ...over,
});

/** The saved settings, as on a first start. */
export const settings = (over: Partial<Settings> = {}): Settings => ({
  lastOptions: DEFAULT_OPTIONS,
  appearance: DEFAULT_APPEARANCE,
  outputRoot: null,
  engineBinary: null,
  modelsDir: null,
  ortLibrary: null,
  tensorrt: false,
  modelSet: "2.0.0-onnx.5",
  vramLimitGb: null,
  cacheRoot: null,
  consoleWriteFolders: [],
  consoleBookmarks: {},
  consoleVariables: {},
  trtSizes: DEFAULT_TRT_SIZES.map((s) => ({ ...s })),
  ...over,
});

export const updateState = (over: Partial<UpdateState> = {}): UpdateState => ({
  feed: null,
  channel: "stable",
  automatic: false,
  status: "idle",
  current: "0.1.0-dev.1",
  latest: null,
  size: null,
  notes: null,
  progress: null,
  error: null,
  errorFrom: null,
  checkedAt: null,
  opensPage: false,
  ...over,
});

/**
 * The whole app state: the engine set up, the install and ffmpeg done, TensorRT off, no jobs, the engine stopped.
 */
export const appState = (over: Partial<AppState> = {}): AppState => ({
  version: "0.1.0-dev.1",
  jobs: [],
  queueRunning: false,
  engine: { status: "stopped", pong: null, error: null },
  gpu: null,
  gpuError: null,
  settings: settings(),
  rustEngine: { ok: true, problems: [] },
  engineFiles: { binary: [], models: [], ort: [] },
  ffmpeg: ffmpegState(),
  install: installState(),
  tensorrt: trtState(),
  storage: null,
  cache: null,
  cacheMissing: null,
  card: null,
  enginePaths: { binary: null, models: null, ort: null },
  desktopPalette: null,
  update: updateState(),
  restartWait: null,
  system: { engineBin: "corridorkey-engine", ortLib: "libonnxruntime.so", platform: "linux", home: "/home/user", display: "wayland" },
  console: { cwd: "/home/user", elevatedUntil: null, running: null, cliFound: true, servers: [], droppedFolders: [] },
  ...over,
});
