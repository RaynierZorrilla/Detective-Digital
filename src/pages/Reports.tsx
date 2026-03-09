import { useState } from 'react'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useStore } from '@/store/useStore'
import { formatDate, cn } from '@/lib/utils'
import type { Case, ConfidenceLevel } from '@/types'
import {
  FileText,
  Download,
  Copy,
  Printer,
  FileSearch,
  Target,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Eye
} from 'lucide-react'

const confidenceConfig: Record<ConfidenceLevel, { label: string; color: string }> = {
  low: { label: 'Bajo', color: 'text-destructive' },
  medium: { label: 'Medio', color: 'text-warning' },
  high: { label: 'Alto', color: 'text-success' },
  very_high: { label: 'Muy Alto', color: 'text-primary' }
}

function ReportPreview({ caseData }: { caseData: Case }) {
  return (
    <div className="bg-background border rounded-lg p-8 space-y-6">
      {/* Header */}
      <div className="border-b pb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">Reporte de Investigacion</h1>
            <p className="text-muted-foreground">{caseData.id}</p>
          </div>
          <Badge variant="secondary" className="text-xs">
            Generado: {formatDate(new Date().toISOString())}
          </Badge>
        </div>
        <h2 className="text-xl font-semibold">{caseData.name}</h2>
        {caseData.description && (
          <p className="text-muted-foreground mt-2">{caseData.description}</p>
        )}
      </div>

      {/* Summary */}
      <div>
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Eye className="w-5 h-5" />
          Resumen Ejecutivo
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold">{caseData.evidenceCount}</p>
            <p className="text-sm text-muted-foreground">Evidencias</p>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold">{caseData.matchesFound}</p>
            <p className="text-sm text-muted-foreground">Coincidencias</p>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <p className="text-2xl font-bold">{caseData.hypotheses.length}</p>
            <p className="text-sm text-muted-foreground">Hipotesis</p>
          </div>
          <div className="p-4 rounded-lg bg-muted/50">
            <p className={cn("text-2xl font-bold", confidenceConfig[caseData.overallConfidence].color)}>
              {confidenceConfig[caseData.overallConfidence].label}
            </p>
            <p className="text-sm text-muted-foreground">Confianza</p>
          </div>
        </div>
      </div>

      {/* Findings */}
      {caseData.findings.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Hallazgos Clave
          </h3>
          <div className="space-y-2">
            {caseData.findings.filter(f => f.isImportant).map((finding, i) => (
              <div key={finding.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                <span className="font-bold text-primary">{i + 1}.</span>
                <div>
                  <p className="font-medium">{finding.title}</p>
                  <p className="text-sm text-muted-foreground">{finding.description}</p>
                  <Badge variant="outline" className={cn("mt-2 text-xs", confidenceConfig[finding.confidence].color)}>
                    Confianza: {confidenceConfig[finding.confidence].label}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hypotheses */}
      {caseData.hypotheses.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Hipotesis
          </h3>
          <div className="space-y-2">
            {caseData.hypotheses.map(hypothesis => (
              <div key={hypothesis.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                {hypothesis.status === 'accepted' && <CheckCircle2 className="w-4 h-4 text-success mt-1" />}
                {hypothesis.status === 'rejected' && <AlertTriangle className="w-4 h-4 text-destructive mt-1" />}
                {hypothesis.status === 'pending' && <Clock className="w-4 h-4 text-muted-foreground mt-1" />}
                {hypothesis.status === 'investigating' && <Eye className="w-4 h-4 text-warning mt-1" />}
                <div>
                  <p className="font-medium">{hypothesis.title}</p>
                  <p className="text-sm text-muted-foreground">{hypothesis.description}</p>
                  <Badge 
                    variant={
                      hypothesis.status === 'accepted' ? 'success' :
                      hypothesis.status === 'rejected' ? 'destructive' : 'secondary'
                    }
                    className="mt-2 text-xs"
                  >
                    {hypothesis.status === 'pending' && 'Pendiente'}
                    {hypothesis.status === 'accepted' && 'Confirmada'}
                    {hypothesis.status === 'rejected' && 'Descartada'}
                    {hypothesis.status === 'investigating' && 'En investigacion'}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Evidence List */}
      {caseData.evidences.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <FileSearch className="w-5 h-5" />
            Evidencias Analizadas
          </h3>
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3 font-medium">Archivo</th>
                  <th className="text-left p-3 font-medium">Tipo</th>
                  <th className="text-left p-3 font-medium">Estado</th>
                  <th className="text-left p-3 font-medium">Etiquetas</th>
                </tr>
              </thead>
              <tbody>
                {caseData.evidences.map(evidence => (
                  <tr key={evidence.id} className="border-t">
                    <td className="p-3">{evidence.name}</td>
                    <td className="p-3 capitalize">{evidence.type}</td>
                    <td className="p-3 capitalize">{evidence.analysisStatus.replace('_', ' ')}</td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1">
                        {evidence.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="border-t pt-6 text-center text-sm text-muted-foreground">
        <p>Reporte generado por Detective Digital</p>
        <p>Este documento es confidencial y solo para uso autorizado</p>
      </div>
    </div>
  )
}

export function Reports() {
  const { cases } = useStore()
  const [selectedCase, setSelectedCase] = useState<string | null>(null)
  const [reportType, setReportType] = useState<'complete' | 'summary' | 'evidence'>('complete')

  const completedCases = cases.filter(c => c.status === 'completed' || c.evidences.length > 0)
  const caseData = selectedCase ? cases.find(c => c.id === selectedCase) : null

  const handleExport = (format: 'pdf' | 'json') => {
    if (!caseData) return
    
    if (format === 'json') {
      const dataStr = JSON.stringify(caseData, null, 2)
      const blob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${caseData.id}-report.json`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  const handleCopyLink = () => {
    if (!caseData) return
    navigator.clipboard.writeText(`${window.location.origin}/reports?case=${caseData.id}`)
  }

  return (
    <Layout title="Reportes" subtitle="Genera y exporta reportes de investigacion">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Seleccionar Caso</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedCase || ''} onValueChange={setSelectedCase}>
                <SelectTrigger>
                  <SelectValue placeholder="Elige un caso..." />
                </SelectTrigger>
                <SelectContent>
                  {completedCases.map(c => (
                    <SelectItem key={c.id} value={c.id}>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs">{c.id.slice(0, 10)}...</span>
                        <span className="truncate">{c.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {selectedCase && caseData && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Tipo de Reporte</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    variant={reportType === 'complete' ? 'secondary' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => setReportType('complete')}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Reporte Completo
                  </Button>
                  <Button
                    variant={reportType === 'summary' ? 'secondary' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => setReportType('summary')}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    Resumen Ejecutivo
                  </Button>
                  <Button
                    variant={reportType === 'evidence' ? 'secondary' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => setReportType('evidence')}
                  >
                    <FileSearch className="w-4 h-4 mr-2" />
                    Por Evidencia
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Acciones</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button className="w-full" onClick={() => handleExport('pdf')}>
                    <Download className="w-4 h-4 mr-2" />
                    Descargar PDF
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => handleExport('json')}>
                    <Download className="w-4 h-4 mr-2" />
                    Exportar JSON
                  </Button>
                  <Button variant="outline" className="w-full" onClick={handleCopyLink}>
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar Enlace
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => window.print()}>
                    <Printer className="w-4 h-4 mr-2" />
                    Imprimir
                  </Button>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Report Preview */}
        <div className="lg:col-span-3">
          {caseData ? (
            <ReportPreview caseData={caseData} />
          ) : (
            <Card className="py-20">
              <CardContent className="text-center">
                <FileText className="w-16 h-16 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Selecciona un caso</h3>
                <p className="text-muted-foreground">
                  Elige un caso de la lista para generar su reporte
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  )
}
