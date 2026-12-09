import { N } from "./fold";

/**
 * Default = refined from the user's own tuning (bright, near-neutral moonlight, strong glows), pulled
 * back ~15% so the snow keeps some relief instead of clipping to flat white, with a hint of cool
 * blue and a bit more warm lamplight on the snow for cosiness.
 */
export const LIGHT_DEFAULTS = {
  exposure: 1.1,
  amb: 0.16,
  hemi: 1.15,
  key: 0.8,
  fill: 0.6,
  shadow: 0.62,
  tint: 0.82,
  glow: 1.3,
  warm: 0.75,
};

/**
 * Animation state shared between the DOM controls and the 3D scene.
 * Kept outside React so dragging doesn't re-render every frame.
 * f / target are physical slots (N-1 = the room right behind the front cover).
 */
export const book = {
  f: N - 1,
  target: N - 1,
  open: 0,
  openTarget: 0,
  dragging: false,
  /** 0..1, how far the camera has moved in on a journal spot */
  zoom: 0,
  zoomTarget: 0,
  /** world position of the spot being zoomed into */
  zoomAt: [0, 0.5, 0] as [number, number, number],
  /** 0..1, close-up miniature roam camera mode */
  roam: 0,
  roamTarget: 0,
  /** toggleable micro-weather per season (rain / autumn gust / heavy snowfall) */
  weatherAlt: false,
  /** Final user-tuned 3D wall mountain parameters (高低 / 宽窄 / 长短) */
  mountain: {
    height: 0.48,
    width: 1.74,
    length: 1.4,
  },
  /** Final user-tuned Summer hot-air balloons (主粉红球 / 蓝黄小球) */
  balloon: {
    x: 0.05,
    y: 0.88,
    z: 0.17,
    scale: 1.44,
  },
  balloon2: {
    x: 0.05,
    y: 0.6,
    z: 0.13,
    scale: 0.94,
  },
  /** Live-tunable lighting (亮度调节面板). exposure applies to every season, the rest to winter night. */
  light: { ...LIGHT_DEFAULTS },
};

export type LightSettings = {
  /** 冬季亮度 (winter-only overall multiplier) */
  exposure: number;
  /** 冬季环境光 */
  amb: number;
  /** 冬季天空光 (hemisphere) */
  hemi: number;
  /** 冬季月光主光 */
  key: number;
  /** 冬季暖色补光 */
  fill: number;
  /** 背光面亮度 0..1 (hemisphere ground colour, dark navy -> light blue-grey) */
  shadow: number;
  /** 月光色温 0..1 (cool blue -> warm white) */
  tint: number;
  /** 灯光光晕强度 (lamp / lantern / window / gift glow sprites) */
  glow: number;
  /** 暖光灯照明强度 (point lights from lamp / lanterns / cottage / campfire / gift) */
  warm: number;
};
