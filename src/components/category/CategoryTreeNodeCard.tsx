import {Fragment} from 'react';
import type {CategoryTreeNodeResponse} from '../../api/contracts';
import {resolveAssetUrl} from '../../api/http';
import {cn} from '../../lib/utils';

export interface CategoryTreeNodeCardProps {
  node: CategoryTreeNodeResponse;
  selectedId: string | null;
  onSelect: (node: CategoryTreeNodeResponse) => void;
  onCreateChild: (node: CategoryTreeNodeResponse) => void;
}

export function CategoryTreeNodeCard({node, selectedId, onSelect, onCreateChild}: CategoryTreeNodeCardProps) {
  const selected = selectedId === node.id;
  const resolvedImageUrl = resolveAssetUrl(node.imageUrl);

  return (
    <div className="space-y-3">
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(node)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect(node);
          }
        }}
        className={cn(
          'rounded-xl border bg-white p-4 shadow-sm outline-none transition',
          selected ? 'border-slate-950 ring-1 ring-slate-950' : 'border-slate-200 hover:border-slate-300',
        )}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {resolvedImageUrl ? (
              <img
                src={resolvedImageUrl}
                alt={node.name}
                className="h-10 w-10 flex-none rounded-lg border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-slate-100 text-xs text-slate-400">
                缺图
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-medium text-slate-900">{node.name}</p>
              <p className="truncate text-xs text-slate-500">{node.path}</p>
            </div>
          </div>
          <div className="flex flex-none items-center gap-3">
            <div className="hidden text-xs text-slate-500 sm:block">
              Level {node.level} · 排序 {node.sortOrder}
            </div>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onCreateChild(node);
              }}
              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700"
            >
              新增子类目
            </button>
          </div>
        </div>
      </div>

      {node.children.length ? (
        <div className="ml-6 border-l border-slate-200 pl-4">
          <div className="space-y-3">
            {node.children.map((child) => (
              <Fragment key={child.id}>
                <CategoryTreeNodeCard
                  node={child}
                  selectedId={selectedId}
                  onSelect={onSelect}
                  onCreateChild={onCreateChild}
                />
              </Fragment>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
