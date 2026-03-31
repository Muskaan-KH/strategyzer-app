export type HypothesisStatus = 'unknown' | 'valid' | 'invalid';

export interface CanvasNote {
  id: string;
  title: string;
  description: string;
  status: HypothesisStatus;
}

export interface CanvasSections {
  keyPartners: CanvasNote[];
  keyActivities: CanvasNote[];
  keyResources: CanvasNote[];
  valuePropositions: CanvasNote[];
  customerRelationships: CanvasNote[];
  channels: CanvasNote[];
  customerSegments: CanvasNote[];
  costStructure: CanvasNote[];
  revenueStreams: CanvasNote[];
}

export interface StrategyzerCanvas {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  sections: CanvasSections;
}

// For Pitch Deck
export interface Slide {
  title: string;
  content: string[];
  type: string;
}

export interface PitchDeck {
  canvasId: string;
  slides: Slide[];
}
