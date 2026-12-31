export type SiteBranding = {
  hasCustomLogo: boolean;
  logoUrl: string | null;
  brandName: string;
  brandTagline: string;
  showText: boolean;
  updatedAt: string | null;
};

export const DEFAULT_SITE_BRANDING: SiteBranding = {
  hasCustomLogo: false,
  logoUrl: null,
  brandName: 'REGAL',
  brandTagline: 'DENTAL CLINIC',
  showText: true,
  updatedAt: null,
};
