import '@testing-library/jest-dom/vitest';

const storage = new Map();

globalThis.localStorage = {
  clear: () => storage.clear(),
  getItem: (key) => storage.has(key) ? storage.get(key) : null,
  key: (index) => [...storage.keys()][index] ?? null,
  removeItem: (key) => storage.delete(key),
  setItem: (key, value) => storage.set(key, String(value)),
  get length() {
    return storage.size;
  },
};
