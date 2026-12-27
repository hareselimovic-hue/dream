import type { GeneratedImage } from "@/modules/image-generation/types";
import { Picture } from "./picture";

/**
 * The idea at the centre of the product: the picture starts as a blurred slit
 * of light, and opens and sharpens as the dream gets more specific.
 */
export function FocusingPicture({
  image,
  amount,
  sizes,
}: {
  image: GeneratedImage;
  /** 0 is a blurred slit, 1 is fully open and sharp. */
  amount: number;
  sizes?: string;
}) {
  const closed = 36 * (1 - amount);
  return (
    <div
      data-focus={amount.toFixed(2)}
      className="absolute inset-0 overflow-hidden transition-[clip-path] duration-1000 ease-reveal"
      style={{ clipPath: `inset(${closed}% 0 ${closed}% 0)` }}
    >
      <div
        className="absolute -inset-6 transition-[filter] duration-1000 ease-reveal"
        style={{ filter: `blur(${(26 * (1 - amount)).toFixed(1)}px)` }}
      >
        <Picture image={image} sizes={sizes} decorative priority />
      </div>
    </div>
  );
}
