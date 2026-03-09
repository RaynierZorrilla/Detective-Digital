import { useState } from 'react'
import { Layout } from '@/components/layout/Layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useStore } from '@/store/useStore'
import {
  User,
  Shield,
  Bell,
  Database,
  Trash2,
  Download,
  Key,
  Globe,
  Moon,
  Sun,
  Monitor,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

export function Settings() {
  const { cases } = useStore()
  const [theme, setTheme] = useState<'dark' | 'light' | 'system'>('dark')

  const totalEvidence = cases.reduce((acc, c) => acc + c.evidenceCount, 0)
  const storageUsed = cases.reduce((acc, c) => 
    acc + c.evidences.reduce((eAcc, e) => eAcc + (e.size || 0), 0), 0
  )

  const formatStorage = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
  }

  return (
    <Layout title="Configuracion" subtitle="Ajustes de la aplicacion">
      <div className="max-w-4xl">
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general" className="gap-2">
              <User className="w-4 h-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2">
              <Shield className="w-4 h-4" />
              Seguridad
            </TabsTrigger>
            <TabsTrigger value="data" className="gap-2">
              <Database className="w-4 h-4" />
              Datos
            </TabsTrigger>
            <TabsTrigger value="notifications" className="gap-2">
              <Bell className="w-4 h-4" />
              Notificaciones
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6">
            {/* Profile */}
            <Card>
              <CardHeader>
                <CardTitle>Perfil</CardTitle>
                <CardDescription>Informacion basica de tu cuenta</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Investigador</h3>
                    <p className="text-sm text-muted-foreground">investigador@detective.digital</p>
                  </div>
                  <Badge variant="secondary" className="ml-auto">Pro</Badge>
                </div>
                <div className="grid gap-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Nombre</Label>
                    <Input id="name" defaultValue="Investigador" />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="email">Correo electronico</Label>
                    <Input id="email" type="email" defaultValue="investigador@detective.digital" />
                  </div>
                </div>
                <Button>Guardar Cambios</Button>
              </CardContent>
            </Card>

            {/* Appearance */}
            <Card>
              <CardHeader>
                <CardTitle>Apariencia</CardTitle>
                <CardDescription>Personaliza la interfaz</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2">
                  <Button
                    variant={theme === 'light' ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => setTheme('light')}
                    className="gap-2"
                  >
                    <Sun className="w-4 h-4" />
                    Claro
                  </Button>
                  <Button
                    variant={theme === 'dark' ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => setTheme('dark')}
                    className="gap-2"
                  >
                    <Moon className="w-4 h-4" />
                    Oscuro
                  </Button>
                  <Button
                    variant={theme === 'system' ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => setTheme('system')}
                    className="gap-2"
                  >
                    <Monitor className="w-4 h-4" />
                    Sistema
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Language */}
            <Card>
              <CardHeader>
                <CardTitle>Idioma y Region</CardTitle>
                <CardDescription>Configuracion regional</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Globe className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">Idioma</p>
                      <p className="text-sm text-muted-foreground">Espanol</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Cambiar</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            {/* Password */}
            <Card>
              <CardHeader>
                <CardTitle>Contrasena</CardTitle>
                <CardDescription>Actualiza tu contrasena de acceso</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="current">Contrasena actual</Label>
                  <Input id="current" type="password" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="new">Nueva contrasena</Label>
                  <Input id="new" type="password" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirm">Confirmar contrasena</Label>
                  <Input id="confirm" type="password" />
                </div>
                <Button>Actualizar Contrasena</Button>
              </CardContent>
            </Card>

            {/* Two Factor */}
            <Card>
              <CardHeader>
                <CardTitle>Autenticacion de Dos Factores</CardTitle>
                <CardDescription>Agrega una capa extra de seguridad</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Key className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">2FA</p>
                      <p className="text-sm text-muted-foreground">No configurado</p>
                    </div>
                  </div>
                  <Button variant="outline">Configurar</Button>
                </div>
              </CardContent>
            </Card>

            {/* Sessions */}
            <Card>
              <CardHeader>
                <CardTitle>Sesiones Activas</CardTitle>
                <CardDescription>Dispositivos con sesion iniciada</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div className="flex items-center gap-3">
                    <Monitor className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm">Este dispositivo</p>
                      <p className="text-xs text-muted-foreground">Activo ahora</p>
                    </div>
                  </div>
                  <Badge variant="success" className="text-xs">
                    <CheckCircle2 className="w-3 h-3 mr-1" />
                    Actual
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="data" className="space-y-6">
            {/* Storage */}
            <Card>
              <CardHeader>
                <CardTitle>Almacenamiento</CardTitle>
                <CardDescription>Uso de datos de la aplicacion</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <p className="text-2xl font-bold">{cases.length}</p>
                    <p className="text-xs text-muted-foreground">Casos</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <p className="text-2xl font-bold">{totalEvidence}</p>
                    <p className="text-xs text-muted-foreground">Evidencias</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <p className="text-2xl font-bold">{formatStorage(storageUsed)}</p>
                    <p className="text-xs text-muted-foreground">Almacenamiento</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export */}
            <Card>
              <CardHeader>
                <CardTitle>Exportar Datos</CardTitle>
                <CardDescription>Descarga una copia de todos tus datos</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Descarga una copia completa de todos tus casos, evidencias, hallazgos y configuraciones.
                </p>
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Exportar Todo
                </Button>
              </CardContent>
            </Card>

            {/* Delete */}
            <Card className="border-destructive/50">
              <CardHeader>
                <CardTitle className="text-destructive">Zona de Peligro</CardTitle>
                <CardDescription>Acciones irreversibles</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-destructive mt-0.5" />
                    <div>
                      <p className="font-medium text-sm">Eliminar todos los datos</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Esta accion eliminara permanentemente todos tus casos, evidencias y configuraciones. 
                        Esta accion no se puede deshacer.
                      </p>
                    </div>
                  </div>
                </div>
                <Button variant="destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Eliminar Todo
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Preferencias de Notificacion</CardTitle>
                <CardDescription>Configura cuando recibir alertas</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { title: 'Analisis completado', desc: 'Cuando un analisis termina', enabled: true },
                  { title: 'Coincidencia encontrada', desc: 'Cuando se detecta una coincidencia', enabled: true },
                  { title: 'Dato sensible detectado', desc: 'Alertas de contenido sensible', enabled: true },
                  { title: 'Reporte listo', desc: 'Cuando un reporte esta disponible', enabled: false },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b last:border-0">
                    <div>
                      <p className="font-medium text-sm">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </div>
                    <Button variant={item.enabled ? 'secondary' : 'outline'} size="sm">
                      {item.enabled ? 'Activo' : 'Inactivo'}
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  )
}
