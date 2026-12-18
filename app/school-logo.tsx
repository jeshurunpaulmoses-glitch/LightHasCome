import Image from "next/image";
import type { ContentImage } from "./site-copy";

export function SchoolLogo({ image, className, onClick }: {
  image: ContentImage;
  className: string;
  onClick?: () => void;
}) {
  return (
    <a href="#home" className={className} onClick={onClick}>
      <Image src={image.src === "/anita-methodist-logo-v2.webp" ? "/compact" + image.src : image.src} alt={image.alt} width={132} height={132} unoptimized />
    </a>
  );
}
