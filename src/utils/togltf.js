import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'three/examples/jsm/loaders/MTLLoader.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter';
// 创建一个 Three.js 场景
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// 创建一个 MTLLoader 和 OBJLoader
const mtlLoader = new MTLLoader();
const objLoader = new OBJLoader();

// 加载 MTL 文件
mtlLoader.load('path/to/your/model.mtl', function(materials) {
    // 设置加载的材质
    materials.preload();

    // 使用 MTL 文件加载 OBJ 文件
    objLoader.setMaterials(materials);
    objLoader.load('path/to/your/model.obj', function(object) {
        scene.add(object);

        // 设置相机位置
        camera.position.z = 5;

        // 渲染循环
        function animate() {
            requestAnimationFrame(animate);
            renderer.render(scene, camera);
        }
        animate();
    });
});

// 生成 glTF 文件并下载
const gltfExporter = new GLTFExporter();
const exportGLTF = () => {
    gltfExporter.parse(scene, function(result) {
        const output = JSON.stringify(result, null, 2);
        const blob = new Blob([output], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'model.glb';  // 自动下载文件名
        a.click();
    }, { binary: true });
};