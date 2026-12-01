'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import './Sidebar.css'

const MENU_ITEMS = [
  { to: '/', label: 'Painel financeiro', end: true },
  { to: '/planejamento-salario', label: 'Planejamento de salário' },
  { to: '/contas-fixas', label: 'Contas fixas' },
  { to: '/planejamento-semanal', label: 'Planejamento semanal' },
]

function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">Finanças</div>
      <nav className="sidebar__nav">
        {MENU_ITEMS.map((item) => {
          const isActive = item.end
            ? pathname === item.to
            : pathname.startsWith(item.to)

          return (
            <Link
              key={item.to}
              href={item.to}
              className={`sidebar__item ${isActive ? 'sidebar__item--active' : ''}`}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
      <form action="/auth/signout" method="post" className="sidebar__signout">
        <button type="submit" className="sidebar__signout-button">
          Sair
        </button>
      </form>
    </aside>
  )
}

export default Sidebar
