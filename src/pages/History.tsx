import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useStore } from '@/store/useStore'
import { formatRelativeTime, cn } from '@/lib/utils'
import type { TimelineEvent } from '@/types'
import {
  Search,
  Calendar,
  FileSearch,
  Target,
  Brain,
  StickyNote,
  CheckCircle2,
  ChevronRight,
  Clock
} from 'lucide-react'

const eventIcons: Record<TimelineEvent['type'], React.ElementType> = {
  evidence_added: FileSearch,
  analysis_complete: CheckCircle2,
  match_found: Target,
  hypothesis_created: Brain,
  user_note: StickyNote
}

const eventLabels: Record<TimelineEvent['type'], string> = {
  evidence_added: 'Evidencia agregada',
  analysis_complete: 'Analisis completado',
  match_found: 'Coincidencia encontrada',
  hypothesis_created: 'Hipotesis creada',
  user_note: 'Nota agregada'
}

export function History() {
  const { cases } = useStore()
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<TimelineEvent['type'] | 'all'>('all')

  // Collect all timeline events from all cases
  const allEvents = cases
    .flatMap(c => c.timeline.map(event => ({
      ...event,
      caseName: c.name
    })))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const filteredEvents = allEvents.filter(event => {
    if (filterType !== 'all' && event.type !== filterType) return false
    if (search) {
      const searchLower = search.toLowerCase()
      return (
        event.title.toLowerCase().includes(searchLower) ||
        event.description.toLowerCase().includes(searchLower) ||
        event.caseName.toLowerCase().includes(searchLower)
      )
    }
    return true
  })

  // Group events by date
  const groupedEvents: Record<string, typeof filteredEvents> = {}
  filteredEvents.forEach(event => {
    const dateKey = new Date(event.date).toDateString()
    if (!groupedEvents[dateKey]) {
      groupedEvents[dateKey] = []
    }
    groupedEvents[dateKey].push(event)
  })

  return (
    <Layout title="Historial" subtitle="Actividad de todas las investigaciones">
      <div className="space-y-6">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar en historial..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant={filterType === 'all' ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setFilterType('all')}
            >
              Todos
            </Button>
            <Button
              variant={filterType === 'evidence_added' ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setFilterType('evidence_added')}
            >
              <FileSearch className="w-3 h-3 mr-1" />
              Evidencias
            </Button>
            <Button
              variant={filterType === 'analysis_complete' ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setFilterType('analysis_complete')}
            >
              <CheckCircle2 className="w-3 h-3 mr-1" />
              Analisis
            </Button>
            <Button
              variant={filterType === 'match_found' ? 'secondary' : 'outline'}
              size="sm"
              onClick={() => setFilterType('match_found')}
            >
              <Target className="w-3 h-3 mr-1" />
              Coincidencias
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Clock className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{allEvents.length}</p>
                  <p className="text-xs text-muted-foreground">Eventos totales</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/10">
                  <CheckCircle2 className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {allEvents.filter(e => e.type === 'analysis_complete').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Analisis completados</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-warning/10">
                  <Target className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {allEvents.filter(e => e.type === 'match_found').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Coincidencias</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-muted">
                  <FileSearch className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {allEvents.filter(e => e.type === 'evidence_added').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Evidencias</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Linea de Tiempo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {Object.keys(groupedEvents).length > 0 ? (
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-6">
                  {Object.entries(groupedEvents).map(([dateKey, events]) => (
                    <div key={dateKey}>
                      <div className="flex items-center gap-2 mb-3">
                        <div className="h-px flex-1 bg-border" />
                        <span className="text-xs font-medium text-muted-foreground px-2">
                          {new Date(dateKey).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long'
                          })}
                        </span>
                        <div className="h-px flex-1 bg-border" />
                      </div>

                      <div className="space-y-2">
                        {events.map((event) => {
                          const Icon = eventIcons[event.type]
                          
                          return (
                            <Link 
                              key={event.id} 
                              to={`/cases/${event.caseId}`}
                              className="block"
                            >
                              <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group">
                                <div className={cn(
                                  "p-2 rounded-lg",
                                  event.type === 'analysis_complete' && "bg-success/10",
                                  event.type === 'match_found' && "bg-warning/10",
                                  event.type === 'evidence_added' && "bg-primary/10",
                                  event.type === 'hypothesis_created' && "bg-primary/10",
                                  event.type === 'user_note' && "bg-muted"
                                )}>
                                  <Icon className={cn(
                                    "w-4 h-4",
                                    event.type === 'analysis_complete' && "text-success",
                                    event.type === 'match_found' && "text-warning",
                                    event.type === 'evidence_added' && "text-primary",
                                    event.type === 'hypothesis_created' && "text-primary",
                                    event.type === 'user_note' && "text-muted-foreground"
                                  )} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="font-medium text-sm">{event.title}</h4>
                                    <Badge variant="outline" className="text-[10px]">
                                      {eventLabels[event.type]}
                                    </Badge>
                                  </div>
                                  <p className="text-xs text-muted-foreground truncate">
                                    {event.description}
                                  </p>
                                  <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                    <span>{event.caseName}</span>
                                    <span>•</span>
                                    <span>{formatRelativeTime(event.date)}</span>
                                  </div>
                                </div>
                                <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </Link>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <div className="py-12 text-center">
                <Clock className="w-12 h-12 mx-auto text-muted-foreground/50 mb-4" />
                <h3 className="font-semibold mb-2">Sin actividad</h3>
                <p className="text-sm text-muted-foreground">
                  {search || filterType !== 'all' 
                    ? 'No se encontraron eventos con esos filtros'
                    : 'Comienza una investigacion para ver el historial'}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  )
}
