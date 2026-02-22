
export interface UserAttributes {
  bodyType: string;
  skinTone: string;
  estimatedHeight: string;
  stylePersona: string;
  keyFeatures: string[];
}

export interface OutfitSuggestion {
  id: string;
  title: string;
  description: string;
  components: {
    top: string;
    bottom: string;
    footwear: string;
    accessories: string[];
  };
  whyItWorks: string;
  buyingOptions: {
    store: string;
    priceRange: string;
    url: string;
  }[];
}

export interface RecommendationResult {
  attributes: UserAttributes;
  suggestions: OutfitSuggestion[];
}

export type EventType = 'Wedding' | 'Casual' | 'Business Professional' | 'Date Night' | 'Cocktail Party' | 'Gym' | 'Beach';

export interface AppState {
  image: string | null;
  eventType: EventType;
  loading: boolean;
  error: string | null;
  analysis: RecommendationResult | null;
  previewImage: string | null;
  isGeneratingPreview: boolean;
}
