// Local demo accounts.
//
// Sign up, login and password reset run entirely in this browser: there is no
// backend and no third-party auth service. Passwords are never stored as plain
// text - each account keeps a random salt plus a PBKDF2 hash of the password.

const STORAGE_KEY = "hub-estate-accounts";

const normalizeEmail = (email) => String(email ?? "").trim().toLowerCase();

const toHex = (buffer) =>
  Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

const readAccounts = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeAccounts = (accounts) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
};

const makeId = () =>
  `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const makeSalt = () => {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256);
    }
  }
  return toHex(bytes);
};

// Two small hashes, used only when Web Crypto is unavailable (for example when
// the page is opened over plain http on a LAN address instead of localhost).
const fallbackHash = (value) => {
  let first = 0x811c9dc5;
  let second = 0xc2b2ae35;
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    first = (first ^ code) * 0x01000193;
    second = (second ^ code) * 0x85ebca6b;
  }
  return `${(first >>> 0).toString(16)}${(second >>> 0).toString(16)}`;
};

const hashPassword = async (password, salt) => {
  const value = `${salt}:${String(password)}`;

  if (globalThis.crypto?.subtle) {
    const encoder = new TextEncoder();
    const key = await globalThis.crypto.subtle.importKey(
      "raw",
      encoder.encode(value),
      "PBKDF2",
      false,
      ["deriveBits"]
    );
    const bits = await globalThis.crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: encoder.encode(salt),
        iterations: 100000,
        hash: "SHA-256",
      },
      key,
      256
    );
    return `pbkdf2$${toHex(bits)}`;
  }

  return `fallback$${fallbackHash(value)}`;
};

const sanitize = (account) =>
  account
    ? {
        id: account.id,
        name: account.name,
        email: account.email,
        avatar: account.avatar || "",
      }
    : null;

export const findUsersByEmail = async (email) => {
  const wanted = normalizeEmail(email);
  return readAccounts()
    .filter((account) => normalizeEmail(account.email) === wanted)
    .map(sanitize);
};

export const findUser = async (email) => {
  const users = await findUsersByEmail(email);
  return users[0] || null;
};

export const registerAccount = async (userData) => {
  const email = normalizeEmail(userData?.email);
  const password = String(userData?.password ?? "");

  if (!email || !password) {
    throw new Error("Email and password are required.");
  }
  if (readAccounts().some((account) => normalizeEmail(account.email) === email)) {
    throw new Error("An account with this email already exists.");
  }

  const salt = makeSalt();
  const account = {
    id: makeId(),
    name: String(userData?.name ?? "").trim() || email.split("@")[0],
    email,
    avatar: userData?.avatar || "",
    salt,
    password: await hashPassword(password, salt),
    createdAt: new Date().toISOString(),
  };

  writeAccounts([...readAccounts(), account]);

  return sanitize(account);
};

export const loginUser = async ({ email, password }) => {
  const wanted = normalizeEmail(email);
  const account = readAccounts().find(
    (item) => normalizeEmail(item.email) === wanted
  );

  if (!account) {
    throw new Error("No account found with this email address.");
  }

  const hashed = await hashPassword(password, account.salt);
  if (hashed !== account.password) {
    throw new Error("Incorrect password. Please try again.");
  }

  return sanitize(account);
};

export const updatePassword = async ({ email, password }) => {
  const wanted = normalizeEmail(email);
  const accounts = readAccounts();
  const index = accounts.findIndex(
    (item) => normalizeEmail(item.email) === wanted
  );

  if (index === -1) {
    throw new Error("No account found with this email address.");
  }
  if (!String(password ?? "")) {
    throw new Error("Please choose a new password.");
  }

  const salt = makeSalt();
  const updated = {
    ...accounts[index],
    salt,
    password: await hashPassword(password, salt),
  };

  accounts[index] = updated;
  writeAccounts(accounts);

  return sanitize(updated);
};

export const toSessionUser = (user) =>
  user
    ? {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      }
    : null;
