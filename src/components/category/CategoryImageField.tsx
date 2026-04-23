import {useId, useRef} from 'react';
import {resolveAssetUrl} from '../../api/http';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exponent;
  const trimmed = value >= 10 || exponent === 0 ? value.toFixed(0) : value.toFixed(1);
  return `${trimmed} ${units[exponent]}`;
}

export interface CategoryImageFieldProps {
  currentImageUrl: string | null;
  previewUrl: string | null;
  file: File | null;
  error: string | null;
  hint: string;
  onFileChange: (file: File | null) => void;
}

export function CategoryImageField({currentImageUrl, previewUrl, file, error, hint, onFileChange}: CategoryImageFieldProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const resolvedCurrentImageUrl = resolveAssetUrl(currentImageUrl);

  const handleChange = (nextFile: File | null) => {
    onFileChange(nextFile);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900">类目图片</p>
          <p className="mt-1 text-xs text-slate-500">仅支持图片文件，1 张，≤ 1MB</p>
        </div>
        <label
          htmlFor={inputId}
          className="inline-flex cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700"
        >
          选择图片
        </label>
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(event) => handleChange(event.target.files?.[0] ?? null)}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-600">当前图片</p>
          {resolvedCurrentImageUrl ? (
            <img src={resolvedCurrentImageUrl} alt="当前类目图片" className="h-24 w-24 rounded-xl object-cover" />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-white text-xs text-slate-400">缺图</div>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium text-slate-600">新图预览</p>
          {previewUrl ? (
            <img src={previewUrl} alt="新类目图片预览" className="h-24 w-24 rounded-xl object-cover" />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-xl bg-white text-xs text-slate-400">未选择</div>
          )}
          {file ? (
            <p className="text-xs text-slate-500">
              {file.name} · {formatBytes(file.size)}
            </p>
          ) : null}
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">{hint}</p>
      {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
    </div>
  );
}
