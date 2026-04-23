import {useMemo} from 'react';
import {useSession} from '../../auth/session';
import FormField from './FormField';

export default function MerchantScopeSwitcher() {
  const {user, activeMerchantId, setActiveMerchantId} = useSession();

  const selectedMerchantLabel = useMemo(
    () => user?.merchantBindings.find((binding) => binding.id === activeMerchantId)?.displayName ?? '选择商家',
    [activeMerchantId, user?.merchantBindings],
  );

  if (!user || user.userType !== 'MERCHANT_ADMIN' || user.merchantBindings.length <= 1) {
    return null;
  }

  return (
    <FormField label="当前商家" className="space-y-2">
      <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
        <select
          value={activeMerchantId ?? ''}
          onChange={(event) => setActiveMerchantId(event.target.value || null)}
          className="min-w-0 bg-transparent text-sm font-medium text-slate-700 outline-none"
          aria-label="切换当前商家"
        >
          {user.merchantBindings.map((merchant) => (
            <option key={merchant.id} value={merchant.id}>
              {merchant.displayName}
            </option>
          ))}
        </select>
        <span className="hidden text-xs text-slate-400 xl:inline">{selectedMerchantLabel}</span>
      </div>
    </FormField>
  );
}
