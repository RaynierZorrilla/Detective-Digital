import { Routes, Route } from 'react-router-dom'
import { Dashboard } from '@/pages/Dashboard'
import { NewCase } from '@/pages/NewCase'
import { CaseList } from '@/pages/CaseList'
import { CaseDetail } from '@/pages/CaseDetail'
import { History } from '@/pages/History'
import { Reports } from '@/pages/Reports'
import { Settings } from '@/pages/Settings'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/cases" element={<CaseList />} />
      <Route path="/cases/new" element={<NewCase />} />
      <Route path="/cases/:caseId" element={<CaseDetail />} />
      <Route path="/history" element={<History />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  )
}

export default App
