import { Link } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useStore } from '@/store/useStore'
import { formatRelativeTime } from '@/lib/utils'
import {
  FolderPlus,
  FileSearch,
  Target,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ArrowRight,
  Zap,
  Activity,
  Eye
} from 'lucide-react'
import type { Case, CaseStatus } from '@/types'

const statusConfig: Record<CaseStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  draft: { label: 'Borrador', variant: 'secondary' },
  in_progress: { label: 'En Progreso', variant: 'warning' },
  analyzing: { label: 'Analizando', variant: 'default' },
  completed: { label: 'Completado', variant: 'success' },
  archived: { label: 'Archivado', variant: 'outline' }
}

function StatCard({ 
  title, 
  value, 
  description, 
  icon: Icon,
  trend 
}: { 
  title: string
  value: string | number
  description: string
  icon: React.ElementType
  trend?: { value: number; positive: boolean }
}) {
  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardDescription className="text-xs uppercase tracking-wider">{title}</CardDescription>
          <div className="p-2 rounded-lg bg-primary/10">
            <Icon className="w-4 h-4 text-primary" />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-bold">{value}</span>
          {trend && (
            <span className={`text-xs font-medium ${trend.positive ? 'text-success' : 'text-destructive'}`}>
              {trend.positive ? '+' : ''}{trend.value}%
            </span>
          )}
        </div>
        <p className="text-xs text-muted-foreground mt-1">{description}</p>
      </CardContent>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 to-primary/0" />
    </Card>
  )
}

function CaseCard({ caseData }: { caseData: Case }) {
  const status = statusConfig[caseData.status]
  
  return (
    <Link to={`/cases/${caseData.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer group">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs text-muted-foreground">{caseData.id}</span>
                <Badge variant={status.variant} className="text-[10px]">{status.label}</Badge>
              </div>
              <h3 className="font-semibold text-sm line-clamp-1 group-hover:text-primary transition-colors">
                {caseData.name}
              </h3>
            </div>
            <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
            {caseData.description || 'Sin descripcion'}
          </p>
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <FileSearch className="w-3 h-3" />
                {caseData.evidenceCount}
              </span>
              <span className="flex items-center gap-1">
                <Target className="w-3 h-3" />
                {caseData.matchesFound}
              </span>
            </div>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatRelativeTime(caseData.dateUpdated)}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

function AnalysisProgressCard() {
  const { analysisProgress, getCaseById } = useStore()
  
  if (!analysisProgress) return null
  
  const caseData = getCaseById(analysisProgress.caseId)
  if (!caseData) return null

  const steps = [
    { key: 'extracting_metadata', label: 'Extrayendo metadatos' },
    { key: 'detecting_objects', label: 'Detectando objetos' },
    { key: 'analyzing_text', label: 'Analizando texto' },
    { key: 'searching_matches', label: 'Buscando coincidencias' },
    { key: 'comparing_patterns', label: 'Comparando patrones' },
    { key: 'building_hypothesis', label: 'Construyendo hipotesis' },
  ]

  const currentIndex = steps.findIndex(s => s.key === analysisProgress.currentStep)

  return (
    <Card className="border-primary/50 glow-primary">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Activity className="w-5 h-5 text-primary" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-ping" />
          </div>
          <div>
            <CardTitle className="text-sm">Analisis en Curso</CardTitle>
            <CardDescription className="text-xs">{caseData.name}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Progress value={analysisProgress.progress} className="h-2" />
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {steps[currentIndex]?.label || 'Procesando...'}
            </span>
            <span className="font-mono text-primary">{analysisProgress.progress}%</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function QuickActions() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          Acciones Rapidas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Link to="/cases/new">
          <Button variant="outline" className="w-full justify-start gap-2">
            <FolderPlus className="w-4 h-4" />
            Nueva Investigacion
          </Button>
        </Link>
        <Button variant="outline" className="w-full justify-start gap-2" disabled>
          <Eye className="w-4 h-4" />
          Verificacion Rapida
        </Button>
      </CardContent>
    </Card>
  )
}

function AlertsPanel() {
  const { cases } = useStore()
  
  const alerts = cases
    .filter(c => c.status === 'completed' && c.matchesFound > 0)
    .slice(0, 3)
    .map(c => ({
      id: c.id,
      title: `${c.matchesFound} coincidencias en "${c.name}"`,
      type: c.matchesFound > 5 ? 'warning' : 'info'
    }))

  if (alerts.length === 0) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-warning" />
          Alertas Recientes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {alerts.map(alert => (
            <div 
              key={alert.id}
              className="flex items-start gap-2 p-2 rounded-lg bg-warning/10 text-xs"
            >
              <CheckCircle2 className="w-3 h-3 mt-0.5 text-warning" />
              <span>{alert.title}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export function Dashboard() {
  const { cases, getDashboardStats } = useStore()
  const stats = getDashboardStats()
  
  const recentCases = [...cases]
    .sort((a, b) => new Date(b.dateUpdated).getTime() - new Date(a.dateUpdated).getTime())
    .slice(0, 6)

  return (
    <Layout title="Dashboard" subtitle="Centro de control de investigaciones">
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Casos"
            value={stats.totalCases}
            description="Investigaciones creadas"
            icon={FileSearch}
          />
          <StatCard
            title="Casos Activos"
            value={stats.activeCases}
            description="En progreso o analizando"
            icon={Activity}
            trend={stats.activeCases > 0 ? { value: 12, positive: true } : undefined}
          />
          <StatCard
            title="Evidencias"
            value={stats.totalEvidence}
            description="Archivos procesados"
            icon={Target}
          />
          <StatCard
            title="Coincidencias"
            value={stats.totalMatches}
            description="Hallazgos encontrados"
            icon={TrendingUp}
            trend={stats.totalMatches > 0 ? { value: 8, positive: true } : undefined}
          />
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Cases */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Investigaciones Recientes</h2>
              <Link to="/cases">
                <Button variant="ghost" size="sm">
                  Ver todas
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
            
            {recentCases.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {recentCases.map(c => (
                  <CaseCard key={c.id} caseData={c} />
                ))}
              </div>
            ) : (
              <Card className="py-12">
                <CardContent className="text-center">
                  <FileSearch className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                  <h3 className="font-semibold mb-2">Sin investigaciones</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Comienza creando tu primera investigacion
                  </p>
                  <Link to="/cases/new">
                    <Button>
                      <FolderPlus className="w-4 h-4 mr-2" />
                      Nueva Investigacion
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <AnalysisProgressCard />
            <QuickActions />
            <AlertsPanel />
          </div>
        </div>
      </div>
    </Layout>
  )
}
