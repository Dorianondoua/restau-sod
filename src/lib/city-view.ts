import type { createCity } from "./city";
import type { CityMessage } from "./city.worker";

type City = ReturnType<typeof createCity>;

/**
 * Shows the 3D city in `host`. It is drawn in a worker when the browser allows it, so building
 * and drawing it never freezes the page. Otherwise it is drawn on the main thread.
 */
export function mountCity(host: HTMLElement, animated: boolean) {
  const state = { size: [0, 0, 1] as [number, number, number], shown: false, stop: 0 };
  let city: Omit<City, "dispose"> | undefined;
  let close = () => {};
  let alive = true;

  const addCanvas = () => {
    const canvas = document.createElement("canvas");
    host.replaceChildren(canvas);
    return canvas;
  };
  const sync = () => {
    city?.resize(...state.size);
    city?.set(state.stop);
    city?.show(state.shown);
  };
  const onMainThread = () => {
    import("./city").then(({ createCity }) => {
      if (!alive) return;
      const local = createCity(addCanvas(), animated);
      city = local;
      close = () => local.dispose();
      sync();
    }).catch(() => {}); // Without WebGL, the section keeps its text and dark background.
  };
  const inWorker = () => {
    const worker = new Worker(new URL("./city.worker.ts", import.meta.url), { type: "module" });
    const send = (message: CityMessage, transfer: Transferable[] = []) => worker.postMessage(message, transfer);
    const canvas = addCanvas().transferControlToOffscreen();
    send({ type: "init", canvas, animated }, [canvas]);
    city = {
      resize: (...size) => send({ type: "resize", size }),
      show: (value) => send({ type: "show", value }),
      set: (value) => send({ type: "set", value }),
    };
    close = () => worker.terminate();
    worker.onmessage = worker.onerror = () => {
      worker.terminate();
      city = undefined;
      onMainThread();
    };
  };

  if ("transferControlToOffscreen" in HTMLCanvasElement.prototype) inWorker();
  else onMainThread();

  const resizer = new ResizeObserver(() => {
    state.size = [host.clientWidth, host.clientHeight, devicePixelRatio];
    city?.resize(...state.size);
  });
  const watcher = new IntersectionObserver(([entry]) => {
    state.shown = entry.isIntersecting;
    city?.show(state.shown);
  });
  resizer.observe(host);
  watcher.observe(host);

  return {
    set(f: number) {
      state.stop = f;
      city?.set(f);
    },
    dispose() {
      alive = false;
      resizer.disconnect();
      watcher.disconnect();
      close();
      host.replaceChildren();
    },
  };
}
