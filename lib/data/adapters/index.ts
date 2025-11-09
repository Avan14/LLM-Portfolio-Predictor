/**
 * Data adapter factory
 */

import { DataAdapter } from '@/lib/types'
import { NseEodAdapter } from './NseEodAdapter'
import { TwelveDataAdapter } from './TwelveDataAdapter'
import { BrokerAdapter } from './BrokerAdapter'

export function createDataAdapter(): DataAdapter {
  const dataSource = process.env.DATA_SOURCE || 'nse_eod'

  switch (dataSource) {
    case 'nse_eod':
      return new NseEodAdapter()
    case 'twelve_data':
      return new TwelveDataAdapter()
    case 'broker':
      return new BrokerAdapter()
    case 'mock':
    default:
      // Default to NSE EOD with mock fallback
      return new NseEodAdapter()
  }
}

export { NseEodAdapter, TwelveDataAdapter, BrokerAdapter }

