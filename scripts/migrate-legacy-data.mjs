#!/usr/bin/env node
// Migração única dos dados do Postgres local do backend Go (finance-go) para
// o Supabase. Rode DEPOIS de fazer o primeiro login (magic link) com o
// mesmo e-mail que está cadastrado em "usuarios" no banco antigo — o script
// localiza o usuário já criado no Supabase Auth por e-mail e associa os
// dados a ele. Idempotente: pode rodar de novo sem duplicar.
//
// Uso: node scripts/migrate-legacy-data.mjs
// Variáveis de ambiente necessárias: NEXT_PUBLIC_SUPABASE_URL,
// SUPABASE_SERVICE_ROLE_KEY (do .env.local) e, opcionalmente,
// LEGACY_DATABASE_URL (padrão: o Postgres do docker-compose do finance-go).

import { createClient } from '@supabase/supabase-js'
import pg from 'pg'

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const LEGACY_DATABASE_URL =
  process.env.LEGACY_DATABASE_URL ||
  'postgres://admin:admin123@localhost:5434/go_finance?sslmode=disable'

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    'Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no ambiente (ex: carregando o .env.local) antes de rodar este script.',
  )
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

async function findAuthUserByEmail(email) {
  const perPage = 200
  let page = 1

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage })
    if (error) throw error

    const found = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())
    if (found) return found

    if (data.users.length < perPage) return null
    page += 1
  }
}

async function main() {
  const client = new pg.Client({ connectionString: LEGACY_DATABASE_URL })
  await client.connect()

  const { rows: legacyUsers } = await client.query(
    'select id, nome, email, salario, metodo_divisao from usuarios',
  )

  for (const legacyUser of legacyUsers) {
    const authUser = await findAuthUserByEmail(legacyUser.email)
    if (!authUser) {
      console.warn(
        `Pulando ${legacyUser.email}: ainda não fez o primeiro login mágico. Faça login no app com esse e-mail e rode o script de novo.`,
      )
      continue
    }

    const { error: upsertUserError } = await supabase.from('usuarios').upsert({
      id: authUser.id,
      nome: legacyUser.nome,
      email: legacyUser.email,
      salario: legacyUser.salario,
      metodo_divisao: legacyUser.metodo_divisao,
    })
    if (upsertUserError) throw upsertUserError

    const { rows: accounts } = await client.query(
      'select conta, valor, tipo, pago from contas_fixas where usuario_id = $1 order by id',
      [legacyUser.id],
    )

    // Sem um id estável para comparar (o Supabase gera outro serial), limpa
    // e reinsere as contas fixas desse usuário a cada rodada.
    const { error: deleteError } = await supabase
      .from('contas_fixas')
      .delete()
      .eq('usuario_id', authUser.id)
    if (deleteError) throw deleteError

    if (accounts.length > 0) {
      const { error: insertError } = await supabase.from('contas_fixas').insert(
        accounts.map((account) => ({
          conta: account.conta,
          valor: account.valor,
          tipo: account.tipo,
          pago: account.pago,
          usuario_id: authUser.id,
        })),
      )
      if (insertError) throw insertError
    }

    console.log(
      `Migrado: ${legacyUser.email} -> ${authUser.id} (${accounts.length} contas fixas).`,
    )
  }

  await client.end()
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
