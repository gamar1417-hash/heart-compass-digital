import { useEffect, useRef, useState } from "react";

/** Seven artistic shelves, not a representation of the unseen or a punishment score. */
export default function NarScene({ counts }: { counts: number[] }) {
  const host = useRef<HTMLDivElement>(null);
  const current = useRef(counts);
  const [failed, setFailed] = useState(false);
  current.current = counts;

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let disposed = false;
    let cleanup = () => {};
    void (async () => {
      const THREE = await import("three");
      const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
      if (disposed) return;
      // Resolve CSS semantic tokens through the browser's color parser.
      const probe = document.createElement("canvas").getContext("2d");
      const color = (token: string) => {
        if (!probe) return new THREE.Color();
        probe.fillStyle = getComputedStyle(container).getPropertyValue(token).trim();
        probe.fillRect(0, 0, 1, 1);
        const pixel = probe.getImageData(0, 0, 1, 1).data;
        return new THREE.Color((pixel[0] ?? 0) / 255, (pixel[1] ?? 0) / 255, (pixel[2] ?? 0) / 255).convertSRGBToLinear();
      };
      const scene = new THREE.Scene();
      scene.background = color("--scene-night");
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      renderer.setSize(container.clientWidth, container.clientHeight);
      container.appendChild(renderer.domElement);
      renderer.domElement.setAttribute("aria-label", "مشهد النار بسبع طبقات رمزية");
      renderer.domElement.setAttribute("role", "img");
      const camera = new THREE.PerspectiveCamera(43, container.clientWidth / container.clientHeight, 0.1, 150);
      camera.position.set(17, 17, 24);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.set(0, 4.7, 0);
      controls.enablePan = false;
      controls.enableDamping = true;
      controls.minDistance = 22;
      controls.maxDistance = 48;
      controls.minPolarAngle = 0.45;
      controls.maxPolarAngle = 1.5;
      controls.update();
      scene.add(new THREE.HemisphereLight(color("--scene-ink"), color("--scene-night"), 2));
      const key = new THREE.DirectionalLight(color("--scene-ink"), 3);
      key.position.set(8, 18, 12); scene.add(key);
      const ember = color("--scene-ember"), flame = color("--scene-flame");
      const shelves: { material: InstanceType<typeof THREE.MeshStandardMaterial>; flames: InstanceType<typeof THREE.Group> }[] = [];
      for (let i = 0; i < 7; i++) {
        const y = (6 - i) * 1.5;
        const radius = 6.5 - i * 0.55;
        const rock = new THREE.MeshStandardMaterial({ color: color("--scene-rock"), roughness: 0.9, metalness: 0.05 });
        const shelf = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.93, 0.52, 64), rock);
        shelf.position.y = y; scene.add(shelf);
        const material = new THREE.MeshStandardMaterial({ color: ember, emissive: ember, emissiveIntensity: 0.5, roughness: 0.6 });
        const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.9, 0.09, 8, 80), material);
        rim.rotation.x = Math.PI / 2; rim.position.y = y + 0.28; scene.add(rim);
        const flames = new THREE.Group();
        for (let j = 0; j < 22; j++) {
          const angle = j / 22 * Math.PI * 2;
          const height = 0.45 + (j % 4) * 0.16;
          const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.18, height, 6), new THREE.MeshStandardMaterial({ color: flame, emissive: ember, emissiveIntensity: 1.4, transparent: true, opacity: 0.88 }));
          mesh.position.set(Math.cos(angle) * radius * 0.88, height / 2, Math.sin(angle) * radius * 0.88);
          mesh.rotation.z = Math.sin(j) * 0.15; flames.add(mesh);
        }
        flames.position.y = y + 0.32; scene.add(flames);
        shelves.push({ material, flames });
      }
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        const time = clock.getElapsedTime();
        shelves.forEach((shelf, i) => {
          const amount = Math.min(10, current.current[i] ?? 0);
          shelf.material.emissiveIntensity = 0.35 + amount * 0.065;
          shelf.flames.scale.y = (0.8 + amount * 0.06) * (reduced ? 1 : 1 + Math.sin(time * 2.3 + i) * 0.07);
        });
        controls.update(); renderer.render(scene, camera);
      });
      const resize = new ResizeObserver(() => {
        const width = container.clientWidth, height = container.clientHeight;
        if (!width || !height) return;
        camera.aspect = width / height; camera.updateProjectionMatrix(); renderer.setSize(width, height);
      });
      resize.observe(container);
      cleanup = () => {
        resize.disconnect(); renderer.setAnimationLoop(null); controls.dispose();
        scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return;
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        });
        renderer.dispose(); renderer.domElement.remove();
      };
    })().catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={host} className="relative h-[28rem] w-full overflow-hidden bg-scene-night sm:h-[34rem] [&_canvas]:block [&_canvas]:touch-none">
    {failed && <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-scene-ink">المشهد غير متاح على هذا الجهاز؛ سجلّ المراجعة متاح أدناه.</p>}
    <div className="pointer-events-none absolute inset-x-0 bottom-0 p-4 text-center text-xs text-scene-ink">سبع طبقات فنية · ليست تصويراً للغيب ولا تقديراً للعذاب</div>
  </div>;
}