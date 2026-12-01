// Port de repository/user + usecase/{get_user,get_salary_distribution,
// update_user_salary}.go (finance-go). O "usuarios" aqui é o perfil do
// usuário autenticado (id = auth.uid()); enquanto ele nunca salvou um
// salário não existe linha na tabela, e GET.../salary devolve 404 — igual ao
// comportamento original (o front já trata esse 404 como "ainda não
// configurado", ver src/pages/FixedAccounts.jsx e SalaryPlanner.jsx).
import { getSupabaseAdmin } from '../lib/supabase/admin'
import { DEFAULT_METHOD, distribute, isValidMethod } from './budget'

export class NotFoundError extends Error {}
export class InvalidBudgetMethodError extends Error {}

const SELECT_COLUMNS = 'id, nome, email, salario, metodo_divisao'

function mapUser(row) {
  return {
    id: row.id,
    nome: row.nome,
    email: row.email,
    salario: Number(row.salario),
    metodo_divisao: row.metodo_divisao,
  }
}

export async function getProfile(userId) {
  const admin = getSupabaseAdmin()
  const { data, error } = await admin
    .from('usuarios')
    .select(SELECT_COLUMNS)
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error
  if (!data) throw new NotFoundError('user not found')
  return mapUser(data)
}

export async function getSalaryDistribution(userId) {
  const profile = await getProfile(userId)
  return distribute(profile.salario, profile.metodo_divisao)
}

// Atualiza o salário e, se informado, o método de divisão (um método vazio
// mantém o valor já salvo). Cria o perfil na primeira vez que o usuário
// salva um salário.
export async function updateSalary(userId, email, salary, budgetMethod) {
  if (budgetMethod && !isValidMethod(budgetMethod)) {
    throw new InvalidBudgetMethodError('invalid budget method')
  }

  const admin = getSupabaseAdmin()

  const { data: existing, error: existingError } = await admin
    .from('usuarios')
    .select('metodo_divisao')
    .eq('id', userId)
    .maybeSingle()
  if (existingError) throw existingError

  const metodoDivisao = budgetMethod || existing?.metodo_divisao || DEFAULT_METHOD

  const { data, error } = await admin
    .from('usuarios')
    .upsert({ id: userId, email, salario: salary, metodo_divisao: metodoDivisao })
    .select('salario, metodo_divisao')
    .single()

  if (error) throw error
  return distribute(Number(data.salario), data.metodo_divisao)
}
