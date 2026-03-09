import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useStore } from '@/store/useStore'
import { formatDate, formatRelativeTime, formatFileSize, cn } from '@/lib/utils'
import type { Case, Evidence, CaseStatus, ConfidenceLevel, AnalysisStatus } from '@/types'
import {
  ArrowLeft,
  Play,
  Pause,
  FileSearch,
  Target,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  MessageSquare,
  Download,
  Trash2,
  Image,
  Video,
  Music,
  FileText,
  File,
  Tag,
  Star,
  StarOff,
  Activity,
  Eye,
  Brain,
  Search,
  StickyNote,
  Pin,
  Send
} from 'lucide-react'

const statusConfig: Record<CaseStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  draft: { label: 'Borrador', variant: 'secondary' },
  in_progress: { label: 'En Progreso', variant: 'warning' },
  analyzing: { label: 'Analizando', variant: 'default' },
  completed: { label: 'Completado', variant: 'success' },
  archived: { label: 'Archivado', variant: 'outline' }
}

const confidenceConfig: Record<ConfidenceLevel, { label: string; color: string }> = {
  low: { label: 'Bajo', color: 'text-destructive' },
  medium: { label: 'Medio', color: 'text-warning' },
  high: { label: 'Alto', color: 'text-success' },
  very_high: { label: 'Muy Alto', color: 'text-primary' }
}

const analysisSteps: { key: AnalysisStatus; label: string }[] = [
  { key: 'extracting_metadata', label: 'Extrayendo metadatos' },
  { key: 'detecting_objects', label: 'Detectando objetos' },
  { key: 'analyzing_text', label: 'Analizando texto' },
  { key: 'searching_matches', label: 'Buscando coincidencias' },
  { key: 'comparing_patterns', label: 'Comparando patrones' },
  { key: 'building_hypothesis', label: 'Construyendo hipotesis' },
]

const evidenceIcons: Record<string, React.ElementType> = {
  image: Image,
  video: Video,
  audio: Music,
  document: FileText,
  text: FileText,
  screenshot: Image,
  url: FileSearch,
  unknown: File
}

function AnalysisPanel({ caseData }: { caseData: Case }) {
  const { startAnalysis, updateAnalysisProgress, completeAnalysis, addFinding, addHypothesis, analysisProgress } = useStore()
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    if (!isRunning || !analysisProgress) return

    const interval = setInterval(() => {
      const newProgress = Math.min(analysisProgress.progress + Math.random() * 5, 100)
      const stepProgress = (newProgress / 100) * analysisSteps.length
      const newStepIndex = Math.min(Math.floor(stepProgress), analysisSteps.length - 1)

      if (newProgress >= 100) {
        completeAnalysis(caseData.id)
        setIsRunning(false)
        
        // Add sample findings
        addFinding(caseData.id, {
          type: 'observation',
          title: 'Metadatos extraidos correctamente',
          description: 'Se encontraron datos EXIF en 3 imagenes',
          confidence: 'high',
          isImportant: false
        })
        addFinding(caseData.id, {
          type: 'match',
          title: 'Posible coincidencia encontrada',
          description: 'Se detecto un patron similar en bases de datos publicas',
          confidence: 'medium',
          isImportant: true
        })
        addHypothesis(caseData.id, {
          title: 'La imagen fue tomada en zona urbana',
          description: 'Basado en elementos detectados en el fondo',
          confidence: 'medium',
          relatedEvidence: []
        })
        return
      }

      updateAnalysisProgress({
        progress: newProgress,
        currentStep: analysisSteps[newStepIndex]?.key || 'extracting_metadata'
      })
    }, 500)

    return () => clearInterval(interval)
  }, [isRunning, analysisProgress])

  const handleStartAnalysis = () => {
    startAnalysis(caseData.id)
    setIsRunning(true)
  }

  const handlePauseAnalysis = () => {
    setIsRunning(false)
  }

  if (caseData.status === 'completed') {
    return (
      <Card className="border-success/50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-success" />
            <div>
              <h4 className="font-semibold">Analisis Completado</h4>
              <p className="text-sm text-muted-foreground">
                Se encontraron {caseData.matchesFound} coincidencias
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (analysisProgress && analysisProgress.caseId === caseData.id) {
    const currentStep = analysisSteps.find(s => s.key === analysisProgress.currentStep)
    
    return (
      <Card className="border-primary/50 glow-primary">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary animate-pulse" />
              <span className="font-semibold">Analizando...</span>
            </div>
            <Button variant="outline" size="sm" onClick={handlePauseAnalysis}>
              <Pause className="w-4 h-4 mr-1" />
              Pausar
            </Button>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{currentStep?.label}</span>
              <span className="font-mono text-primary">{Math.round(analysisProgress.progress)}%</span>
            </div>
            <Progress value={analysisProgress.progress} className="h-2" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {analysisSteps.slice(0, 6).map((step, i) => {
              const currentIndex = analysisSteps.findIndex(s => s.key === analysisProgress.currentStep)
              const isCompleted = i < currentIndex
              const isCurrent = i === currentIndex
              
              return (
                <div
                  key={step.key}
                  className={cn(
                    "text-xs p-2 rounded text-center",
                    isCompleted && "bg-success/10 text-success",
                    isCurrent && "bg-primary/10 text-primary",
                    !isCompleted && !isCurrent && "bg-muted text-muted-foreground"
                  )}
                >
                  {step.label.split(' ')[0]}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold">Iniciar Analisis</h4>
            <p className="text-sm text-muted-foreground">
              {caseData.evidenceCount} evidencias listas para procesar
            </p>
          </div>
          <Button onClick={handleStartAnalysis} disabled={caseData.evidenceCount === 0}>
            <Play className="w-4 h-4 mr-2" />
            Analizar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function EvidenceGrid({ caseData }: { caseData: Case }) {
  const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Evidencias ({caseData.evidences.length})</h3>
        <Button variant="outline" size="sm">
          <Tag className="w-4 h-4 mr-2" />
          Filtrar
        </Button>
      </div>

      {caseData.evidences.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {caseData.evidences.map((evidence) => {
            const Icon = evidenceIcons[evidence.type] || File
            
            return (
              <button
                key={evidence.id}
                onClick={() => setSelectedEvidence(evidence)}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-lg border text-center transition-all hover:border-primary/50",
                  selectedEvidence?.id === evidence.id && "border-primary bg-primary/5"
                )}
              >
                <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                  <Icon className="w-6 h-6 text-muted-foreground" />
                </div>
                <div className="w-full">
                  <p className="text-xs font-medium truncate">{evidence.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {evidence.size ? formatFileSize(evidence.size) : evidence.type}
                  </p>
                </div>
                {evidence.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 justify-center">
                    {evidence.tags.slice(0, 2).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-[10px] px-1.5">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </button>
            )
          })}
        </div>
      ) : (
        <Card className="py-8">
          <CardContent className="text-center">
            <FileSearch className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">No hay evidencias cargadas</p>
          </CardContent>
        </Card>
      )}

      {/* Evidence Detail Panel */}
      {selectedEvidence && (
        <Card className="mt-4">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-base">{selectedEvidence.name}</CardTitle>
                <CardDescription>
                  {selectedEvidence.type} • {selectedEvidence.size ? formatFileSize(selectedEvidence.size) : 'N/A'}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedEvidence(null)}>
                <XCircle className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Fecha agregada</span>
                <p className="font-medium">{formatDate(selectedEvidence.dateAdded)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Estado</span>
                <p className="font-medium capitalize">{selectedEvidence.analysisStatus.replace('_', ' ')}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Importancia</span>
                <p className="font-medium capitalize">{selectedEvidence.importance}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Etiquetas</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {selectedEvidence.tags.length > 0 ? (
                    selectedEvidence.tags.map(tag => (
                      <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-xs">Sin etiquetas</span>
                  )}
                </div>
              </div>
            </div>
            
            {selectedEvidence.notes && (
              <div>
                <span className="text-sm text-muted-foreground">Notas</span>
                <p className="text-sm mt-1">{selectedEvidence.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function FindingsPanel({ caseData }: { caseData: Case }) {
  const { toggleFindingImportance } = useStore()

  const importantFindings = caseData.findings.filter(f => f.isImportant)
  const otherFindings = caseData.findings.filter(f => !f.isImportant)

  return (
    <div className="space-y-4">
      {importantFindings.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium flex items-center gap-2">
            <Star className="w-4 h-4 text-warning" />
            Hallazgos Importantes
          </h4>
          {importantFindings.map(finding => (
            <Card key={finding.id} className="border-warning/30">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className={cn(
                    "p-1.5 rounded",
                    finding.type === 'match' && "bg-success/10",
                    finding.type === 'observation' && "bg-primary/10",
                    finding.type === 'anomaly' && "bg-destructive/10"
                  )}>
                    {finding.type === 'match' && <Target className="w-4 h-4 text-success" />}
                    {finding.type === 'observation' && <Eye className="w-4 h-4 text-primary" />}
                    {finding.type === 'anomaly' && <AlertTriangle className="w-4 h-4 text-destructive" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium text-sm">{finding.title}</h5>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6"
                        onClick={() => toggleFindingImportance(caseData.id, finding.id)}
                      >
                        <Star className="w-3 h-3 fill-warning text-warning" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{finding.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className={cn("text-xs", confidenceConfig[finding.confidence].color)}>
                        {confidenceConfig[finding.confidence].label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatRelativeTime(finding.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {otherFindings.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Otros Hallazgos</h4>
          {otherFindings.map(finding => (
            <Card key={finding.id}>
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded bg-muted">
                    <Eye className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium text-sm">{finding.title}</h5>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6"
                        onClick={() => toggleFindingImportance(caseData.id, finding.id)}
                      >
                        <StarOff className="w-3 h-3" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{finding.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {caseData.findings.length === 0 && (
        <Card className="py-8">
          <CardContent className="text-center">
            <Search className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              Inicia el analisis para obtener hallazgos
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function HypothesesPanel({ caseData }: { caseData: Case }) {
  const { updateHypothesisStatus } = useStore()

  return (
    <div className="space-y-3">
      {caseData.hypotheses.length > 0 ? (
        caseData.hypotheses.map(hypothesis => (
          <Card key={hypothesis.id}>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Brain className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <h4 className="font-medium">{hypothesis.title}</h4>
                  <p className="text-sm text-muted-foreground mt-1">{hypothesis.description}</p>
                  
                  <div className="flex items-center gap-2 mt-3">
                    <Badge variant="outline" className={confidenceConfig[hypothesis.confidence].color}>
                      Confianza: {confidenceConfig[hypothesis.confidence].label}
                    </Badge>
                    <Badge variant={
                      hypothesis.status === 'accepted' ? 'success' :
                      hypothesis.status === 'rejected' ? 'destructive' :
                      hypothesis.status === 'investigating' ? 'warning' : 'secondary'
                    }>
                      {hypothesis.status === 'pending' && 'Pendiente'}
                      {hypothesis.status === 'accepted' && 'Aceptada'}
                      {hypothesis.status === 'rejected' && 'Rechazada'}
                      {hypothesis.status === 'investigating' && 'Investigando'}
                    </Badge>
                  </div>

                  {hypothesis.status === 'pending' && (
                    <div className="flex items-center gap-2 mt-3">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => updateHypothesisStatus(caseData.id, hypothesis.id, 'accepted')}
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Aceptar
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => updateHypothesisStatus(caseData.id, hypothesis.id, 'rejected')}
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Rechazar
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => updateHypothesisStatus(caseData.id, hypothesis.id, 'investigating')}
                      >
                        <Search className="w-3 h-3 mr-1" />
                        Investigar
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        <Card className="py-8">
          <CardContent className="text-center">
            <Lightbulb className="w-10 h-10 mx-auto text-muted-foreground/50 mb-3" />
            <p className="text-sm text-muted-foreground">
              Las hipotesis se generan durante el analisis
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function NotesPanel({ caseData }: { caseData: Case }) {
  const { addNote, toggleNotePin, deleteNote } = useStore()
  const [newNote, setNewNote] = useState('')

  const handleAddNote = () => {
    if (!newNote.trim()) return
    addNote(caseData.id, newNote)
    setNewNote('')
  }

  const pinnedNotes = caseData.notes.filter(n => n.isPinned)
  const otherNotes = caseData.notes.filter(n => !n.isPinned)

  return (
    <div className="space-y-4">
      {/* Add Note */}
      <div className="flex gap-2">
        <Textarea
          placeholder="Agregar una nota..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          className="min-h-[80px]"
        />
        <Button className="shrink-0" onClick={handleAddNote}>
          <Send className="w-4 h-4" />
        </Button>
      </div>

      {/* Notes List */}
      <ScrollArea className="h-[300px]">
        <div className="space-y-2 pr-4">
          {pinnedNotes.map(note => (
            <Card key={note.id} className="border-primary/30">
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  <Pin className="w-3 h-3 mt-1 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm">{note.content}</p>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(note.timestamp)}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6"
                      onClick={() => toggleNotePin(caseData.id, note.id)}
                    >
                      <Pin className="w-3 h-3 fill-primary" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-destructive"
                      onClick={() => deleteNote(caseData.id, note.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          
          {otherNotes.map(note => (
            <Card key={note.id}>
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  <StickyNote className="w-3 h-3 mt-1 text-muted-foreground" />
                  <div className="flex-1">
                    <p className="text-sm">{note.content}</p>
                    <span className="text-xs text-muted-foreground">
                      {formatRelativeTime(note.timestamp)}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6"
                      onClick={() => toggleNotePin(caseData.id, note.id)}
                    >
                      <Pin className="w-3 h-3" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-6 w-6 text-destructive"
                      onClick={() => deleteNote(caseData.id, note.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}

export function CaseDetail() {
  const { caseId } = useParams<{ caseId: string }>()
  const navigate = useNavigate()
  const { getCaseById, deleteCase } = useStore()
  
  const caseData = caseId ? getCaseById(caseId) : undefined

  if (!caseData) {
    return (
      <Layout title="Caso no encontrado">
        <Card className="py-12">
          <CardContent className="text-center">
            <AlertTriangle className="w-12 h-12 mx-auto text-destructive mb-4" />
            <h3 className="font-semibold mb-2">Caso no encontrado</h3>
            <p className="text-sm text-muted-foreground mb-4">
              El caso que buscas no existe o fue eliminado
            </p>
            <Link to="/cases">
              <Button>Ver todos los casos</Button>
            </Link>
          </CardContent>
        </Card>
      </Layout>
    )
  }

  const status = statusConfig[caseData.status]

  return (
    <Layout 
      title={caseData.name} 
      subtitle={`${caseData.id} • ${formatRelativeTime(caseData.dateUpdated)}`}
    >
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <Link to="/cases">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Badge variant={status.variant}>{status.label}</Badge>
            <Link to={`/reports?case=${caseData.id}`}>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </Button>
            </Link>
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => {
                deleteCase(caseData.id)
                navigate('/cases')
              }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Eliminar
            </Button>
          </div>
        </div>

        {/* Analysis Panel */}
        <AnalysisPanel caseData={caseData} />

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Panel */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="evidence">
              <TabsList className="w-full justify-start">
                <TabsTrigger value="evidence" className="gap-2">
                  <FileSearch className="w-4 h-4" />
                  Evidencias
                </TabsTrigger>
                <TabsTrigger value="findings" className="gap-2">
                  <Target className="w-4 h-4" />
                  Hallazgos
                </TabsTrigger>
                <TabsTrigger value="hypotheses" className="gap-2">
                  <Lightbulb className="w-4 h-4" />
                  Hipotesis
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="evidence" className="mt-4">
                <EvidenceGrid caseData={caseData} />
              </TabsContent>
              
              <TabsContent value="findings" className="mt-4">
                <FindingsPanel caseData={caseData} />
              </TabsContent>
              
              <TabsContent value="hypotheses" className="mt-4">
                <HypothesesPanel caseData={caseData} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Case Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Informacion del Caso</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Creado</span>
                  <span>{formatDate(caseData.dateCreated)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Evidencias</span>
                  <span>{caseData.evidenceCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Coincidencias</span>
                  <span>{caseData.matchesFound}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Confianza</span>
                  <span className={confidenceConfig[caseData.overallConfidence].color}>
                    {confidenceConfig[caseData.overallConfidence].label}
                  </span>
                </div>
                {caseData.description && (
                  <div className="pt-2 border-t">
                    <span className="text-muted-foreground block mb-1">Descripcion</span>
                    <p>{caseData.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Notas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <NotesPanel caseData={caseData} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  )
}
