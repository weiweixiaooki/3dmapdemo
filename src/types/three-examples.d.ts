declare module 'three/examples/jsm/loaders/OBJLoader.js' {
  import { Loader, Group, LoadingManager } from 'three';
  export class OBJLoader extends Loader {
    constructor(manager?: LoadingManager);
    load(url: string, onLoad: (g: Group) => void, onProgress?: (e: ProgressEvent) => void, onError?: (e: any) => void): void;
    parse(text: string): Group;
  }
}
declare module 'three/examples/jsm/loaders/MTLLoader.js' {
  import { Loader, LoadingManager } from 'three';
  export class MTLLoader extends Loader {
    constructor(manager?: LoadingManager);
    setMaterialOptions(v: any): this;
    preload(): this;
    load(url: string, onLoad: (mats: any) => void, onProgress?: (e: ProgressEvent) => void, onError?: (e: any) => void): void;
    parse(text: string, path: string): any;
  }
}
