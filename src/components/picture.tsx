import Image from "next/image";
import type { GeneratedImage } from "@/modules/image-generation/types";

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
  image: GeneratedImage;
  sizes?: string;
  priority?: boolean;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.src}
      alt={decorative ? "" : image.alt}
      fill
      sizes={sizes}
      preload={priority}
      placeholder="blur"
      blurDataURL={image.blur}
      className={`object-cover ${className}`}
      style={{ objectPosition: `${image.focusX}% 50%` }}
    />
  );
}
