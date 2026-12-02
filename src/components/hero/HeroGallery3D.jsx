import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

const PANEL_W = 1.52;
const PANEL_GAP = 0.78; // arc length between frames
/** Ring radius that keeps frame spacing constant for any number of photos. */
const ringRadius = (count) => (count * (PANEL_W + PANEL_GAP)) / (Math.PI * 2);
const PANEL_H = 1.9;
const AUTO_SPEED = 0.075; // rad/s
const DRAG_SENSITIVITY = 0.0042; // rad per px
const WHEEL_SENSITIVITY = 0.0028;
const MAX_VELOCITY = 3;
const CLICK_SLOP_PX = 6;
const { damp, clamp, mapLinear } = THREE.MathUtils;

/** A plane whose vertices are wrapped onto a cylinder of `radius`, centred on +Z. */
function bentPlane(width, height, radius) {
  const geo = new THREE.PlaneGeometry(width, height, 40, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i += 1) {
    const angle = pos.getX(i) / radius;
    pos.setX(i, Math.sin(angle) * radius);
    pos.setZ(i, Math.cos(angle) * radius);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/** object-fit: cover for a texture on a panel of the given aspect ratio. */
function coverFit(texture, panelAspect) {
  const { width, height } = texture.image;
  const imageAspect = width / height;
  if (imageAspect > panelAspect) {
    const r = panelAspect / imageAspect;
    texture.repeat.set(r, 1);
    texture.offset.set((1 - r) / 2, 0);
  } else {
    const r = imageAspect / panelAspect;
    texture.repeat.set(1, r);
    texture.offset.set(0, (1 - r) / 2);
  }
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
}

/** Pointer drag + horizontal wheel/trackpad → rotation with inertia. Mutates the shared controls ref. */
function DragControls({ controls }) {
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    const el = gl.domElement;
    const c = controls.current;
    let lastX = 0;
    let lastT = 0;
    let startX = 0;
    let startY = 0;

    const handleDown = (e) => {
      c.dragging = true;
      c.dragDist = 0;
      c.vel = 0;
      startX = lastX = e.clientX;
      startY = e.clientY;
      lastT = performance.now();
      el.style.cursor = 'grabbing';
    };
    const handleMove = (e) => {
      if (!c.dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      const dt = Math.max((now - lastT) / 1000, 1 / 240);
      c.rot += dx * DRAG_SENSITIVITY;
      c.vel = c.vel * 0.4 + ((dx * DRAG_SENSITIVITY) / dt) * 0.6;
      c.dragDist = Math.max(c.dragDist, Math.hypot(e.clientX - startX, e.clientY - startY));
      lastX = e.clientX;
      lastT = now;
    };
    const handleUp = () => {
      if (!c.dragging) return;
      c.dragging = false;
      if (performance.now() - lastT > 90) c.vel = 0; // released after holding still
      c.vel = clamp(c.vel, -MAX_VELOCITY, MAX_VELOCITY);
      el.style.cursor = '';
    };
    const handleWheel = (e) => {
      // Only hijack horizontal gestures — vertical wheel keeps scrolling the page.
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      c.vel = clamp(c.vel - e.deltaX * WHEEL_SENSITIVITY, -MAX_VELOCITY, MAX_VELOCITY);
    };

    el.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      el.removeEventListener('wheel', handleWheel);
    };
  }, [gl, controls]);

  return null;
}

function Ring({ photos, onSelect, controls }) {
  const urls = useMemo(() => photos.map((p) => p.src), [photos]);
  const textures = useLoader(THREE.TextureLoader, urls);
  const geometry = useMemo(() => bentPlane(PANEL_W, PANEL_H, ringRadius(photos.length)), [photos.length]);
  const group = useRef(null);
  const panels = useRef([]);
  const hovered = useRef(-1);
  const gl = useThree((s) => s.gl);
  const step = (Math.PI * 2) / photos.length;

  useLayoutEffect(() => {
    textures.forEach((t) => coverFit(t, PANEL_W / PANEL_H));
  }, [textures]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  // Free GPU memory and the loader cache when the hero unmounts (e.g. navigating to the studio).
  useEffect(
    () => () => {
      textures.forEach((t) => t.dispose());
      useLoader.clear(THREE.TextureLoader, urls);
    },
    [textures, urls],
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const c = controls.current;
    if (!c.dragging) {
      c.rot += (c.auto + c.vel) * dt;
      c.vel *= Math.exp(-dt * 2.4);
    }
    const g = group.current;
    g.rotation.y = c.rot;
    // Cursor-driven tilt: the whole ring leans toward the pointer.
    g.rotation.x = damp(g.rotation.x, -state.pointer.y * 0.11, 4, dt);
    g.rotation.z = damp(g.rotation.z, state.pointer.x * 0.035, 4, dt);
    state.camera.position.x = damp(state.camera.position.x, state.pointer.x * 0.7, 3, dt);
    state.camera.lookAt(0, 0.1, 0);

    const t = state.clock.elapsedTime;
    panels.current.forEach((panel, i) => {
      if (!panel) return;
      const theta = i * step;
      const isHover = hovered.current === i;
      const push = damp(panel.userData.push ?? 0, isHover ? 0.32 : 0, 7, dt);
      panel.userData.push = push;
      panel.position.set(Math.sin(theta) * push, Math.sin(t * 0.7 + i * 1.3) * 0.05, Math.cos(theta) * push);
      // Frames brighten as they rotate to face the viewer.
      const facing = Math.cos(theta + c.rot);
      const lit = isHover ? 1 : clamp(mapLinear(facing, -0.2, 1, 0.3, 0.95), 0.3, 0.95);
      const mat = panel.children[0].material;
      mat.color.setScalar(damp(mat.color.r, lit, 6, dt));
    });
  });

  const setCursor = (value) => {
    if (!controls.current.dragging) gl.domElement.style.cursor = value;
  };

  return (
    <group ref={group} position={[0, 1.12, 0]}>
      {photos.map((p, i) => (
        <group
          key={p.id}
          rotation-y={i * step}
          ref={(el) => {
            panels.current[i] = el;
          }}
        >
          <mesh
            geometry={geometry}
            onPointerOver={(e) => {
              e.stopPropagation();
              hovered.current = i;
              setCursor('pointer');
            }}
            onPointerOut={() => {
              if (hovered.current === i) hovered.current = -1;
              setCursor('');
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (controls.current.dragDist < CLICK_SLOP_PX) onSelect(i);
            }}
          >
            <meshBasicMaterial map={textures[i]} side={THREE.FrontSide} toneMapped={false} />
          </mesh>
          {/* Reverse face: a dim ghost of the frame seen through the back of the ring. */}
          <mesh geometry={geometry}>
            <meshBasicMaterial map={textures[i]} side={THREE.BackSide} color="#2a2a2a" transparent opacity={0.55} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** WebGL cylindrical gallery. Pauses rendering whenever the hero is scrolled out of view. */
export default function HeroGallery3D({ photos, onSelect }) {
  const wrapRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const reduce = useReducedMotion();
  const controls = useRef({ rot: 0, vel: 0, auto: AUTO_SPEED, dragging: false, dragDist: 0 });
  controls.current.auto = reduce ? 0 : AUTO_SPEED;

  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setIsVisible(entry.isIntersecting), { threshold: 0 });
    if (wrapRef.current) io.observe(wrapRef.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="h-full w-full touch-pan-y">
      <Canvas
        flat
        dpr={[1, 1.75]}
        frameloop={isVisible ? 'always' : 'never'}
        camera={{ position: [0, 1.35, 11.6], fov: 30, near: 0.1, far: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        aria-hidden
      >
        <fog attach="fog" args={['#0A0A0A', 9.5, 16]} />
        <Suspense fallback={null}>
          <Ring photos={photos} onSelect={onSelect} controls={controls} />
        </Suspense>
        <DragControls controls={controls} />
      </Canvas>
    </div>
  );
}
