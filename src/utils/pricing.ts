import { AgeGroup } from '../types';

export type PlanPricing = {
  monthly: { price: number };
  yearly: { price: number; trialDays?: number; promoPrice?: number };
};

export function getPricingForAge(age: AgeGroup | null | undefined): PlanPricing {
  return {
    monthly: { price: 9.99 },
    yearly: { price: 26.99, trialDays: 3 },
  };
} 