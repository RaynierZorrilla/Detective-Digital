import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useStore } from '@/store/useStore'
import { formatRelativeTime, cn } from '@/lib/utils'
import type { Case, CaseStatus } from '@/types'
import {
  Search,
  FolderPlus,
  FileSearch,
  Target,
  Clock,
  ArrowRight,
  LayoutGrid,
  List,
  MoreVertical
} from 'lucide-react'

const statusConfig: Record<CaseStatus, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' }> = {
  draft: { label: 'Borrador', variant: 'secondary' },
  in_progress: { label: 'En Progreso', variant: 'warning' },
  analyzing: { label: 'Analizando', variant: 'default' },
  completed: { label: 'Completado', variant: 'success' },
  archived: { label: 'Archivado', variant: 'outline' }
}

function CaseCard({ caseData, view }: { caseData: Case; view: 'grid' | 'list' }) {
  const status = statusConfig[caseData.status]

  if (view === 'list') {
    return (
      <Link to={`/cases/${caseData.id}`}>
        <Card className="hover:border-primary/50 transition-colors">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs text-muted-foreground">{caseData.id}</span>
                  <Badge variant={status.variant} className="text-[10px]">{status.label}</Badge>
                </div>
                <h3 className="font-semibold truncate">{caseData.name}</h3>
              </div>
              
              <div className="flex items-center gap-6 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <FileSearch className="w-4 h-4" />
                  {caseData.evidenceCount}
                </span>
                <span className="flex items-center gap-1">
                  <Target className="w-4 h-4" />
                  {caseData.matchesFound}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {formatRelativeTime(caseData.dateUpdated)}
                </span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    )
  }

  return (
    <Link to={`/cases/${caseData.id}`}>
      <Card className="hover:border-primary/50 transition-colors cursor-pointer group h-full">
        <CardContent className="p-4 flex flex-col h-full">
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
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-8 w-8 opacity-0 group-hover:opacity-100"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
              }}
            >
              <MoreVertical className="w-4 h-4" />
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground line-clamp-2 mb-3 flex-1">
            {caseData.description || 'Sin descripcion'}
          </p>
          
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t border-border">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <FileSearch className="w-3 h-3" />
                {caseData.evidenceCount} evidencias
              </span>
              <span className="flex items-center gap-1">
                <Target className="w-3 h-3" />
                {caseData.matchesFound} coincidencias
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

export function CaseList() {
  const { cases } = useStore()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'all'>('all')
  const [view, setView] = useState<'grid' | 'list'>('grid')

  const filteredCases = cases
    .filter(c => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false
      if (search) {
        const searchLower = search.toLowerCase()
        return (
          c.name.toLowerCase().includes(searchLower) ||
          c.id.toLowerCase().includes(searchLower) ||
          c.description?.toLowerCase().includes(searchLower)
        )
      }
      return true
    })
    .sort((a, b) => new Date(b.dateUpdated).getTime() - new Date(a.dateUpdated).getTime())

  return (
    <Layout title="Investigaciones" subtitle={`${cases.length} casos en total`}>
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar casos..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as CaseStatus | 'all')}>
              <TabsList>
                <TabsTrigger value="all">Todos</TabsTrigger>
                <TabsTrigger value="in_progress">Activos</TabsTrigger>
                <TabsTrigger value="completed">Completados</TabsTrigger>
                <TabsTrigger value="archived">Archivados</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center border rounded-lg">
              <Button
                variant={view === 'grid' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-9 w-9 rounded-r-none"
                onClick={() => setView('grid')}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant={view === 'list' ? 'secondary' : 'ghost'}
                size="icon"
                className="h-9 w-9 rounded-l-none"
                onClick={() => setView('list')}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
            <Link to="/cases/new">
              <Button>
                <FolderPlus className="w-4 h-4 mr-2" />
                Nuevo Caso
              </Button>
            </Link>
          </div>
        </div>

        {/* Cases Grid/List */}
        {filteredCases.length > 0 ? (
          <div className={cn(
            view === 'grid'
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              : "space-y-3"
          )}>
            {filteredCases.map(c => (
              <CaseCard key={c.id} caseData={c} view={view} />
            ))}
          </div>
        ) : (
          <Card className="py-12">
            <CardContent className="text-center">
              <FileSearch className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
              {search || statusFilter !== 'all' ? (
                <>
                  <h3 className="font-semibold mb-2">No se encontraron casos</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Intenta con otros filtros de busqueda
                  </p>
                  <Button variant="outline" onClick={() => { setSearch(''); setStatusFilter('all') }}>
                    Limpiar filtros
                  </Button>
                </>
              ) : (
                <>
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
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  )
}
