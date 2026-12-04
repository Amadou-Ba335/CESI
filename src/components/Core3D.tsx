import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Noyau de données de CENTRAL : sphère filaire, anneaux et particules. */
export function Core3D({ alert = false }: { alert?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const alertRef = useRef(alert);
  alertRef.current = alert;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      return; // WebGL indisponible : le cadre reste vide, rien ne casse
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 7);

    const green = new THREE.Color("#53f5c0");
    const amber = new THREE.Color("#f5b453");

    const core = new THREE.Group();
    scene.add(core);
    const wireMat = new THREE.LineBasicMaterial({ color: green, transparent: true, opacity: 0.75 });
    const shell = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(2, 1)), wireMat);
    core.add(shell);
    const inner = new THREE.LineSegments(
      new THREE.WireframeGeometry(new THREE.OctahedronGeometry(0.9, 0)),
      new THREE.LineBasicMaterial({ color: green, transparent: true, opacity: 0.9 }),
    );
    core.add(inner);

    const rings: THREE.Mesh[] = [];
    [2.6, 3.1].forEach((r, i) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r, 0.008, 6, 160),
        new THREE.MeshBasicMaterial({ color: green, transparent: true, opacity: 0.45 }),
      );
      ring.rotation.x = Math.PI / 2 + (i ? 0.5 : -0.3);
      rings.push(ring);
      scene.add(ring);
    });

    const count = 700;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.3 + Math.random() * 1.6;
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      pos.set([r * Math.sin(p) * Math.cos(t), r * Math.cos(p) * 0.6, r * Math.sin(p) * Math.sin(t)], i * 3);
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({ color: green, size: 0.035, transparent: true, opacity: 0.8 });
    const dust = new THREE.Points(pGeo, pMat);
    scene.add(dust);

    let mx = 0, my = 0;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
    };
    canvas.addEventListener("pointermove", onMove);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clock = new THREE.Clock();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * renderer.getPixelRatio())) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      const t = reduce ? 0 : clock.getElapsedTime();
      const c = alertRef.current ? amber : green;
      wireMat.color.lerp(c, 0.05);
      pMat.color.lerp(c, 0.05);
      core.rotation.y = t * 0.25 + mx * 0.3;
      core.rotation.x = Math.sin(t * 0.2) * 0.2 + my * 0.2;
      inner.rotation.y = -t * 0.8;
      inner.rotation.z = t * 0.4;
      rings[0].rotation.z = t * 0.3;
      rings[1].rotation.z = -t * 0.2;
      dust.rotation.y = t * 0.05;
      renderer.render(scene, camera);
    };
    frame();
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointermove", onMove);
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="block h-[260px] w-full cursor-crosshair sm:h-[340px]" aria-label="Représentation 3D du noyau de données de CENTRAL" />;
}
