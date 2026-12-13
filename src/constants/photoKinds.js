// Which of the bundled listing photos show the inside of a property and which
// show the outside. Classified by looking at each file, one by one.
//
// The property page uses this only to label the 360° photo view truthfully: an
// exterior photo is never presented as a look inside. Anything not listed here
// (for example a photo added through the Sell form) is treated as unknown and
// gets the neutral label, so nothing is claimed about it either way.

const EXTERIOR_PHOTOS = new Set([
  "photo-apartment3",
  "photo-duplex2",
  "photo-duplex3",
  "photo-duplex4",
  "photo-duplex5",
  "photo-duplex6",
  "photo-duplex8",
  "photo-house2",
  "photo-house3",
  "photo-house4",
  "photo-house6",
  "photo-twonhouse1",
  "photo-twonhouse3",
  "photo-twonhouse4",
  "photo-twonhouse5",
  "photo-twonhouse6",
  "photo-villa1",
  "photo-villa2",
  "photo-villa3",
  "photo-villa4",
  "photo-villa5",
  "photo-villa6",
  "photo-villa7",
  "photo-villa8",
  "premium-photo-duplex6",
  "premium-photo-twonhouse2",
  "premium_photo-house1",
  "premium_photo-villa1",
]);

const INTERIOR_PHOTOS = new Set([
  "photo-apartment4",
  "photo-apartment5",
  "photo-apartment6",
  "photo-apartment7",
  "photo-duplex1",
  "photo-duplex7",
  "photo-office2",
  "photo-office3",
  "photo-studio1",
  "photo-studio2",
  "photo-studio4",
  "photo-studio5",
  "photo-studio6",
  "photo-studio7",
  "photo-studio8",
  "photo-studio10",
  "photo-studio11",
  "photo-studio12",
  "photo-studio13",
  "premium-photo-apartment1",
  "premium-photo-apartment2",
  "premium-photo-office1",
  "premium_photo-studio3",
  "premium_photo-studio9",
]);

const nameOf = (src) =>
  String(src || "")
    .split("?")[0]
    .split("/")
    .pop()
    .replace(/\.[a-z0-9]+$/i, "");

/** "interior", "exterior", or "unknown" for a listing photo. */
export function photoKind(src) {
  const name = nameOf(src);
  if (INTERIOR_PHOTOS.has(name)) return "interior";
  if (EXTERIOR_PHOTOS.has(name)) return "exterior";
  return "unknown";
}
