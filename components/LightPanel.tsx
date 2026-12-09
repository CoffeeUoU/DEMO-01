"use client";

import { useEffect, useState } from "react";
import { book, LIGHT_DEFAULTS, type LightSettings } from "@/lib/store";

const STORAGE_KEY = "unfold.light.v6";

type Row = { key: keyof LightSettings; label: string; hint: string; min: number; max: number; step: number };

const ROWS: Row[] = [
  { key: "exposure", label: "冬季亮度", hint: "冬季整体", min: 0.5, max: 1.6, step: 0.01 },
  { key: "amb", label: "环境光", hint: "冬季 · 均匀提亮", min: 0, max: 1.2, step: 0.01 },
  { key: "hemi", label: "天空光", hint: "冬季 · 上亮下暗", min: 0, max: 1.6, step: 0.01 },
  { key: "key", label: "月光", hint: "冬季 · 主光方向感", min: 0, max: 1.6, step: 0.01 },
  { key: "fill", label: "暖色补光", hint: "冬季 · 暖色反光", min: 0, max: 1, step: 0.01 },
  { key: "shadow", label: "背光面亮度", hint: "暗部发黑 ↔ 发亮", min: 0, max: 1, step: 0.01 },
  { key: "tint", label: "月光色调", hint: "冷蓝月光 ↔ 原色", min: 0, max: 1, step: 0.01 },
  { key: "glow", label: "灯光光晕", hint: "路灯 / 灯笼 / 窗户 / 礼物光晕", min: 0, max: 2, step: 0.01 },
  { key: "warm", label: "暖光灯照明", hint: "灯光照到雪地的范围", min: 0, max: 2.5, step: 0.01 },
];

export function loadSavedLight() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<LightSettings>;
    for (const r of ROWS) {
      const v = saved[r.key];
      if (typeof v === "number" && Number.isFinite(v)) book.light[r.key] = v;
    }
  } catch {
    /* ignore */
  }
}

export default function LightPanel({ onClose }: { onClose: () => void }) {
  const [vals, setVals] = useState<LightSettings>({ ...book.light });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(vals));
    } catch {
      /* ignore */
    }
  }, [vals]);

  const set = (k: keyof LightSettings, v: number) => {
    book.light[k] = v;
    setVals((s) => ({ ...s, [k]: v }));
  };

  const reset = () => {
    Object.assign(book.light, LIGHT_DEFAULTS);
    setVals({ ...LIGHT_DEFAULTS });
  };

  const copy = async () => {
    const txt = JSON.stringify(
      Object.fromEntries(ROWS.map((r) => [r.key, Number(vals[r.key].toFixed(2))])),
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      window.prompt("复制这组亮度参数：", txt);
    }
  };

  return (
    <div className="mountain-panel light-panel" onPointerDown={(e) => e.stopPropagation()}>
      <div className="mountain-panel-head">
        <span className="mountain-panel-title">☀ 亮度调节</span>
        <div className="mountain-panel-btns">
          <button type="button" className="mountain-mini-btn" onClick={reset}>
            重置
          </button>
          <button type="button" className="mountain-mini-btn" onClick={copy}>
            {copied ? "已复制" : "复制参数"}
          </button>
          <button type="button" className="mountain-mini-btn" onClick={onClose} aria-label="关闭">
            ✕
          </button>
        </div>
      </div>
      <div className="mountain-sliders">
        {ROWS.map((r) => (
          <label key={r.key} className="mountain-row">
            <span className="mountain-row-head">
              <span>
                {r.label}
                <small>{r.hint}</small>
              </span>
              <strong>{vals[r.key].toFixed(2)}</strong>
            </span>
            <input
              type="range"
              min={r.min}
              max={r.max}
              step={r.step}
              value={vals[r.key]}
              onChange={(e) => set(r.key, Number(e.target.value))}
            />
          </label>
        ))}
      </div>
    </div>
  );
}
