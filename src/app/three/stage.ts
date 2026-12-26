import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** Soft studio lighting that gives metal and glass something real to reflect. */
export function addStudioReflections(renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const generator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const target = generator.fromScene(room, 0.04);
  scene.environment = target.texture;
  scene.environmentIntensity = 0.45;
  room.dispose();
  generator.dispose();
  return () => target.dispose();
}

/** Shared renderer setup: resizing, pausing when off screen, and cleanup. */
export function createStage(
  mount: HTMLElement,
  onFrame: (time: number, delta: number) => void,
) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return null; // No WebGL: the text content still works.
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
  const releaseReflections = addStudioReflections(renderer, scene);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  let visible = true;
  let frame = 0;

  const resize = () => {
    const { width, height } = mount.getBoundingClientRect();
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  observer.observe(mount);
  resize();

  const loop = () => {
    frame = requestAnimationFrame(loop);
    const delta = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    onFrame(reduced ? 0 : clock.elapsedTime, delta);
    renderer.render(scene, camera);
  };

  return {
    scene,
    camera,
    renderer,
    reduced,
    start: loop,
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizeObserver.disconnect();
      scene.traverse((object) => {
        const item = object as THREE.Mesh;
        item.geometry?.dispose();
        if (item.material) {
          [item.material].flat().forEach((material) => material.dispose());
        }
      });
      releaseReflections();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
