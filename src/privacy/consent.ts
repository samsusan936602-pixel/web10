export interface ConsentState {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  saleOrTargetedAds: boolean;
  updatedAt: string;
}

export const DEFAULT_CONSENT: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  saleOrTargetedAds: false,
  updatedAt: "",
};
