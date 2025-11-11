import * as Cesium from "cesium";
import MVTImageryProvider from "mvt-imagery-provider";

async function applyStyleJson(styleUrl, maptilerKey, hideMask = true) {
  // 读样式并替换 {key}
  const styleText = await fetch(styleUrl).then(r => r.text());
  const style = JSON.parse(styleText.replace(/\{key\}/g, maptilerKey));

  // 可选：隐藏掩膜图层，避免整图被白色覆盖
  if (hideMask && Array.isArray(style.layers)) {
    const mask = style.layers.find(l => l?.id === "mask-layer-tianjin");
    if (mask) mask.layout = { ...(mask.layout || {}), visibility: "none" };
  }

  // 用 MVTImageryProvider 按样式渲染
  const provider = await MVTImageryProvider.fromUrl(style, /* options */);
  const layers = viewer.imageryLayers;
  layers.removeAll();
  layers.addImageryProvider(provider);

  // 地形建议仍用 Cesium 地形
  try {
    viewer.terrain = await Cesium.createWorldTerrainAsync();
  } catch {}
}

// 用法
applyStyleJson("/tj1105.json", "YOUR_MAPTILER_KEY");
