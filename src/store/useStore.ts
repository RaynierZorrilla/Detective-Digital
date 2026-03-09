import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { Case, Evidence, Finding, Hypothesis, Note, AnalysisProgress, CaseStatus, InvestigationType, EvidenceTag } from '@/types'
import { generateCaseId } from '@/lib/utils'

interface AppState {
  cases: Case[]
  currentCaseId: string | null
  analysisProgress: AnalysisProgress | null
  
  // Case actions
  createCase: (data: { name: string; description: string; investigationType: InvestigationType; objective: string }) => string
  updateCase: (caseId: string, updates: Partial<Case>) => void
  deleteCase: (caseId: string) => void
  setCurrentCase: (caseId: string | null) => void
  getCaseById: (caseId: string) => Case | undefined
  updateCaseStatus: (caseId: string, status: CaseStatus) => void
  
  // Evidence actions
  addEvidence: (caseId: string, evidence: Omit<Evidence, 'id' | 'caseId' | 'dateAdded' | 'analysisStatus'>) => string
  updateEvidence: (caseId: string, evidenceId: string, updates: Partial<Evidence>) => void
  removeEvidence: (caseId: string, evidenceId: string) => void
  updateEvidenceTags: (caseId: string, evidenceId: string, tags: EvidenceTag[]) => void
  
  // Finding actions
  addFinding: (caseId: string, finding: Omit<Finding, 'id' | 'caseId' | 'timestamp'>) => void
  toggleFindingImportance: (caseId: string, findingId: string) => void
  
  // Hypothesis actions
  addHypothesis: (caseId: string, hypothesis: Omit<Hypothesis, 'id' | 'caseId' | 'timestamp' | 'status'>) => void
  updateHypothesisStatus: (caseId: string, hypothesisId: string, status: Hypothesis['status']) => void
  
  // Note actions
  addNote: (caseId: string, content: string, evidenceId?: string) => void
  toggleNotePin: (caseId: string, noteId: string) => void
  deleteNote: (caseId: string, noteId: string) => void
  
  // Analysis actions
  startAnalysis: (caseId: string) => void
  updateAnalysisProgress: (progress: Partial<AnalysisProgress>) => void
  completeAnalysis: (caseId: string) => void
  
  // Dashboard
  getDashboardStats: () => { totalCases: number; activeCases: number; totalEvidence: number; totalMatches: number }
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      cases: [],
      currentCaseId: null,
      analysisProgress: null,

      createCase: (data) => {
        const caseId = generateCaseId()
        const newCase: Case = {
          id: caseId,
          ...data,
          status: 'draft',
          dateCreated: new Date().toISOString(),
          dateUpdated: new Date().toISOString(),
          evidenceCount: 0,
          matchesFound: 0,
          overallConfidence: 'low',
          evidences: [],
          findings: [],
          hypotheses: [],
          notes: [],
          timeline: [{
            id: uuidv4(),
            caseId,
            title: 'Caso creado',
            description: `Investigacion "${data.name}" iniciada`,
            date: new Date().toISOString(),
            type: 'evidence_added'
          }]
        }
        set((state) => ({ cases: [...state.cases, newCase] }))
        return caseId
      },

      updateCase: (caseId, updates) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId ? { ...c, ...updates, dateUpdated: new Date().toISOString() } : c
          )
        }))
      },

      deleteCase: (caseId) => {
        set((state) => ({
          cases: state.cases.filter((c) => c.id !== caseId),
          currentCaseId: state.currentCaseId === caseId ? null : state.currentCaseId
        }))
      },

      setCurrentCase: (caseId) => {
        set({ currentCaseId: caseId })
      },

      getCaseById: (caseId) => {
        return get().cases.find((c) => c.id === caseId)
      },

      updateCaseStatus: (caseId, status) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId ? { ...c, status, dateUpdated: new Date().toISOString() } : c
          )
        }))
      },

      addEvidence: (caseId, evidenceData) => {
        const evidenceId = uuidv4()
        const evidence: Evidence = {
          ...evidenceData,
          id: evidenceId,
          caseId,
          dateAdded: new Date().toISOString(),
          analysisStatus: 'pending'
        }
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  evidences: [...c.evidences, evidence],
                  evidenceCount: c.evidenceCount + 1,
                  dateUpdated: new Date().toISOString(),
                  timeline: [...c.timeline, {
                    id: uuidv4(),
                    caseId,
                    title: 'Evidencia agregada',
                    description: evidenceData.name,
                    date: new Date().toISOString(),
                    type: 'evidence_added',
                    relatedId: evidenceId
                  }]
                }
              : c
          )
        }))
        return evidenceId
      },

      updateEvidence: (caseId, evidenceId, updates) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  evidences: c.evidences.map((e) =>
                    e.id === evidenceId ? { ...e, ...updates } : e
                  ),
                  dateUpdated: new Date().toISOString()
                }
              : c
          )
        }))
      },

      removeEvidence: (caseId, evidenceId) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  evidences: c.evidences.filter((e) => e.id !== evidenceId),
                  evidenceCount: c.evidenceCount - 1,
                  dateUpdated: new Date().toISOString()
                }
              : c
          )
        }))
      },

      updateEvidenceTags: (caseId, evidenceId, tags) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  evidences: c.evidences.map((e) =>
                    e.id === evidenceId ? { ...e, tags } : e
                  )
                }
              : c
          )
        }))
      },

      addFinding: (caseId, findingData) => {
        const finding: Finding = {
          ...findingData,
          id: uuidv4(),
          caseId,
          timestamp: new Date().toISOString()
        }
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  findings: [...c.findings, finding],
                  matchesFound: findingData.type === 'match' ? c.matchesFound + 1 : c.matchesFound,
                  dateUpdated: new Date().toISOString()
                }
              : c
          )
        }))
      },

      toggleFindingImportance: (caseId, findingId) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  findings: c.findings.map((f) =>
                    f.id === findingId ? { ...f, isImportant: !f.isImportant } : f
                  )
                }
              : c
          )
        }))
      },

      addHypothesis: (caseId, hypothesisData) => {
        const hypothesis: Hypothesis = {
          ...hypothesisData,
          id: uuidv4(),
          caseId,
          timestamp: new Date().toISOString(),
          status: 'pending'
        }
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  hypotheses: [...c.hypotheses, hypothesis],
                  timeline: [...c.timeline, {
                    id: uuidv4(),
                    caseId,
                    title: 'Hipotesis generada',
                    description: hypothesisData.title,
                    date: new Date().toISOString(),
                    type: 'hypothesis_created',
                    relatedId: hypothesis.id
                  }],
                  dateUpdated: new Date().toISOString()
                }
              : c
          )
        }))
      },

      updateHypothesisStatus: (caseId, hypothesisId, status) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  hypotheses: c.hypotheses.map((h) =>
                    h.id === hypothesisId ? { ...h, status } : h
                  )
                }
              : c
          )
        }))
      },

      addNote: (caseId, content, evidenceId) => {
        const note: Note = {
          id: uuidv4(),
          caseId,
          evidenceId,
          content,
          timestamp: new Date().toISOString(),
          isPinned: false
        }
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  notes: [...c.notes, note],
                  dateUpdated: new Date().toISOString()
                }
              : c
          )
        }))
      },

      toggleNotePin: (caseId, noteId) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  notes: c.notes.map((n) =>
                    n.id === noteId ? { ...n, isPinned: !n.isPinned } : n
                  )
                }
              : c
          )
        }))
      },

      deleteNote: (caseId, noteId) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  notes: c.notes.filter((n) => n.id !== noteId)
                }
              : c
          )
        }))
      },

      startAnalysis: (caseId) => {
        set({
          analysisProgress: {
            caseId,
            currentStep: 'extracting_metadata',
            progress: 0,
            partialResults: [],
            startedAt: new Date().toISOString()
          }
        })
        get().updateCaseStatus(caseId, 'analyzing')
      },

      updateAnalysisProgress: (progress) => {
        set((state) => ({
          analysisProgress: state.analysisProgress
            ? { ...state.analysisProgress, ...progress }
            : null
        }))
      },

      completeAnalysis: (caseId) => {
        set({ analysisProgress: null })
        get().updateCaseStatus(caseId, 'completed')
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  timeline: [...c.timeline, {
                    id: uuidv4(),
                    caseId,
                    title: 'Analisis completado',
                    description: 'Todos los modulos de analisis han finalizado',
                    date: new Date().toISOString(),
                    type: 'analysis_complete'
                  }]
                }
              : c
          )
        }))
      },

      getDashboardStats: () => {
        const cases = get().cases
        return {
          totalCases: cases.length,
          activeCases: cases.filter((c) => c.status === 'in_progress' || c.status === 'analyzing').length,
          totalEvidence: cases.reduce((acc, c) => acc + c.evidenceCount, 0),
          totalMatches: cases.reduce((acc, c) => acc + c.matchesFound, 0)
        }
      }
    }),
    {
      name: 'detective-digital-storage'
    }
  )
)
