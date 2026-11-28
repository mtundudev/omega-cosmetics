import type { SyntheticEvent } from "react";

const FALLBACK_PRODUCT_IMAGE = "/products/Aesthetic_Makeup_Collection_Flatlay.jpg";

export function handleMissingProductImage(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  if (image.dataset.fallbackApplied === "true") return;

  image.dataset.fallbackApplied = "true";
  image.srcset = "";
  image.src = FALLBACK_PRODUCT_IMAGE;
}
