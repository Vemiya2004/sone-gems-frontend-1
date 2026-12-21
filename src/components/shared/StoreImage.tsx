import { useState, type ComponentPropsWithoutRef } from "react";

const local = /^\/images\/(banner[123]|alexandrite|catseye|emerald|ruby|sapphire|spinel)\.png$/;
const cloud = /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\/(?=v\d+\/)/;

function candidates(src: string) {
  const name = local.exec(src)?.[1];
  if (name) {
    const widths = name.startsWith("banner") ? [640, 1024, 1400] : [192, 320, 640, 1024];
    return widths.map(w => `/images/sizes/${name}-${w}.webp ${w}w`).join(", ");
  }
  if (cloud.test(src) && !/[\s,?#]/.test(src)) {
    return [192, 400, 640, 800, 1024, 1440, 1920].map(w =>
      src.replace(cloud, prefix => prefix + `c_limit,w_${w},q_auto:good,f_auto/`) + " " + w + "w"
    ).join(", ");
  }
}

type Props = Omit<ComponentPropsWithoutRef<"img">, "srcSet"> & {src:string; sizes:string};

export function StoreImage({src, sizes, onError, ...props}: Props) {
  const [failed, setFailed] = useState<string>();
  const srcSet = failed === src ? undefined : candidates(src);
  return <img decoding="async" {...props} sizes={sizes} srcSet={srcSet} src={src}
    onError={event => {
      if (srcSet) setFailed(src);
      else onError?.(event);
    }}/>;
}
