'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ToothScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, .1, 80);
    camera.position.set(0, 0, 7.4);
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const shape = new THREE.Shape();
    shape.moveTo(0, 1.2);
    shape.bezierCurveTo(-.55, 1.57, -1.18, 1.28, -1.21, .73);
    shape.bezierCurveTo(-1.25, .28, -.98, -.08, -.84, -.51);
    shape.bezierCurveTo(-.7, -1.1, -.69, -1.48, -.36, -1.48);
    shape.bezierCurveTo(-.12, -1.48, -.13, -.79, .02, -.79);
    shape.bezierCurveTo(.19, -.79, .18, -1.48, .43, -1.48);
    shape.bezierCurveTo(.74, -1.48, .78, -1.05, .9, -.5);
    shape.bezierCurveTo(1.03, -.05, 1.23, .37, 1.19, .76);
    shape.bezierCurveTo(1.14, 1.28, .55, 1.55, 0, 1.2);
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: .4, bevelEnabled: true, bevelSegments: 5, steps: 1, bevelSize: .13, bevelThickness: .12, curveSegments: 20 });
    geometry.center();
    const group = new THREE.Group();
    const tooth = new THREE.Mesh(geometry, new THREE.MeshPhysicalMaterial({ color: '#fffdf4', roughness: .2, metalness: .02, clearcoat: .72, clearcoatRoughness: .17 }));
    tooth.rotation.x = -.08;
    group.add(tooth);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(1.86, .009, 8, 128), new THREE.MeshBasicMaterial({ color: '#b99355', transparent: true, opacity: .7 }));
    halo.rotation.set(.35, .52, -.38);
    group.add(halo);
    const haloBack = new THREE.Mesh(new THREE.TorusGeometry(2.06, .006, 8, 128), new THREE.MeshBasicMaterial({ color: '#85a392', transparent: true, opacity: .35 }));
    haloBack.rotation.set(1.1, -.47, .38);
    group.add(haloBack);
    scene.add(group);
    scene.add(new THREE.HemisphereLight('#fff8e4', '#729083', 2.15));
    const key = new THREE.DirectionalLight('#fff0d2', 3.3);
    key.position.set(-3, 5, 5);
    scene.add(key);
    const fill = new THREE.PointLight('#b8d5c3', 2.15, 12);
    fill.position.set(3, -1, 4);
    scene.add(fill);

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const width = Math.max(1, bounds.width);
      const height = Math.max(1, bounds.height);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 540 ? 8.3 : 7.4;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const clock = new THREE.Clock();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    const pointerMove = (event: PointerEvent) => {
      pointerX = (event.clientX / window.innerWidth - .5) * .23;
      pointerY = (event.clientY / window.innerHeight - .5) * .15;
    };
    window.addEventListener('pointermove', pointerMove, { passive: true });
    const render = () => {
      const time = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        group.rotation.y += (pointerX + Math.sin(time * .72) * .19 - group.rotation.y) * .035;
        group.rotation.x += (-pointerY + Math.sin(time * .53) * .075 - group.rotation.x) * .035;
        group.position.y = Math.sin(time * 1.05) * .14;
        group.position.z = Math.sin(time * .78) * .1;
        const breathing = 1 + Math.sin(time * .95) * .018;
        group.scale.setScalar(breathing);
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('pointermove', pointerMove);
      geometry.dispose();
      tooth.material.dispose();
      halo.geometry.dispose();
      (halo.material as THREE.Material).dispose();
      haloBack.geometry.dispose();
      (haloBack.material as THREE.Material).dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas className="tooth-canvas" ref={canvasRef} aria-hidden="true" />;
}
