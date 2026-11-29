import Image from "next/image";
import { site } from "@/lib/constants/site";
import { delayStyle } from "@/lib/motion";

/** Who wrote the answers. The photo appears only once `site.ownerPhoto` is set. */
export function AnsweredBy({ text }: { text: string }) {
  return (
    <p
      className="flex animate-rise items-center gap-3 text-muted"
      style={delayStyle(0.14)}
    >
      {site.ownerPhoto && (
        <Image
          src={site.ownerPhoto}
          alt=""
          width={44}
          height={44}
          className="size-11 rounded-full object-cover ring-2 ring-trust-line ring-offset-2"
        />
      )}
      {text}
    </p>
  );
}
