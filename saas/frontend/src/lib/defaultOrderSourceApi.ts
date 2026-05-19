import { getToken } from './auth'
import type { RefundQuantityCondition, SourceExportData } from './orderApi'
import { ApiError } from './api'

async function requestJson<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = getToken()
  const res = await fetch(path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  const data = (await res.json().catch(() => ({}))) as { message?: string }
  if (!res.ok) {
    throw new ApiError(res.status, data.message || '请求失败')
  }
  return data as T
}

export interface DefaultOrderSource {
  sourceId: string
  sourceName: string
  fieldMapping: Record<string, string>
  stripQuotes?: Record<string, boolean>
  refundQuantityCondition?: RefundQuantityCondition
  createdAt: string
  updatedAt: string
}

export interface ImportDefaultSourceResult {
  success: boolean
  sourceId: string
  sourceName: string
  message: string
}

export interface ParseResult {
  success: boolean
  previewData: Record<string, any>[]
  totalRows: number
}

export const defaultOrderSourceApi = {
  list() {
    return requestJson<DefaultOrderSource[]>('GET', '/api/platform/default-order-sources')
  },

  create(input: {
    sourceName: string
    fieldMapping: Record<string, string>
    stripQuotes?: Record<string, boolean>
    refundQuantityCondition?: RefundQuantityCondition
  }) {
    return requestJson<DefaultOrderSource>('POST', '/api/platform/default-order-sources', input)
  },

  update(
    sourceId: string,
    input: {
      sourceName: string
      fieldMapping: Record<string, string>
      stripQuotes?: Record<string, boolean>
      refundQuantityCondition?: RefundQuantityCondition
    },
  ) {
    return requestJson<DefaultOrderSource>('PUT', `/api/platform/default-order-sources/${sourceId}`, input)
  },

  delete(sourceId: string) {
    return requestJson<{ ok: boolean }>('DELETE', `/api/platform/default-order-sources/${sourceId}`)
  },

  export(sourceId: string) {
    const token = getToken()
    return fetch(`/api/platform/default-order-sources/${sourceId}/export`, {
      method: 'GET',
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
  },

  import(data: SourceExportData) {
    return requestJson<ImportDefaultSourceResult>('POST', '/api/platform/default-order-sources/import', data)
  },

  parseCsv(sourceId: string, csvData: string) {
    return requestJson<ParseResult>('POST', '/api/platform/default-order-sources/parse', { sourceId, csvData })
  },
}
