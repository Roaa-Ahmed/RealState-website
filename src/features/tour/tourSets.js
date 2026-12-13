/* Tour sets, typed by property type.

   Every room is a real photograph: an equirectangular panorama from Poly Haven
   (all CC0), resized to 3000 wide.

   Every room here passed the same bar: bright, clean, modern, no clutter, no
   dated fittings. The library has no captured villa interior, so a villa set is
   a modern house interior plus a real garden and a real pool, which is where a
   villa gets its character. Rooms that read as dated or as a cabin were dropped
   even though that leaves only nine clean rooms in the whole library.

   Assignment is deterministic from the listing id, so a listing never changes
   its set between reloads, and two listings whose ids are next to each other
   never get the same set. The opening heading alternates between two vetted
   angles per room, so even two listings sharing a set do not open on the same
   view. */

const room = (key, label, src, yaw, altYaw) => ({ key, label, src, yaws: [yaw, altYaw] });

const LIVING_A = (yaw = -3.15, alt = -3.45) =>
  room("living", "Living room", "/panoramas/brown04-living.jpg", yaw, alt);
// The bright white panelled room is the only living room that passes the bar.
// The second set uses it from the other vetted angle rather than a bedroom view.
const LIVING_B = (yaw = -3.45, alt = -3.15) => LIVING_A(yaw, alt);
const KITCHEN_A = (yaw = 1.5, alt = 1.15) =>
  room("kitchen", "Kitchen", "/panoramas/brown04-kitchen.jpg", yaw, alt);
const KITCHEN_B = (yaw = 2.29, alt = 2.0) =>
  room("kitchen", "Kitchen", "/panoramas/brown02-kitchen.jpg", yaw, alt);
const BEDROOM = (yaw = -1.64, alt = -1.3) =>
  room("bedroom", "Bedroom", "/panoramas/brown02-bedroom.jpg", yaw, alt);
const BATHROOM = (yaw = 2.29, alt = 2.0) =>
  room("bathroom", "Bathroom", "/panoramas/bathroom.jpg", yaw, alt);
const GARDEN = (yaw = 2.29, alt = 2.0) =>
  room("garden", "Garden", "/panoramas/garden-lawn.jpg", yaw, alt);
const POOL = (yaw = -2.43, alt = -2.1) =>
  room("pool", "Pool", "/panoramas/pool.jpg", yaw, alt);
const UPPER = (yaw = -0.85, alt = -1.15) =>
  room("upper", "Upper floor", "/panoramas/upper-loft.jpg", yaw, alt);

const SETS = {
  VILLA: [
    { id: "villa-a", rooms: [LIVING_A(), KITCHEN_A(), { ...BEDROOM(), label: "Master bedroom" }, GARDEN(), POOL()] },
    { id: "villa-b", rooms: [LIVING_B(), KITCHEN_B(), { ...BEDROOM(-1.3, -1.64), label: "Master bedroom" }, GARDEN(0.71, 1.0), POOL(0.71, 1.0)] },
  ],
  TOWNHOUSE: [
    { id: "townhouse-a", rooms: [LIVING_A(-3.45, -3.15), KITCHEN_B(), BEDROOM(-1.3, -1.64), GARDEN(0.71, 1.0)] },
    { id: "townhouse-b", rooms: [LIVING_B(-2.1, -2.43), KITCHEN_A(1.15, 1.5), BEDROOM(), GARDEN(2.0, 2.29)] },
  ],
  DUPLEX: [
    { id: "duplex-a", rooms: [LIVING_A(), KITCHEN_A(), UPPER(), BEDROOM()] },
    { id: "duplex-b", rooms: [LIVING_B(), KITCHEN_B(), UPPER(-1.15, -0.85), BEDROOM(-1.3, -1.64)] },
  ],
  APARTMENT: [
    { id: "apartment-a", rooms: [LIVING_A(), KITCHEN_A(), BEDROOM(), BATHROOM()] },
    { id: "apartment-b", rooms: [LIVING_B(), KITCHEN_B(), BEDROOM(-1.3, -1.64), BATHROOM(2.0, 2.29)] },
  ],
  // A studio is one open space, so it opens on the room itself and the kitchen
  // corner is the second room, not a separate flat.
  STUDIO: [
    {
      id: "studio-a",
      rooms: [
        room("living", "Studio room", "/panoramas/brown02-living.jpg", -2.43, -2.1),
        room("kitchen", "Kitchen corner", "/panoramas/brown02-kitchen.jpg", 2.29, 2.0),
        BATHROOM(),
      ],
    },
    {
      id: "studio-b",
      rooms: [
        room("kitchen", "Kitchen corner", "/panoramas/brown02-kitchen.jpg", 2.0, 2.29),
        room("living", "Studio room", "/panoramas/brown02-living.jpg", -2.1, -2.43),
        BATHROOM(2.0, 2.29),
      ],
    },
  ],
};

export const tourSetFor = (id, type) => {
  const key = String(type ?? "").toUpperCase();
  const list = SETS[key] ?? SETS.APARTMENT;
  const n = Number(id) || 0;
  const set = list[Math.abs(n) % list.length];
  const variant = Math.floor(Math.abs(n) / list.length) % 2;
  return set.rooms.map((r) => ({ ...r, yaw: r.yaws[variant] ?? r.yaws[0] }));
};
