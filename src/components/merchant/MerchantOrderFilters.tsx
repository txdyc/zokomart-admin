import type {MerchantOrderFilters as MerchantOrderFiltersValue} from '../../types';
import FormField from '../common/FormField';

interface MerchantOrderFiltersProps {
  filters: MerchantOrderFiltersValue;
  disabled?: boolean;
  onChange: (patch: Partial<MerchantOrderFiltersValue>) => void;
}

export default function MerchantOrderFilters({filters, disabled = false, onChange}: MerchantOrderFiltersProps) {
  return (
    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
      <FormField label="订单状态">
        <select
          value={filters.status}
          disabled={disabled}
          onChange={(event) => onChange({status: event.target.value})}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          <option value="ALL">全部订单状态</option>
          <option value="PENDING_PAYMENT">待支付</option>
          <option value="PAID">已支付</option>
          <option value="PROCESSING">处理中</option>
          <option value="SHIPPED">已发货</option>
          <option value="DELIVERED">已送达</option>
          <option value="CANCELLED">已取消</option>
        </select>
      </FormField>

      <FormField label="支付状态">
        <select
          value={filters.paymentIntentStatus}
          disabled={disabled}
          onChange={(event) => onChange({paymentIntentStatus: event.target.value})}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          <option value="ALL">全部支付状态</option>
          <option value="CREATED">CREATED</option>
          <option value="EXPIRED">EXPIRED</option>
        </select>
      </FormField>

      <FormField label="开始日期">
        <input
          type="date"
          value={filters.from}
          disabled={disabled}
          onChange={(event) => onChange({from: event.target.value})}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-50"
        />
      </FormField>

      <FormField label="结束日期">
        <input
          type="date"
          value={filters.to}
          disabled={disabled}
          onChange={(event) => onChange({to: event.target.value})}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-50"
        />
      </FormField>

      <FormField label="每页条数">
        <select
          value={String(filters.pageSize)}
          disabled={disabled}
          onChange={(event) => onChange({pageSize: Number(event.target.value)})}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm disabled:cursor-not-allowed disabled:bg-slate-50"
        >
          <option value="10">每页 10 条</option>
          <option value="20">每页 20 条</option>
          <option value="50">每页 50 条</option>
        </select>
      </FormField>
    </div>
  );
}
