import { api } from './api';

export function fetchStoreOffers() {
  return api('/offers');
}
