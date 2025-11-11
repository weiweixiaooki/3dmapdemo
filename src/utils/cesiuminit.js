import * as Cesium from "cesium";
import { useViewerStore } from "../stores/cesiumviewer";
import { WmsRequestBylayer } from "../api/wmsquerybylayer.js";
import { data_process } from "./dataprocess.js";
import { splitGeoJSONByCategory } from "./splitgeojson.js";
import MVTImageryProvider from "mvt-imagery-provider";
import { applyLocalStyleAsBasemap } from "./base-from-local-style";
const store = useViewerStore();
const viewer = store.initViewer();
async function loaddata(process) {

    try {
       // 读样式并替换 {key}
       const styleUrl = "/tj11052.json"
       const maptilerKey = "crfoYnC3PZs5aX5YbQfK"
       const hideMask = true
await applyLocalStyleAsBasemap(viewer, styleUrl, maptilerKey);
const layer = viewer.imageryLayers.get(0);
layer.brightness = 1.0;
layer.contrast   = 1.0;
layer.saturation = 1.0;
layer.gamma      = 1.0;
layer.hue        = 0.0;
    } catch (error) {
        console.error("加载 3D Tiles 失败:", error);
    }
    return viewer
}

export { loaddata };
