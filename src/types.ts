export interface CustomBranding {
  userId: string;
  businessName: string;
  whatsappNumber: string;
  promoText: string;
  promoLink: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface GeneratedCaption {
  id: string;
  userId: string;
  eventType: string;
  tone: string;
  platform: string;
  captionText: string;
  hashtags: string[];
  headline: string;
  ctaText: string;
  variation: string;
  createdAt: string | Date;
  isFavorite?: boolean;
}

export interface MarketingIdea {
  id: string;
  day: string;
  theme: string;
  topic: string;
  captionDraft: string;
  visualIdea: string;
  recommendedHashtags: string[];
}
