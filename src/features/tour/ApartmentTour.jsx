import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Bath,
  BedDouble,
  ChefHat,
  Image as ImageIcon,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sofa,
  Trees,
  Waves,
} from "lucide-react";

/* ---------------------------------------------------------------------------
   Photorealistic 360° walkthrough.

   Each room is a real photograph of a real furnished room, shot as an
   equirectangular panorama (CC0, Poly Haven), mapped onto the inside of a
   sphere with three.js. Drag to look around, scroll or pinch to zoom, and the
   room buttons jump to the next panorama.

   The rooms are sample rooms, not this listing's own flat, and the caption
   under the viewer says so.

   Loaded lazily from PropertyGallery, so it never blocks the property page.
   Every texture and the renderer are disposed on unmount.
   --------------------------------------------------------------------------- */

const ROOM_ICONS = {
  living: Sofa,
  kitchen: ChefHat,
  bedroom: BedDouble,
  bedroom2: BedDouble,
  bathroom: Bath,
  garden: Trees,
  pool: Waves,
  upper: Layers,
};

const FOV_MIN = 32;
const FOV_MAX = 95;
const PITCH_LIMIT = Math.PI / 2.15;

function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export default function ApartmentTour({ fallbackPhoto, listingTitle, rooms = [], onShowPhotos }) {
  const tour = {
    rooms: rooms.map((r) => ({ ...r, id: r.key, Icon: ROOM_ICONS[r.key] ?? Sofa })),
  };
  const hostRef = useRef(null);
  const apiRef = useRef(null);
  const [phase, setPhase] = useState("loading");
  const [progress, setProgress] = useState(0);
  const [room, setRoom] = useState(tour.rooms[0].id);
  const [fullscreen, setFullscreen] = useState(false);

  const goTo = useCallback((id) => {
    const api = apiRef.current;
    const next = tour.rooms.find((r) => r.id === id);
    if (!api || !next) return;
    setRoom(id);
    api.load(next);
  }, [tour]);

  const reset = useCallback(() => {
    const api = apiRef.current;
    const current = tour.rooms.find((r) => r.id === room) || tour.rooms[0];
    if (api) api.reset(current.yaw);
  }, [room, tour]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    if (!hasWebGL()) {
      setPhase("nowebgl");
      return undefined;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      setPhase("nowebgl");
      return undefined;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(82, 1, 0.1, 400);
    camera.rotation.order = "YXZ";

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.cursor = "grab";
    host.appendChild(renderer.domElement);

    const geometry = new THREE.SphereGeometry(120, 64, 40);
    const material = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    // Vertical fov is derived from the frame aspect so portrait phones keep a
    // usable horizontal field of view instead of a narrow vertical slice.
    const baseFov = (aspect) => {
      const targetH = (72 * Math.PI) / 180;
      const v = (2 * Math.atan(Math.tan(targetH / 2) / Math.max(aspect, 0.3)) * 180) / Math.PI;
      return Math.min(96, Math.max(58, v));
    };
    const view = { yaw: tour.rooms[0].yaw, pitch: 0, fov: baseFov(host.clientWidth / Math.max(host.clientHeight, 1)), zoomed: false };
    const pointers = new Map();
    let pinchStart = 0;
    let pinchFov = 75;
    let disposed = false;

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      if (!view.zoomed) view.fov = baseFov(camera.aspect);
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    let raf = 0;
    const loop = () => {
      if (disposed) return;
      camera.rotation.y = view.yaw;
      camera.rotation.x = view.pitch;
      if (camera.fov !== view.fov) {
        camera.fov = view.fov;
        camera.updateProjectionMatrix();
      }
      renderer.render(scene, camera);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const loader = new THREE.TextureLoader();
    let pending = null;

    const load = (next) => {
      setPhase("loading");
      setProgress(0);
      const url = next.src;
      if (pending) pending.abort?.();
      pending = loader.load(
        url,
        (texture) => {
          if (disposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.minFilter = THREE.LinearFilter;
          texture.generateMipmaps = false;
          const old = material.map;
          material.map = texture;
          material.needsUpdate = true;
          if (old) old.dispose();
          view.yaw = next.yaw;
          view.pitch = 0;
          view.zoomed = false;
          view.fov = baseFov(host.clientWidth / Math.max(host.clientHeight, 1));
          setPhase("ready");
        },
        (event) => {
          if (event && event.total) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        },
        () => {
          if (!disposed) setPhase("error");
        }
      );
    };

    apiRef.current = {
      load,
      reset: (yaw) => {
        view.yaw = yaw;
        view.pitch = 0;
        view.zoomed = false;
        view.fov = baseFov(host.clientWidth / Math.max(host.clientHeight, 1));
      },
    };

    load(tour.rooms[0]);

    /* ---- look around: drag, wheel, pinch ---- */
    const el = renderer.domElement;
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

    const onPointerDown = (event) => {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      el.setPointerCapture?.(event.pointerId);
      el.style.cursor = "grabbing";
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        pinchFov = view.fov;
      }
    };

    const onPointerMove = (event) => {
      const prev = pointers.get(event.pointerId);
      if (!prev) return;
      const dx = event.clientX - prev.x;
      const dy = event.clientY - prev.y;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointers.size >= 2) {
        const [a, b] = [...pointers.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchStart > 0) {
          view.zoomed = true;
          view.fov = clamp(pinchFov * (pinchStart / Math.max(dist, 1)), FOV_MIN, FOV_MAX);
        }
        return;
      }

      const speed = 0.0026 * (view.fov / 75);
      view.yaw -= dx * speed;
      view.pitch = clamp(view.pitch - dy * speed, -PITCH_LIMIT, PITCH_LIMIT);
    };

    const endPointer = (event) => {
      pointers.delete(event.pointerId);
      el.style.cursor = "grab";
      if (pointers.size < 2) pinchStart = 0;
    };

    const onWheel = (event) => {
      event.preventDefault();
      view.zoomed = true;
      view.fov = clamp(view.fov + event.deltaY * 0.045, FOV_MIN, FOV_MAX);
    };

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", endPointer);
    el.addEventListener("pointercancel", endPointer);
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      observer.disconnect();
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", endPointer);
      el.removeEventListener("pointercancel", endPointer);
      el.removeEventListener("wheel", onWheel);
      apiRef.current = null;
      geometry.dispose();
      if (material.map) material.map.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rooms]);

  const toggleFullscreen = async () => {
    const el = hostRef.current?.parentElement;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        setFullscreen(false);
      } else {
        await el.requestFullscreen();
        setFullscreen(true);
      }
    } catch {
      /* full screen is a bonus; ignore a refusal */
    }
  };

  if (phase === "nowebgl" || phase === "error") {
    return (
      <div className="relative h-full w-full bg-[#eef0f7]">
        {fallbackPhoto ? (
          <img
            src={fallbackPhoto}
            alt={listingTitle ? `${listingTitle} — photo` : "Property photo"}
            className="h-full w-full object-cover"
          />
        ) : null}
        <div className="absolute inset-x-3 bottom-3 rounded-xl bg-slate-900/80 px-3 py-2 text-[12px] leading-snug text-white">
          {phase === "nowebgl"
            ? "This browser can't show the 360° tour, so here is the listing photo instead."
            : "The 360° tour didn't load. Here is the listing photo instead."}
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-[#eef0f7]">
      <div ref={hostRef} className="h-full w-full" />

      {phase === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#eef0f7]">
          <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-slate-300 border-t-[#4F46E5]" />
          <p className="text-[13px] font-medium text-slate-600">
            Loading 360° room{progress ? ` · ${progress}%` : ""}
          </p>
        </div>
      )}

      {phase === "ready" && (
        <>
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
              360° tour
            </span>
            <span className="hidden rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-medium text-slate-700 backdrop-blur-sm sm:inline-block">
              Sample layout
            </span>
          </div>

          <div className="absolute right-3 top-3 flex items-center gap-1.5">
            {onShowPhotos && (
              <button
                type="button"
                onClick={onShowPhotos}
                aria-label="Show the listing photos"
                className="flex h-8 items-center gap-1.5 rounded-full bg-white/90 px-2.5 text-[11px] font-medium text-slate-700 shadow-sm transition hover:bg-white"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Photos</span>
              </button>
            )}
            <button
              type="button"
              onClick={reset}
              aria-label="Straighten the view"
              className="grid h-8 w-8 place-items-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Exit full screen" : "Full screen"}
              className="grid h-8 w-8 place-items-center rounded-full bg-white/90 text-slate-700 shadow-sm transition hover:bg-white"
            >
              {fullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </button>
          </div>

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-900/70 to-transparent px-3 pb-2.5 pt-8">
            <div className="flex flex-nowrap items-center gap-1 overflow-x-auto pb-0.5 sm:flex-wrap sm:gap-1.5 sm:overflow-visible">
              {tour.rooms.map(({ id, label, Icon }) => {
                const active = room === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => goTo(id)}
                    aria-pressed={active}
                    aria-label={label}
                    title={label}
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-medium transition sm:gap-1.5 sm:px-2.5 ${
                      active
                        ? "bg-white text-[#312e81] shadow"
                        : "bg-white/20 text-white hover:bg-white/35"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 hidden text-[10.5px] leading-snug text-white/80 sm:block">
              Drag to look around · scroll or pinch to zoom · pick a room to move there
            </p>
          </div>
        </>
      )}
    </div>
  );
}
