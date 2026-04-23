import {resolveAssetUrl} from '../../api/http';

interface ThumbnailImageProps {
  src: string | null | undefined;
  alt: string;
  size?: 'sm' | 'md' | 'lg';
  emptyLabel?: string;
}

function resolveDimensions(size: ThumbnailImageProps['size']) {
  switch (size) {
    case 'sm':
      return 'h-10 w-10';
    case 'lg':
      return 'h-24 w-24';
    default:
      return 'h-14 w-14';
  }
}

export default function ThumbnailImage({
  src,
  alt,
  size = 'md',
  emptyLabel = '无图',
}: ThumbnailImageProps) {
  const dimensions = resolveDimensions(size);
  const resolvedSrc = resolveAssetUrl(src);

  if (resolvedSrc) {
    return <img src={resolvedSrc} alt={alt} className={`${dimensions} rounded-xl object-cover`} />;
  }

  return (
    <div
      className={`${dimensions} flex items-center justify-center rounded-xl bg-slate-100 text-center text-xs text-slate-400`}
    >
      {emptyLabel}
    </div>
  );
}
