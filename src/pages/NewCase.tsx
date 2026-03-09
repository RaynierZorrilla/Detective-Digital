import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useStore } from '@/store/useStore'
import { cn, getFileType, formatFileSize } from '@/lib/utils'
import type { InvestigationType, EvidenceType, EvidenceTag } from '@/types'
import {
  Image,
  Video,
  Music,
  FileText,
  Link2,
  File,
  UserSearch,
  MapPin,
  AlertTriangle,
  Users,
  Clock,
  ShieldCheck,
  Upload,
  X,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Check
} from 'lucide-react'

const investigationTypes: { value: InvestigationType; label: string; description: string; icon: React.ElementType }[] = [
  { value: 'identify_person', label: 'Identificar Persona', description: 'Buscar identidad de una persona', icon: UserSearch },
  { value: 'estimate_location', label: 'Estimar Ubicacion', description: 'Determinar donde fue tomada una imagen', icon: MapPin },
  { value: 'detect_manipulation', label: 'Detectar Manipulacion', description: 'Verificar autenticidad de medios', icon: AlertTriangle },
  { value: 'find_related_profiles', label: 'Perfiles Relacionados', description: 'Encontrar cuentas vinculadas', icon: Users },
  { value: 'build_timeline', label: 'Construir Cronologia', description: 'Reconstruir secuencia de eventos', icon: Clock },
  { value: 'verify_authenticity', label: 'Verificar Autenticidad', description: 'Confirmar veracidad de contenido', icon: ShieldCheck },
]

const evidenceTypes: { value: EvidenceType; label: string; icon: React.ElementType; accept: string }[] = [
  { value: 'image', label: 'Foto', icon: Image, accept: 'image/*' },
  { value: 'video', label: 'Video', icon: Video, accept: 'video/*' },
  { value: 'audio', label: 'Audio', icon: Music, accept: 'audio/*' },
  { value: 'text', label: 'Texto', icon: FileText, accept: '.txt,.md' },
  { value: 'screenshot', label: 'Captura', icon: Image, accept: 'image/*' },
  { value: 'document', label: 'Documento', icon: File, accept: '.pdf,.doc,.docx' },
  { value: 'url', label: 'URL', icon: Link2, accept: '' },
]

const tagOptions: { value: EvidenceTag; label: string }[] = [
  { value: 'face', label: 'Rostro' },
  { value: 'vehicle', label: 'Vehiculo' },
  { value: 'location', label: 'Ubicacion' },
  { value: 'chat', label: 'Chat' },
  { value: 'document', label: 'Documento' },
  { value: 'suspect', label: 'Sospechoso' },
  { value: 'important', label: 'Importante' },
]

interface UploadedFile {
  id: string
  file: File
  type: EvidenceType
  tags: EvidenceTag[]
  notes: string
  preview?: string
}

export function NewCase() {
  const navigate = useNavigate()
  const { createCase, addEvidence } = useStore()
  
  const [step, setStep] = useState(1)
  const [caseName, setCaseName] = useState('')
  const [caseDescription, setCaseDescription] = useState('')
  const [investigationType, setInvestigationType] = useState<InvestigationType | null>(null)
  const [objective, setObjective] = useState('')
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [dragActive, setDragActive] = useState(false)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files))
    }
  }, [])

  const handleFiles = (newFiles: File[]) => {
    const uploaded: UploadedFile[] = newFiles.map(file => {
      const type = getFileType(file.name) as EvidenceType
      return {
        id: crypto.randomUUID(),
        file,
        type,
        tags: [],
        notes: '',
        preview: type === 'image' || type === 'screenshot' ? URL.createObjectURL(file) : undefined
      }
    })
    setFiles(prev => [...prev, ...uploaded])
  }

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id))
  }

  const updateFileTags = (id: string, tag: EvidenceTag) => {
    setFiles(prev => prev.map(f => {
      if (f.id === id) {
        const tags = f.tags.includes(tag)
          ? f.tags.filter(t => t !== tag)
          : [...f.tags, tag]
        return { ...f, tags }
      }
      return f
    }))
  }

  const handleSubmit = () => {
    if (!caseName || !investigationType) return

    const caseId = createCase({
      name: caseName,
      description: caseDescription,
      investigationType,
      objective
    })

    // Add evidence
    files.forEach(f => {
      addEvidence(caseId, {
        name: f.file.name,
        type: f.type,
        file: f.file,
        size: f.file.size,
        tags: f.tags,
        notes: f.notes,
        importance: f.tags.includes('important') ? 'high' : 'medium'
      })
    })

    navigate(`/cases/${caseId}`)
  }

  const canProceed = () => {
    if (step === 1) return caseName.trim().length > 0 && investigationType !== null
    if (step === 2) return true
    return true
  }

  return (
    <Layout title="Nueva Investigacion" subtitle="Crear un nuevo caso de investigacion">
      <div className="max-w-4xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                    step >= s
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {step > s ? <Check className="w-5 h-5" /> : s}
                </div>
                {s < 3 && (
                  <div className={cn(
                    "w-24 md:w-32 h-1 mx-2",
                    step > s ? "bg-primary" : "bg-muted"
                  )} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between text-sm text-muted-foreground px-2">
            <span>Informacion</span>
            <span>Evidencias</span>
            <span>Confirmar</span>
          </div>
        </div>

        {/* Step 1: Case Information */}
        {step === 1 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informacion del Caso</CardTitle>
                <CardDescription>Define los detalles basicos de tu investigacion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="caseName">Nombre del caso *</Label>
                  <Input
                    id="caseName"
                    placeholder="Ej: Verificacion de identidad - Caso #24"
                    value={caseName}
                    onChange={(e) => setCaseName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descripcion</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe brevemente el objetivo de esta investigacion..."
                    value={caseDescription}
                    onChange={(e) => setCaseDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Tipo de investigacion *</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {investigationTypes.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setInvestigationType(type.value)}
                        className={cn(
                          "flex items-start gap-3 p-4 rounded-lg border text-left transition-all",
                          investigationType === type.value
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/50"
                        )}
                      >
                        <div className={cn(
                          "p-2 rounded-lg",
                          investigationType === type.value ? "bg-primary/10" : "bg-muted"
                        )}>
                          <type.icon className={cn(
                            "w-5 h-5",
                            investigationType === type.value ? "text-primary" : "text-muted-foreground"
                          )} />
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">{type.label}</h4>
                          <p className="text-xs text-muted-foreground">{type.description}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="objective">Objetivo especifico</Label>
                  <Textarea
                    id="objective"
                    placeholder="Que esperas obtener de esta investigacion?"
                    value={objective}
                    onChange={(e) => setObjective(e.target.value)}
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 2: Evidence Upload */}
        {step === 2 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Cargar Evidencias</CardTitle>
                <CardDescription>Sube los archivos que deseas analizar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Drop Zone */}
                <div
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  className={cn(
                    "relative border-2 border-dashed rounded-lg p-8 text-center transition-all",
                    dragActive
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <input
                    type="file"
                    multiple
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={(e) => e.target.files && handleFiles(Array.from(e.target.files))}
                  />
                  <Upload className="w-10 h-10 mx-auto text-muted-foreground mb-4" />
                  <p className="font-medium mb-1">Arrastra archivos aqui</p>
                  <p className="text-sm text-muted-foreground">
                    o haz clic para seleccionar
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 mt-4">
                    {evidenceTypes.slice(0, 5).map((type) => (
                      <Badge key={type.value} variant="secondary" className="text-xs">
                        <type.icon className="w-3 h-3 mr-1" />
                        {type.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Uploaded Files */}
                {files.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium text-sm">Archivos cargados ({files.length})</h4>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setFiles([])}
                      >
                        Limpiar todo
                      </Button>
                    </div>
                    
                    <div className="space-y-2">
                      {files.map((f) => (
                        <div
                          key={f.id}
                          className="flex items-start gap-3 p-3 rounded-lg bg-muted/50 border"
                        >
                          {/* Preview */}
                          {f.preview ? (
                            <img
                              src={f.preview}
                              alt={f.file.name}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center">
                              <File className="w-6 h-6 text-muted-foreground" />
                            </div>
                          )}

                          {/* Info */}
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{f.file.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatFileSize(f.file.size)} • {f.type}
                            </p>
                            
                            {/* Tags */}
                            <div className="flex flex-wrap gap-1 mt-2">
                              {tagOptions.map((tag) => (
                                <button
                                  key={tag.value}
                                  type="button"
                                  onClick={() => updateFileTags(f.id, tag.value)}
                                  className={cn(
                                    "px-2 py-0.5 rounded text-xs transition-colors",
                                    f.tags.includes(tag.value)
                                      ? "bg-primary text-primary-foreground"
                                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                                  )}
                                >
                                  {tag.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Remove */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="shrink-0"
                            onClick={() => removeFile(f.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Confirmar Investigacion
                </CardTitle>
                <CardDescription>Revisa los detalles antes de iniciar</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Nombre</span>
                    <span className="font-medium">{caseName}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Tipo</span>
                    <span className="font-medium">
                      {investigationTypes.find(t => t.value === investigationType)?.label}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Evidencias</span>
                    <span className="font-medium">{files.length} archivos</span>
                  </div>
                  {caseDescription && (
                    <div className="py-2 border-b">
                      <span className="text-muted-foreground block mb-1">Descripcion</span>
                      <span className="text-sm">{caseDescription}</span>
                    </div>
                  )}
                </div>

                {files.length > 0 && (
                  <div>
                    <h4 className="font-medium text-sm mb-3">Evidencias a analizar</h4>
                    <div className="flex flex-wrap gap-2">
                      {files.map((f) => (
                        <Badge key={f.id} variant="secondary" className="gap-1">
                          <File className="w-3 h-3" />
                          {f.file.name.length > 20 
                            ? f.file.name.slice(0, 20) + '...' 
                            : f.file.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-sm text-muted-foreground">
                    Al iniciar la investigacion, el sistema analizara automaticamente todas las evidencias 
                    utilizando multiples modulos de deteccion. Podras ver el progreso en tiempo real.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setStep(s => s - 1)}
            disabled={step === 1}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Anterior
          </Button>

          {step < 3 ? (
            <Button
              onClick={() => setStep(s => s + 1)}
              disabled={!canProceed()}
            >
              Siguiente
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} disabled={!canProceed()}>
              <Sparkles className="w-4 h-4 mr-2" />
              Iniciar Investigacion
            </Button>
          )}
        </div>
      </div>
    </Layout>
  )
}
