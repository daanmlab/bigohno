/* Web Worker: runs one check job in isolation so that slow or endless code can be stopped. */
importScripts("../vendor/acorn.min.js", "engine.js");
const engine = self.ComplexityEngine(self.acorn, self);
self.onmessage = (e) => {
  try {
    engine.runJob(e.data, (ev) => self.postMessage(ev));
  } catch (err) {
    self.postMessage({ type: "error", stage: "run", message: err.message });
  }
};
