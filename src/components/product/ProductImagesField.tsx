import type {MerchantProductImageFormItem} from '../../pages/merchantAdmin.helpers';
import ThumbnailImage from '../common/ThumbnailImage';

interface ProductImagesFieldProps {
  images: MerchantProductImageFormItem[];
  error: string | null;
  onAddFiles: (files: File[]) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onRemove: (index: number) => void;
}

export default function ProductImagesField({
  images,
  error,
  onAddFiles,
  onMoveUp,
  onMoveDown,
  onRemove,
}: ProductImagesFieldProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">商品图片</h2>
          <p className="mt-1 text-sm text-slate-500">最少 1 张，最多 10 张，第一张为默认图。</p>
        </div>
        <label className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
          添加图片
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => {
              onAddFiles(Array.from(event.target.files ?? []));
              event.currentTarget.value = '';
            }}
          />
        </label>
      </div>

      {images.length ? (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {images.map((image, index) => {
            const previewUrl = image.kind === 'existing' ? image.imageUrl : image.previewUrl;
            const itemKey = image.kind === 'existing' ? image.id : image.clientId;
            return (
              <div key={itemKey} className="rounded-2xl border border-slate-200 p-4">
                <ThumbnailImage src={previewUrl} alt={`商品图片 ${index + 1}`} size="lg" emptyLabel="未选择" />
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className={index === 0 ? 'font-medium text-emerald-700' : 'text-slate-600'}>
                    {index === 0 ? '默认图' : `第 ${index + 1} 张`}
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onMoveUp(index)}
                      disabled={index === 0}
                      className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 disabled:opacity-40"
                    >
                      上移
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveDown(index)}
                      disabled={index === images.length - 1}
                      className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700 disabled:opacity-40"
                    >
                      下移
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemove(index)}
                      className="rounded-lg bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700"
                    >
                      删除
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 px-4 py-5 text-sm text-slate-500">
          当前未添加商品图片。
        </p>
      )}

      {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}
    </section>
  );
}
