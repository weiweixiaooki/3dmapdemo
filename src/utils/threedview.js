import * as Cesium from "cesium";
import { useViewerStore } from "../stores/cesiumviewer";

const store = useViewerStore();
const viewer = store.initViewer();

export async function threedview() {
  if (!viewer) return;
  const tileset1 = await Cesium.Cesium3DTileset.fromUrl("https://82.156.249.96/simple-hp/3Dtiles/tileset.json");
  console.log(tileset1)
  viewer.scene.primitives.add(tileset1);
  viewer.zoomTo(tileset1);
  /* const url = `${import.meta.env.BASE_URL || '/'}models/1.gltf`;

  const entity = viewer.entities.add({
    id: "glb-2", // 给个字符串 id，避免之前 Entity key 的报错
    position: Cesium.Cartesian3.fromDegrees(-75.59777, 40.03883, 1000),
    model: {
      uri: url,
      scale: 1.0,
      minimumPixelSize: 64,   // 小时也能看见
      runAnimations: true,    // glTF 有动画就跑
    },
  });

  viewer.trackedEntity = undefined;
  viewer.selectedEntity = undefined;

  // 直接 zoomTo 实体，内部会按需等待
  await viewer.zoomTo(entity); */
}
