import Sidebar from '../components/Sidebar'
import './AppLayout.css'

function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-layout__content">{children}</main>
    </div>
  )
}

export default AppLayout
