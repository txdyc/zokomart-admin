import type {FormEvent} from 'react';
import {useEffect, useMemo, useState} from 'react';
import type {AdminMerchantCreateRequest} from '../../api/contracts';

interface CreateMerchantDialogProps {
  open: boolean;
  submitting: boolean;
  error: string | null;
  onErrorChange: () => void;
  onClose: () => void;
  onSubmit: (payload: AdminMerchantCreateRequest) => Promise<void> | void;
}

type MerchantType = AdminMerchantCreateRequest['merchantType'];

export default function CreateMerchantDialog({
  open,
  submitting,
  error,
  onErrorChange,
  onClose,
  onSubmit,
}: CreateMerchantDialogProps) {
  const [displayName, setDisplayName] = useState('');
  const [merchantCode, setMerchantCode] = useState('');
  const [merchantType, setMerchantType] = useState<MerchantType>('THIRD_PARTY');

  useEffect(() => {
    if (!open) {
      return;
    }
    setDisplayName('');
    setMerchantCode('');
    setMerchantType('THIRD_PARTY');
  }, [open]);

  const canSubmit = useMemo(() => {
    return displayName.trim().length > 0 && merchantCode.trim().length > 0 && merchantType.trim().length > 0;
  }, [displayName, merchantCode, merchantType]);

  if (!open) {
    return null;
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !canSubmit) {
      return;
    }

    await onSubmit({
      displayName: displayName.trim(),
      merchantCode: merchantCode.trim(),
      merchantType,
    });
  };

  const handleDisplayNameChange = (value: string) => {
    if (error) {
      onErrorChange();
    }
    setDisplayName(value);
  };

  const handleMerchantCodeChange = (value: string) => {
    if (error) {
      onErrorChange();
    }
    setMerchantCode(value);
  };

  const handleMerchantTypeChange = (value: MerchantType) => {
    if (error) {
      onErrorChange();
    }
    setMerchantType(value);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="text-lg font-semibold text-slate-900">新增商家</h3>
        <p className="mt-2 text-sm text-slate-500">创建后商家将进入待审核状态，可在右侧工作台继续管理。</p>

        <div className="mt-4 space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">商家名称</label>
            <input
              value={displayName}
              onChange={(event) => handleDisplayNameChange(event.target.value)}
              placeholder="请输入商家名称"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">商家编码</label>
            <input
              value={merchantCode}
              onChange={(event) => handleMerchantCodeChange(event.target.value)}
              placeholder="例如：ZM-TP-NEW-001"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">商家类型</label>
            <select
              value={merchantType}
              onChange={(event) => handleMerchantTypeChange(event.target.value as MerchantType)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-blue-500"
            >
              <option value="THIRD_PARTY">第三方商家 (THIRD_PARTY)</option>
              <option value="SELF_OPERATED">平台自营 (SELF_OPERATED)</option>
            </select>
          </div>

          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting || !canSubmit}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? '创建中...' : '创建商家'}
          </button>
        </div>
      </form>
    </div>
  );
}
