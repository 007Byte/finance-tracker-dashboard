/// <reference types="vite/client" />

// ─── Minimal JSX type augmentations for React 19 without @types/react ─────────
// Without @types/react, JSX.IntrinsicAttributes is undefined, so TypeScript
// doesn't know that `key` is always valid on any JSX element.
// This declaration adds `key` to the global JSX intrinsic attributes so that
// all JSX elements accept the standard `key` prop.
declare global {
  namespace JSX {
    interface IntrinsicAttributes {
      key?: string | number | bigint | boolean | null | undefined;
    }
  }
}
