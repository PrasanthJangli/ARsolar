
declare module "mind-ar/dist/mindar-image-three.prod.js" {
  import * as THREE from "three"

  export class MindARThree {
    constructor(options: {
      container: HTMLElement
      imageTargetSrc: string
    })

    renderer: THREE.WebGLRenderer
    scene: THREE.Scene
    camera: THREE.Camera

    addAnchor(targetIndex: number): {
      group: THREE.Group
    }

    start(): Promise<void>
    stop(): void
  }
}
