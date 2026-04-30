import type { Device } from "@/lib/types";

export function isIphoneTrackable(device: Device) {
  return device.category === "Smartphone" && device.modelName.toLowerCase().includes("iphone");
}
