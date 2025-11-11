// base-from-local-style.js
import * as Cesium from "cesium";
import MVTImageryProvider from "mvt-imagery-provider";

/** 统一“消毒” style.json，去除 MapLibre/mvt-imagery-provider 不兼容内容 */
function sanitizeStyle(style, { hideMask = true, maskId = "mask-layer-tianjin" } = {}) {
  if (!style || typeof style !== "object") return style;

  const sources = style.sources || {};
  const rasterDemNames = Object.keys(sources).filter(k => sources[k]?.type === "raster-dem");

  // 允许的（但我们会移除 hillshade，因为它依赖 raster-dem）
  const allowed = new Set(["fill","line","symbol","circle","heatmap","fill-extrusion","raster","background"]);

  // 处理每个图层：删不兼容属性；可选隐藏掩膜
  const cleanedLayers = (style.layers || [])
    .map((lyr) => {
      if (!lyr) return null;

      // 删 Mapbox 专属属性
      if (lyr.paint && "fill-extrusion-vertical-gradient" in lyr.paint) {
        delete lyr.paint["fill-extrusion-vertical-gradient"];
      }

      // 可选：隐藏掩膜层，避免整图被白色覆盖
      if (hideMask && lyr.id === maskId) {
        lyr.layout = { ...(lyr.layout || {}), visibility: "none" };
      }

      return lyr;
    })
    .filter((lyr) => {
      if (!lyr) return false;

      // 2) 直接剔除不被规范认可或我们不支持的类型
      if (!allowed.has(lyr.type)) return false;           // 如 color-relief
      // 3) 剔除所有依赖 raster-dem 的图层（包括 hillshade）
      if (rasterDemNames.includes(lyr.source)) return false;

      return true;
    });

  style.layers = cleanedLayers;

  // 4) 移除所有 raster-dem 源，以及 terrain 字段
  for (const k of rasterDemNames) delete sources[k];
  style.sources = sources;
  if ("terrain" in style) delete style.terrain;

  return style;
}

/** 加载本地 MapLibre/MapTiler 样式为 Cesium 影像底图 */
export async function applyLocalStyleAsBasemap(viewer, styleUrl, maptilerKey = "") {
  // 拉取并替换 {key}
  const text = await fetch(styleUrl).then(r => {
    if (!r.ok) throw new Error(`加载样式失败：${r.status} ${r.statusText}`);
    return r.text();
  });
  let style = JSON.parse(text.replace(/\{key\}/g, maptilerKey));

  // 预处理样式（关键）
  style = sanitizeStyle(style, { hideMask: true });
  // 1) 从样式里取 background-color，没取到就用白色
function pickBackgroundCssColor(style) {
  const layers = style.layers || [];
  // 找第一个 type === 'background' 的图层
  const bg = layers.find(l => l && l.type === 'background');
  const val = bg?.paint?.['background-color'];
  // 可能是 '#fff' / 'rgba(...)' / 'hsl(...)' / 常量字符串；表达式就忽略
  return (typeof val === 'string' ? val : '#ffffff');
}

// 🎯 放在你创建 provider 并 addImageryProvider 之后执行
const cssColor = pickBackgroundCssColor(style);         // style 是你预处理后的样式对象
  // 用 blob URL 喂给 mvt-imagery-provider
  const blob = new Blob([JSON.stringify(style)], { type: "application/json" });
  const blobUrl = URL.createObjectURL(blob);

  const provider = await MVTImageryProvider.fromUrl(blobUrl, {
  tileSize: 1024,  // 增加瓦片分辨率
  maximumLevel: 22, // 视需求增加最大缩放级别
  minimumLevel: 0  // 默认从 0 开始
});
  const layers = viewer.imageryLayers;
  layers.removeAll();
  layers.addImageryProvider(provider);

  // 地形交给 Cesium
 /*  try {
    viewer.terrain = await Cesium.createWorldTerrainAsync();
  } catch (e) {
    console.warn("WorldTerrain 加载失败：", e);
  } */
 viewer.scene.globe.baseColor = Cesium.Color.fromCssColorString(cssColor);
  viewer.scene.globe.enableLighting = true;
  viewer.scene.globe.depthTestAgainstTerrain = true;
  viewer.scene.globe.enableLighting = false;
viewer.scene.highDynamicRange = false;       // 关 HDR
viewer.shadows = false;
viewer.terrainShadows = Cesium.ShadowMode.DISABLED;
  return provider;
}
