// SPDX-License-Identifier: MPL-2.0
// A parked scene can wake again. A disposed scene cannot.
export function createFrameLoop(step, allowed, clock = globalThis) {
  let pending = null;
  let disposed = false;

  function wake() {
    if (disposed || pending !== null || !allowed()) return;
    const id = clock.requestAnimationFrame((time) => {
      if (pending !== id || disposed) return;
      pending = null;
      if (allowed()) step(time);
    });
    pending = id;
  }
  function park() {
    if (pending !== null) clock.cancelAnimationFrame(pending);
    pending = null;
  }
  function dispose() {
    disposed = true;
    park();
  }
  return { wake, park, dispose };
}
