"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * 实时交互 3D 舞台：一簇钴蓝 / 瓷白 / 曜黑的中空十字构件，
 * 在向心引力下聚拢、彼此碰撞，并被鼠标推开。
 */

interface Body {
  mesh: THREE.Mesh;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  spin: THREE.Vector3;
  radius: number;
}

function hollowTube(outer: number, inner: number, half: number) {
  const b = 0.045; // 窄倒角保留平整的端面
  const pts = [
    new THREE.Vector2(inner, -half + b),
    new THREE.Vector2(inner + b * 0.6, -half),
    new THREE.Vector2(outer - b, -half),
    new THREE.Vector2(outer, -half + b),
    new THREE.Vector2(outer, half - b),
    new THREE.Vector2(outer - b, half),
    new THREE.Vector2(inner + b * 0.6, half),
    new THREE.Vector2(inner, half - b),
    new THREE.Vector2(inner, -half + b),
  ];
  const geometry = new THREE.LatheGeometry(pts, 40);
  const positions = geometry.getAttribute("position");
  const colors = new Float32Array(positions.count * 3);
  for (let i = 0; i < positions.count; i++) {
    const radius = Math.hypot(positions.getX(i), positions.getZ(i));
    const light = THREE.MathUtils.smoothstep(radius, inner, inner + b * 0.6);
    const shade = THREE.MathUtils.lerp(0.3, 1, light);
    colors.fill(shade, i * 3, i * 3 + 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return geometry;
}

function buildPiece(axes: 2 | 3) {
  const tubes: THREE.BufferGeometry[] = [];
  const y = hollowTube(0.62, 0.225, 1.75);
  tubes.push(y);
  tubes.push(y.clone().rotateZ(Math.PI / 2));
  if (axes === 3) tubes.push(y.clone().rotateX(Math.PI / 2));
  const merged = mergeGeometries(tubes, false);
  tubes.forEach((g) => g.dispose());
  return merged!;
}

export function HeroScene({ className = "" }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setFailed(true);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 0.82;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    host.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04);
    room.dispose();
    const envMap = environment.texture;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 24);

    const isSmall = host.clientWidth < 768;

    // 侧上方主光和较弱的冷色轮廓光
    const key = new THREE.DirectionalLight(0xfffbf5, 1.75);
    key.position.set(-6, 9, 6);
    key.castShadow = true;
    const shadowSize = isSmall ? 512 : 1024;
    key.shadow.mapSize.set(shadowSize, shadowSize);
    const shadowCamera = key.shadow.camera;
    shadowCamera.left = -10;
    shadowCamera.right = 10;
    shadowCamera.top = 10;
    shadowCamera.bottom = -10;
    shadowCamera.far = 28;
    shadowCamera.updateProjectionMatrix();
    key.shadow.normalBias = 0.025;
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x526bff, 0.95);
    rim.position.set(8, -2, -6);
    scene.add(rim);

    const geoPlus = buildPiece(2);
    const geoJack = buildPiece(3);

    const materials = [
      new THREE.MeshPhysicalMaterial({
        color: 0x0615bd,
        vertexColors: true,
        roughness: 0.34,
        specularIntensity: 0.5,
        clearcoat: 0.12,
        clearcoatRoughness: 0.18,
        envMap,
        envMapIntensity: 0.32,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xcbd0d4,
        vertexColors: true,
        roughness: 0.47,
        clearcoat: 0.06,
        envMap,
        envMapIntensity: 0.3,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x191a1e,
        vertexColors: true,
        roughness: 0.38,
        specularIntensity: 0.7,
        clearcoat: 0.16,
        clearcoatRoughness: 0.3,
        envMap,
        envMapIntensity: 0.55,
      }),
    ];

    const group = new THREE.Group();
    scene.add(group);

    const COUNT = isSmall ? 18 : 30;
    const bodies: Body[] = [];
    for (let i = 0; i < COUNT; i++) {
      // 钴蓝 45%、瓷白 30%、曜黑 25%
      const r = i / COUNT;
      const mat = r < 0.45 ? materials[0] : r < 0.75 ? materials[1] : materials[2];
      const mesh = new THREE.Mesh(i % 3 === 0 ? geoPlus : geoJack, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const s = 0.8 + Math.random() * 0.45;
      mesh.scale.setScalar(s);
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      const dir = new THREE.Vector3().randomDirection();
      const pos = dir.multiplyScalar(14 + Math.random() * 8);
      mesh.position.copy(pos);
      group.add(mesh);
      bodies.push({
        mesh,
        pos,
        vel: new THREE.Vector3(),
        spin: new THREE.Vector3(
          (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 0.6,
        ),
        radius: 1.55 * s,
      });
    }

    // 指针
    const pointer = new THREE.Vector2(9, 9);
    const pointerWorld = new THREE.Vector3(999, 999, 0);
    const pointerTarget = new THREE.Vector3(999, 999, 0);
    const raycaster = new THREE.Raycaster();
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    let pointerActive = false;

    function onPointerMove(e: PointerEvent) {
      const rect = host!.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerActive = true;
    }
    function onPointerLeave() {
      pointerActive = false;
    }
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);

    function resize() {
      const w = host!.clientWidth;
      const h = host!.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // 窄屏拉远镜头
      camera.position.z = w / h < 1 ? 34 : 24;
      camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(host);

    const tmp = new THREE.Vector3();
    const clock = new THREE.Clock();
    let raf = 0;
    const speed = reduceMotion ? 0.25 : 1;

    function tick() {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 1 / 30) * speed;

      if (pointerActive) {
        raycaster.setFromCamera(pointer, camera);
        raycaster.ray.intersectPlane(plane, pointerTarget);
      } else {
        pointerTarget.set(999, 999, 0);
      }
      pointerWorld.lerp(pointerTarget, pointerActive ? 0.35 : 1);

      for (const b of bodies) {
        // 向心引力
        tmp.copy(b.pos).multiplyScalar(-1.6);
        b.vel.addScaledVector(tmp, dt);

        // 指针排斥
        const dx = b.pos.x - pointerWorld.x;
        const dy = b.pos.y - pointerWorld.y;
        const dz = b.pos.z * 0.4;
        const d2 = dx * dx + dy * dy + dz * dz;
        const R = 4.2;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) || 0.001;
          const f = ((R - d) / R) * 60;
          b.vel.x += (dx / d) * f * dt;
          b.vel.y += (dy / d) * f * dt;
          b.vel.z += (b.pos.z >= 0 ? 1 : -1) * f * 0.3 * dt;
          b.spin.x += dy * 0.02;
          b.spin.y -= dx * 0.02;
        }
      }

      // 两两碰撞分离
      for (let i = 0; i < bodies.length; i++) {
        const a = bodies[i];
        for (let j = i + 1; j < bodies.length; j++) {
          const c = bodies[j];
          tmp.subVectors(a.pos, c.pos);
          const dist = tmp.length() || 0.001;
          const min = a.radius + c.radius;
          if (dist < min) {
            const overlap = (min - dist) * 0.5;
            tmp.multiplyScalar(1 / dist);
            a.pos.addScaledVector(tmp, overlap);
            c.pos.addScaledVector(tmp, -overlap);
            const rel = a.vel.clone().sub(c.vel).dot(tmp);
            if (rel < 0) {
              a.vel.addScaledVector(tmp, -rel * 0.5);
              c.vel.addScaledVector(tmp, rel * 0.5);
            }
          }
        }
      }

      for (const b of bodies) {
        b.vel.multiplyScalar(Math.pow(0.12, dt)); // 阻尼
        b.pos.addScaledVector(b.vel, dt);
        b.spin.multiplyScalar(Math.pow(0.6, dt));
        b.mesh.position.copy(b.pos);
        b.mesh.rotation.x += (b.spin.x + 0.05) * dt;
        b.mesh.rotation.y += (b.spin.y + 0.08) * dt;
        b.mesh.rotation.z += b.spin.z * dt;
      }

      // 镜头视差
      const t = clock.elapsedTime;
      group.rotation.y = Math.sin(t * 0.12) * 0.25 + (pointerActive ? pointer.x * 0.12 : 0);
      group.rotation.x = Math.cos(t * 0.1) * 0.12 - (pointerActive ? pointer.y * 0.08 : 0);

      renderer.render(scene, camera);
    }
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      geoPlus.dispose();
      geoJack.dispose();
      materials.forEach((m) => m.dispose());
      key.shadow.dispose();
      environment.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className={`absolute inset-0 ${className}`} aria-hidden="true">
      {failed && (
        <div className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_45%,rgba(31,53,255,0.45),transparent_70%)]" />
      )}
    </div>
  );
}
