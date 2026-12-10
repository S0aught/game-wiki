// Horizontal center, top of the head and bottom of the pose, as percentages
// of the original portrait. Weapons and effects are outside these measurements.
const poseBounds: Record<string, [centerX: number, top: number, bottom: number]> = {
  "exusiai.png": [54, 8, 99],
  "myrtle.png": [50, 20, 98],
  "saria.png": [57, 1, 99],
  "operator-char-002-amiya.webp": [48, 17, 99],
  "operator-char-003-kalts.webp": [50, 7, 93],
  "operator-char-1012-skadi2.webp": [53, 14, 97],
  "operator-char-1042-phatm2.webp": [51, 10, 96],
  "operator-char-1045-svash2.webp": [48, 8, 95],
  "operator-char-1048-orchd2.webp": [48, 18, 95],
  "operator-char-121-lava.webp": [49, 8, 99],
  "operator-char-124-kroos.webp": [46, 13, 100],
  "operator-char-129-bluep.webp": [48, 6, 99],
  "operator-char-140-whitew.webp": [51, 6, 100],
  "operator-char-179-cgbird.webp": [48, 16, 100],
  "operator-char-199-yak.webp": [45, 7, 100],
  "operator-char-2025-shu.webp": [51, 8, 100],
  "operator-char-222-bpipe.webp": [51, 16, 100],
  "operator-char-237-gravel.webp": [49, 3, 97],
  "operator-char-249-mlyss.webp": [49, 4, 99],
  "operator-char-264-f12yin.webp": [51, 3, 97],
  "operator-char-291-aglina.webp": [47, 6, 99],
  "operator-char-293-thorns.webp": [52, 3, 96],
  "operator-char-298-susuro.webp": [48, 8, 99],
  "operator-char-311-mudrok.webp": [49, 10, 95],
  "operator-char-328-cammou.webp": [53, 13, 94],
  "operator-char-350-surtr.webp": [44, 16, 95],
  "operator-char-358-lisa.webp": [52, 16, 95],
  "operator-char-377-gdglow.webp": [54, 18, 95],
  "operator-char-4014-lunacu.webp": [45, 25, 99],
  "operator-char-4040-rockr.webp": [50, 4, 96],
  "operator-char-4047-pianst.webp": [56, 7, 98],
  "operator-char-4054-malist.webp": [47, 4, 98],
  "operator-char-4064-mlynar.webp": [50, 4, 100],
  "operator-char-4088-hodrer.webp": [40, 3, 98],
  "operator-char-4098-vvana.webp": [54, 18, 100],
  "operator-char-4116-blkkgt.webp": [47, 6, 99],
  "operator-char-4165-ctrail.webp": [46, 2, 99],
  "operator-char-4193-lemuen.webp": [50, 9, 99],
  "operator-char-422-aurora.webp": [43, 9, 94],
  "operator-char-4226-veen.webp": [51, 6, 100],
  "operator-char-4231-clemnt.webp": [48, 4, 100],
  "operator-char-484-robrta.webp": [46, 5, 97],
  "operator-char-486-takila.webp": [49, 6, 95],
  "operator-char-493-firwhl.webp": [50, 3, 97],
};

interface OperatorPortraitProps {
  src: string;
  alt: string;
  className: string;
  imageClassName: string;
  loading?: "lazy";
}

export function OperatorPortrait({ src, alt, className, imageClassName, loading }: OperatorPortraitProps) {
  const filename = src.startsWith("/images/entries/") ? src.slice("/images/entries/".length) : "";
  const pose = Object.hasOwn(poseBounds, filename) ? poseBounds[filename] : undefined;
  const [centerX, top, bottom] = pose ?? [50, 7, 93];
  const scale = Math.min(1.12, 86 / (bottom - top));
  const offsetX = Math.max(-6, Math.min(6, (50 - centerX) * scale));
  const offsetY = Math.max(-4, Math.min(4, (50 - (top + bottom) / 2) * scale));

  return (
    <div className={`grid place-items-center [container-type:size] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={loading}
        className={`size-[min(100cqw,100cqh)] object-contain ${imageClassName}`}
        style={{ scale, translate: `${offsetX}% ${offsetY}%` }}
      />
    </div>
  );
}
