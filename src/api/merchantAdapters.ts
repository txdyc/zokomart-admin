import type {AdminMerchantDetailResponse} from './contracts';

type LegacyMerchantDetailResponse = {
  id: string;
  merchantCode: string;
  displayName: string;
  merchantType: string;
  status: string;
  productCount: number;
  createdAt: string;
  updatedAt: string;
};

function isInsightShape(value: unknown): value is AdminMerchantDetailResponse {
  return typeof value === 'object' && value !== null && 'merchant' in value;
}

function isLegacyFlatShape(value: unknown): value is LegacyMerchantDetailResponse {
  return typeof value === 'object' && value !== null && 'id' in value && 'merchantCode' in value && !('merchant' in value);
}

export function normalizeAdminMerchantDetailResponse(value: unknown): AdminMerchantDetailResponse {
  if (isInsightShape(value)) {
    return value;
  }

  if (isLegacyFlatShape(value)) {
    return {
      merchant: {
        id: value.id,
        merchantCode: value.merchantCode,
        displayName: value.displayName,
        merchantType: value.merchantType,
        status: value.status,
        productCount: value.productCount,
        createdAt: value.createdAt,
        updatedAt: value.updatedAt,
      },
      summary: {
        orders7d: 0,
        orders30d: 0,
        gmv7d: '0.00',
        gmv30d: '0.00',
        pendingPaymentOrders: 0,
        pendingFulfillmentOrders: 0,
        cancelledOrders: 0,
      },
      orderStatusBreakdown: {
        PENDING_PAYMENT: 0,
        PAID: 0,
        PROCESSING: 0,
        SHIPPED: 0,
        DELIVERED: 0,
        CANCELLED: 0,
      },
    };
  }

  return {
    merchant: {
      id: '',
      merchantCode: '',
      displayName: '',
      merchantType: '',
      status: 'UNKNOWN',
      productCount: 0,
      createdAt: new Date(0).toISOString(),
      updatedAt: new Date(0).toISOString(),
    },
    summary: {
      orders7d: 0,
      orders30d: 0,
      gmv7d: '0.00',
      gmv30d: '0.00',
      pendingPaymentOrders: 0,
      pendingFulfillmentOrders: 0,
      cancelledOrders: 0,
    },
    orderStatusBreakdown: {
      PENDING_PAYMENT: 0,
      PAID: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0,
    },
  };
}
