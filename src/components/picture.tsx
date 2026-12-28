import Image from "next/image";
import type { SceneImage } from "@/modules/image-generation/types";
import { Atmosphere } from "./atmosphere";

/**
 * A picture that fills its frame. Portrait crops of landscape images need more
 * pixels than the frame is wide, so `sizes` accounts for height as well.
 */
export function Picture({
  image,
  sizes = "max(100vw, 150vh)",
  priority = false,
  decorative = false,
  className = "",
}: {
  image: SceneImage;
  sizes?: string;
  priority?: boolean;
  decorative?: boolean;
  className?: string;
}) {
  if (image.kind === "none") return <Atmosphere />;
  return (
    <Image
      src={image.src}
      alt={decorative ? "" : image.alt}
      fill
      sizes={sizes}
      preload={priority}
      placeholder={image.blur ? "blur" : "empty"}
      blurDataURL={image.blur}
      className={`object-cover ${className}`}
      style={{ objectPosition: `${image.focusX}% 50%` }}
    />
  );
}
