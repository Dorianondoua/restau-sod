import { createCity } from "./city";

export type CityMessage =
  | { type: "init"; canvas: OffscreenCanvas; animated: boolean }
  | { type: "resize"; size: [number, number, number] }
  | { type: "show"; value: boolean }
  | { type: "set"; value: number };

let city: ReturnType<typeof createCity> | undefined;

self.onmessage = ({ data }: MessageEvent<CityMessage>) => {
  if (data.type === "init") {
    try {
      city = createCity(data.canvas, data.animated);
    } catch {
      self.postMessage("failed"); // No WebGL in workers: the page draws the city itself.
    }
  } else if (data.type === "resize") city?.resize(...data.size);
  else if (data.type === "show") city?.show(data.value);
  else city?.set(data.value);
};
