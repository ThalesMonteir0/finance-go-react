import '@/src/index.css'

export const metadata = {
  title: 'Finanças',
  description: 'Painel financeiro pessoal',
  icons: { icon: '/favicon.svg' },
}

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}
