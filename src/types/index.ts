export type EvidenceType = 'image' | 'video' | 'audio' | 'document' | 'text' | 'screenshot' | 'url'

export type InvestigationType = 
  | 'identify_person'
  | 'estimate_location'
  | 'detect_manipulation'
  | 'find_related_profiles'
  | 'build_timeline'
  | 'verify_authenticity'

export type CaseStatus = 'draft' | 'in_progress' | 'analyzing' | 'completed' | 'archived'

export type AnalysisStatus = 'pending' | 'extracting_metadata' | 'detecting_objects' | 'analyzing_text' | 'searching_matches' | 'comparing_patterns' | 'building_hypothesis' | 'completed' | 'failed'

export type ConfidenceLevel = 'low' | 'medium' | 'high' | 'very_high'

export type EvidenceTag = 'face' | 'vehicle' | 'location' | 'chat' | 'document' | 'suspect' | 'important' | 'verified'

export interface Evidence {
  id: string
  caseId: string
  name: string
  type: EvidenceType
  file?: File
  url?: string
  content?: string
  size?: number
  tags: EvidenceTag[]
  notes: string
  dateAdded: string
  dateApproximate?: string
  source?: string
  importance: 'low' | 'medium' | 'high'
  analysisStatus: AnalysisStatus
  analysisResults?: EvidenceAnalysisResult
}

export interface EvidenceAnalysisResult {
  metadata?: {
    date?: string
    device?: string
    resolution?: string
    geoData?: { lat: number; lng: number }
    duration?: string
    language?: string
  }
  detectedObjects?: Array<{ name: string; confidence: number; boundingBox?: number[] }>
  detectedText?: string[]
  detectedFaces?: number
  manipulationScore?: number
  matches?: Array<{ type: string; source: string; confidence: number; url?: string }>
  sentiment?: 'positive' | 'neutral' | 'negative'
  keywords?: string[]
}

export interface Finding {
  id: string
  caseId: string
  evidenceId?: string
  type: 'observation' | 'match' | 'pattern' | 'anomaly' | 'connection'
  title: string
  description: string
  confidence: ConfidenceLevel
  timestamp: string
  isImportant: boolean
}

export interface Hypothesis {
  id: string
  caseId: string
  title: string
  description: string
  confidence: ConfidenceLevel
  status: 'pending' | 'accepted' | 'rejected' | 'investigating'
  relatedEvidence: string[]
  timestamp: string
}

export interface Case {
  id: string
  name: string
  description: string
  investigationType: InvestigationType
  status: CaseStatus
  objective: string
  dateCreated: string
  dateUpdated: string
  evidenceCount: number
  matchesFound: number
  overallConfidence: ConfidenceLevel
  evidences: Evidence[]
  findings: Finding[]
  hypotheses: Hypothesis[]
  notes: Note[]
  timeline: TimelineEvent[]
}

export interface Note {
  id: string
  caseId: string
  evidenceId?: string
  content: string
  timestamp: string
  isPinned: boolean
}

export interface TimelineEvent {
  id: string
  caseId: string
  title: string
  description: string
  date: string
  type: 'evidence_added' | 'analysis_complete' | 'match_found' | 'hypothesis_created' | 'user_note'
  relatedId?: string
}

export interface AnalysisProgress {
  caseId: string
  currentStep: AnalysisStatus
  progress: number
  partialResults: Finding[]
  startedAt: string
  estimatedCompletion?: string
}

export interface DashboardStats {
  totalCases: number
  activeCases: number
  totalEvidence: number
  totalMatches: number
  recentActivity: TimelineEvent[]
}
