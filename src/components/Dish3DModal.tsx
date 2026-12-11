import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { X, RotateCw, Plus, Minus, Sparkles, Flame, Eye } from 'lucide-react';
import { MenuItem } from '../data/menuData';

interface Dish3DModalProps {
  dish: MenuItem | null;
  quantity: number;
  onClose: () => void;
  onAdd: (dish: MenuItem) => void;
  onRemove: (dishId: string) => void;
}

export const Dish3DModal: React.FC<Dish3DModalProps> = ({
  dish,
  quantity,
  onClose,
  onAdd,
  onRemove,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<'angle' | 'top' | 'side'>('angle');
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [cssRot, setCssRot] = useState({ x: 24, y: 0 });
  const autoRotateRef = useRef(true);
  const targetRotationRef = useRef({ x: 0.55, y: 0.4 });
  const targetZoomRef = useRef(5.2);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    if (cameraPreset === 'top') {
      targetRotationRef.current.x = 1.35;
      targetZoomRef.current = 4.6;
      setCssRot((r) => ({ ...r, x: 5 }));
    } else if (cameraPreset === 'side') {
      targetRotationRef.current.x = 0.2;
      targetZoomRef.current = 5.4;
      setCssRot((r) => ({ ...r, x: 48 }));
    } else {
      targetRotationRef.current.x = 0.62;
      targetZoomRef.current = 5.0;
      setCssRot((r) => ({ ...r, x: 24 }));
    }
  }, [cameraPreset]);

  // CSS 3D fallback auto-spin loop when WebGL is unavailable
  useEffect(() => {
    if (!dish || webglAvailable) return;
    let id = 0;
    const tick = () => {
      if (autoRotateRef.current) {
        setCssRot((prev) => ({ ...prev, y: (prev.y + 0.6) % 360 }));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [dish, webglAvailable]);

  useEffect(() => {
    if (!dish || !mountRef.current) return;
    const container = mountRef.current;
    const width = container.clientWidth || 340;
    const height = container.clientHeight || 340;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      setWebglAvailable(false);
      return;
    }

    setWebglAvailable(true);
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.0);

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff4d6, 2.1);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd5edc4, 1.4);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    const warmUnderLight = new THREE.PointLight(0xefe597, 0.9, 12);
    warmUnderLight.position.set(0, -2, 3);
    scene.add(warmUnderLight);

    // Dish Group
    const dishGroup = new THREE.Group();
    scene.add(dishGroup);

    const forestMat = new THREE.MeshStandardMaterial({
      color: 0x002c1f,
      roughness: 0.35,
      metalness: 0.2,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xd4a84f,
      roughness: 0.25,
      metalness: 0.85,
    });
    const sageCeramicMat = new THREE.MeshStandardMaterial({
      color: 0xcee0b9,
      roughness: 0.3,
      metalness: 0.1,
    });

    if (dish.dishStyle === 'handi') {
      const baseGeo = new THREE.SphereGeometry(1.55, 48, 32, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52);
      const baseMesh = new THREE.Mesh(baseGeo, forestMat);
      baseMesh.position.y = 0.05;
      dishGroup.add(baseMesh);

      const rimGeo = new THREE.TorusGeometry(1.53, 0.09, 20, 64);
      const rimMesh = new THREE.Mesh(rimGeo, brassMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.y = 0.08;
      dishGroup.add(rimMesh);

      const footGeo = new THREE.CylinderGeometry(0.95, 1.05, 0.18, 48);
      const footMesh = new THREE.Mesh(footGeo, brassMat);
      footMesh.position.y = -1.42;
      dishGroup.add(footMesh);
    } else if (dish.dishStyle === 'platter') {
      const plateGeo = new THREE.CylinderGeometry(1.72, 1.35, 0.24, 64);
      const plateMesh = new THREE.Mesh(plateGeo, forestMat);
      plateMesh.position.y = -0.15;
      dishGroup.add(plateMesh);

      const rimGeo = new THREE.TorusGeometry(1.7, 0.06, 16, 64);
      const rimMesh = new THREE.Mesh(rimGeo, brassMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.y = -0.02;
      dishGroup.add(rimMesh);
    } else if (dish.dishStyle === 'dessert') {
      const cupGeo = new THREE.CylinderGeometry(1.38, 0.88, 0.85, 48);
      const cupMesh = new THREE.Mesh(cupGeo, sageCeramicMat);
      cupMesh.position.y = -0.35;
      dishGroup.add(cupMesh);

      const rimGeo = new THREE.TorusGeometry(1.38, 0.05, 16, 64);
      const rimMesh = new THREE.Mesh(rimGeo, brassMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.y = 0.08;
      dishGroup.add(rimMesh);
    } else {
      const bowlGeo = new THREE.CylinderGeometry(1.58, 1.02, 0.72, 56);
      const bowlMesh = new THREE.Mesh(bowlGeo, forestMat);
      bowlMesh.position.y = -0.28;
      dishGroup.add(bowlMesh);

      const rimGeo = new THREE.TorusGeometry(1.58, 0.055, 16, 64);
      const rimMesh = new THREE.Mesh(rimGeo, sageCeramicMat);
      rimMesh.rotation.x = Math.PI / 2;
      rimMesh.position.y = 0.08;
      dishGroup.add(rimMesh);
    }

    const textureLoader = new THREE.TextureLoader();
    textureLoader.setCrossOrigin('anonymous');
    const foodRadius = dish.dishStyle === 'platter' ? 1.56 : dish.dishStyle === 'dessert' ? 1.28 : 1.44;
    const foodGeo = new THREE.SphereGeometry(foodRadius, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.34);
    foodGeo.scale(1, 0.42, 1);

    const foodMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0.05,
    });

    textureLoader.load(
      dish.image,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        foodMat.map = tex;
        foodMat.needsUpdate = true;
      },
      undefined,
      () => {
        foodMat.color.setHex(0xd4a84f);
      }
    );

    const foodMesh = new THREE.Mesh(foodGeo, foodMat);
    foodMesh.position.y = dish.dishStyle === 'platter' ? -0.18 : -0.12;
    dishGroup.add(foodMesh);

    const particleCount = 28;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 1.65 + Math.random() * 0.65;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.2) * 1.4;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xefe597,
      size: 0.075,
      transparent: true,
      opacity: 0.85,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    dishGroup.add(particles);

    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      setAutoRotate(false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;
      targetRotationRef.current.y += dx * 0.012;
      targetRotationRef.current.x = Math.max(
        0.05,
        Math.min(1.45, targetRotationRef.current.x + dy * 0.008)
      );
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    const domEl = renderer.domElement;
    domEl.style.touchAction = 'none';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (autoRotateRef.current && !isDragging) {
        targetRotationRef.current.y += 0.007;
      }

      dishGroup.rotation.x += (targetRotationRef.current.x - dishGroup.rotation.x) * 0.1;
      dishGroup.rotation.y += (targetRotationRef.current.y - dishGroup.rotation.y) * 0.1;
      dishGroup.position.y = Math.sin(t * 1.6) * 0.06;
      particles.rotation.y = t * 0.22;

      camera.position.z += (targetZoomRef.current - camera.position.z) * 0.1;
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 340;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [dish]);

  if (!dish) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-[#002C1F]/75 backdrop-blur-md p-0 md:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-[#F4F4F4] text-[#002C1F] rounded-t-[28px] md:rounded-[28px] overflow-hidden shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D5EDC4] text-[#002C1F] text-xs font-bold uppercase tracking-wider">
              <Sparkles size={13} /> 360° 3D Dish View
            </span>
            {dish.isBestseller && (
              <span className="px-3 py-1 rounded-full bg-[#EFE597] text-[#002C1F] text-xs font-bold uppercase tracking-wider">
                Bestseller
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close 3D viewer"
            className="w-10 h-10 rounded-full bg-[#002C1F] text-white flex items-center justify-center hover:bg-[#64AD5A] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* 3D Canvas Stage (with Interactive CSS-3D Fallback when WebGL is disabled) */}
        <div className="relative w-full h-[270px] sm:h-[320px] bg-gradient-to-b from-[#F4F4F4] via-[#F0FFE5]/60 to-[#D5EDC4]/50 flex items-center justify-center">
          {webglAvailable ? (
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center cursor-grab active:cursor-grabbing select-none"
              style={{ perspective: '900px' }}
              onPointerMove={(e) => {
                if (e.buttons === 1) {
                  setAutoRotate(false);
                  setCssRot((r) => ({
                    x: Math.max(0, Math.min(55, r.x - e.movementY * 0.4)),
                    y: r.y + e.movementX * 0.8,
                  }));
                }
              }}
            >
              <div
                className="w-48 h-48 sm:w-56 sm:h-56 rounded-full p-2.5 bg-[#002C1F] border-4 border-[#d4a84f] shadow-[0_28px_50px_rgba(0,44,31,0.35)] transition-transform duration-75"
                style={{
                  transform: `rotateX(${cssRot.x}deg) rotateZ(${cssRot.y}deg)`,
                }}
              >
                <img
                  src={dish.image}
                  alt={dish.name}
                  className="w-full h-full object-cover rounded-full pointer-events-none"
                />
              </div>
            </div>
          )}

          {/* Drag Hint */}
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-[#002C1F]/80 text-white text-xs font-semibold flex items-center gap-1.5">
            <RotateCw size={12} /> Drag or swipe to rotate 360°
          </div>

          {/* Camera Preset Pills */}
          <div className="absolute top-3 right-4 flex flex-col gap-1.5">
            {(['angle', 'top', 'side'] as const).map((preset) => (
              <button
                key={preset}
                onClick={() => setCameraPreset(preset)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  cameraPreset === preset
                    ? 'bg-[#002C1F] text-white'
                    : 'bg-white/90 text-[#002C1F] hover:bg-[#D5EDC4]'
                }`}
              >
                {preset}
              </button>
            ))}
            <button
              onClick={() => setAutoRotate((v) => !v)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1 ${
                autoRotate ? 'bg-[#64AD5A] text-white' : 'bg-white/90 text-[#002C1F]'
              }`}
            >
              <Eye size={11} /> Spin
            </button>
          </div>
        </div>

        {/* Dish Details & Add to Cart */}
        <div className="p-5 sm:p-6 bg-white rounded-t-[24px] -mt-3 relative z-10 overflow-y-auto">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`w-3.5 h-3.5 rounded-sm border flex items-center justify-center ${
                    dish.isVeg ? 'border-[#64AD5A]' : 'border-[#b91c1c]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      dish.isVeg ? 'bg-[#64AD5A]' : 'bg-[#b91c1c]'
                    }`}
                  />
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-[#64AD5A]">
                  {dish.category}
                </span>
                {dish.spiceLevel && (
                  <span className="inline-flex items-center gap-0.5 text-xs text-[#002C1F]/70 font-semibold">
                    {Array.from({ length: dish.spiceLevel }).map((_, idx) => (
                      <Flame key={idx} size={12} className="text-amber-600 fill-amber-500" />
                    ))}
                  </span>
                )}
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-[#002C1F] leading-tight m-0">
                {dish.name}
              </h3>
            </div>
            <div className="text-right shrink-0">
              <div className="text-2xl sm:text-3xl font-extrabold text-[#002C1F]">
                ₹{dish.price}
              </div>
              {dish.serves && (
                <div className="text-xs font-semibold text-[#002C1F]/60">{dish.serves}</div>
              )}
            </div>
          </div>

          <p className="text-[15px] text-[#002C1F]/80 mt-2.5 mb-3 leading-relaxed">
            {dish.description}
          </p>

          <div className="flex flex-wrap gap-1.5 mb-5">
            {dish.ingredients.map((ing) => (
              <span
                key={ing}
                className="px-3 py-1 rounded-full bg-[#F0FFE5] text-[#002C1F] text-xs font-semibold border border-[#CEE0B9]"
              >
                {ing}
              </span>
            ))}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#002C1F]/10">
            {quantity === 0 ? (
              <button
                onClick={() => onAdd(dish)}
                className="w-full bb-pill-btn bb-pill-dark justify-center text-base"
              >
                <Plus size={18} /> Add to Table Order — ₹{dish.price}
              </button>
            ) : (
              <div className="w-full flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 bg-[#D5EDC4] rounded-full px-3 py-1.5">
                  <button
                    onClick={() => onRemove(dish.id)}
                    className="w-9 h-9 rounded-full bg-[#002C1F] text-white flex items-center justify-center cursor-pointer"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="text-lg font-extrabold min-w-[24px] text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={() => onAdd(dish)}
                    className="w-9 h-9 rounded-full bg-[#002C1F] text-white flex items-center justify-center cursor-pointer"
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <button
                  onClick={onClose}
                  className="flex-1 bb-pill-btn bb-pill-dark justify-center"
                >
                  Done · ₹{dish.price * quantity}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
