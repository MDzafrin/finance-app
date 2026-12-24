import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

const FinanceContext = createContext(null)

export function FinanceProvider({ children, session }) {
  const [accounts, setAccounts] = useState([])
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [projects, setProjects] = useState([])
  const [projectItems, setProjectItems] = useState([])
  const [fixedExpenses, setFixedExpenses] = useState([])
  const [monthlyIncomeRow, setMonthlyIncomeRow] = useState(null)
  const [debts, setDebts] = useState([])
  const [loading, setLoading] = useState(true)

  const userId = session?.user?.id

  const fetchAll = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const currentPeriod = new Date().toISOString().slice(0, 7)
    const [accRes, catRes, txRes, projRes, itemRes, fixedRes, incomeRes, debtRes] = await Promise.all([
      supabase.from('accounts').select('*').order('created_at'),
      supabase.from('categories').select('*').order('name'),
      supabase.from('transactions').select('*').order('date', { ascending: false }),
      supabase.from('projects').select('*').order('created_at'),
      supabase.from('project_items').select('*').order('created_at'),
      supabase.from('fixed_expenses').select('*').order('created_at'),
      supabase.from('monthly_income').select('*').eq('period', currentPeriod).maybeSingle(),
      supabase.from('debts').select('*').order('due_date', { ascending: true, nullsFirst: false }),
    ])
    if (accRes.data) setAccounts(accRes.data)
    if (catRes.data) setCategories(catRes.data)
    if (txRes.data) setTransactions(txRes.data)
    if (projRes.data) setProjects(projRes.data)
    if (itemRes.data) setProjectItems(itemRes.data)
    if (fixedRes.data) setFixedExpenses(fixedRes.data)
    setMonthlyIncomeRow(incomeRes.data || null)
    if (debtRes.data) setDebts(debtRes.data)
    setLoading(false)
  }, [userId])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  // Realtime: any change to transactions/accounts refreshes derived state automatically,
  // so balance, dashboard, and (later) project progress never need manual recompute.
  useEffect(() => {
    if (!userId) return
    const channel = supabase
      .channel('finance-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'accounts', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'categories', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'project_items' }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'fixed_expenses', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'monthly_income', filter: `user_id=eq.${userId}` }, fetchAll)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'debts', filter: `user_id=eq.${userId}` }, fetchAll)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [userId, fetchAll])

  // ---- Derived / computed values (single source of truth for the whole app) ----

  const accountBalances = useMemo(() => {
    const map = {}
    for (const acc of accounts) map[acc.id] = Number(acc.initial_balance) || 0
    for (const tx of transactions) {
      if (!(tx.account_id in map)) continue
      map[tx.account_id] += tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount)
    }
    return map
  }, [accounts, transactions])

  const totalBalance = useMemo(
    () => Object.values(accountBalances).reduce((a, b) => a + b, 0),
    [accountBalances]
  )

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const tx of transactions) {
      if (tx.type === 'income') income += Number(tx.amount)
      else expense += Number(tx.amount)
    }
    return { income, expense, net: income - expense }
  }, [transactions])

  const monthlyTotals = useMemo(() => {
    const map = {}
    for (const tx of transactions) {
      const key = tx.date?.slice(0, 7) // YYYY-MM
      if (!key) continue
      if (!map[key]) map[key] = { income: 0, expense: 0 }
      map[key][tx.type] += Number(tx.amount)
    }
    return map
  }, [transactions])

  const yearlyTotals = useMemo(() => {
    const map = {}
    for (const tx of transactions) {
      const key = tx.date?.slice(0, 4)
      if (!key) continue
      if (!map[key]) map[key] = { income: 0, expense: 0 }
      map[key][tx.type] += Number(tx.amount)
    }
    return map
  }, [transactions])

  // Cumulative balance series for charting, sorted chronologically
  const balanceSeries = useMemo(() => {
    const initial = accounts.reduce((a, acc) => a + (Number(acc.initial_balance) || 0), 0)
    const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date))
    let running = initial
    const series = []
    for (const tx of sorted) {
      running += tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount)
      series.push({ date: tx.date, balance: running })
    }
    return series
  }, [accounts, transactions])

  // Projects enriched with computed cost/progress — recalculates automatically
  // whenever items, their statuses, or the total savings balance change.
  const projectsWithProgress = useMemo(() => {
    return projects.map((proj) => {
      const items = projectItems.filter((it) => it.project_id === proj.id)
      const totalCost = items.reduce((a, it) => a + Number(it.estimated_price || 0), 0)
      const boughtCost = items
        .filter((it) => it.status === 'bought')
        .reduce((a, it) => a + Number(it.estimated_price || 0), 0)
      const remainingNeeded = Math.max(0, totalCost - boughtCost)
      const itemProgressPct = totalCost > 0 ? Math.min(100, (boughtCost / totalCost) * 100) : 0
      const fundingPct = totalCost > 0 ? Math.min(100, (totalBalance / totalCost) * 100) : 0
      const boughtCount = items.filter((it) => it.status === 'bought').length

      return {
        ...proj,
        items,
        totalCost,
        boughtCost,
        remainingNeeded,
        itemProgressPct,
        fundingPct,
        boughtCount,
        totalCount: items.length,
      }
    })
  }, [projects, projectItems, totalBalance])

  // ---- CRUD ----

  const addTransaction = async (payload) => {
    const { error } = await supabase.from('transactions').insert({ ...payload, user_id: userId })
    if (error) throw error
    await fetchAll()
  }

  const updateTransaction = async (id, payload) => {
    const { error } = await supabase.from('transactions').update(payload).eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const deleteTransaction = async (id) => {
    const { error } = await supabase.from('transactions').delete().eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const addAccount = async (payload) => {
    const { error } = await supabase.from('accounts').insert({ ...payload, user_id: userId })
    if (error) throw error
    await fetchAll()
  }

  const updateAccount = async (id, payload) => {
    const { error } = await supabase.from('accounts').update(payload).eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const deleteAccount = async (id) => {
    const { error } = await supabase.from('accounts').delete().eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const addCategory = async (payload) => {
    const { error } = await supabase.from('categories').insert({ ...payload, user_id: userId })
    if (error) throw error
    await fetchAll()
  }

  const addProject = async (payload) => {
    const { error } = await supabase.from('projects').insert({ ...payload, user_id: userId })
    if (error) throw error
    await fetchAll()
  }

  const updateProject = async (id, payload) => {
    const { error } = await supabase.from('projects').update(payload).eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const deleteProject = async (id) => {
    const { error } = await supabase.from('projects').delete().eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const addProjectItem = async (projectId, payload) => {
    const { error } = await supabase.from('project_items').insert({ ...payload, project_id: projectId })
    if (error) throw error
    await fetchAll()
  }

  const updateProjectItem = async (id, payload) => {
    const { error } = await supabase.from('project_items').update(payload).eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const deleteProjectItem = async (id) => {
    // If the item was bought, its linked transaction should go with it —
    // otherwise you'd be left with a phantom expense for a deleted item.
    const item = projectItems.find((it) => it.id === id)
    if (item?.transaction_id) {
      await supabase.from('transactions').delete().eq('id', item.transaction_id)
    }
    const { error } = await supabase.from('project_items').delete().eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  // Marks an item as bought AND records the matching expense transaction in one
  // atomic action, storing the transaction's id on the item so it can be
  // reversed cleanly later (see unbuyProjectItem).
  const buyProjectItem = async (item, accountId) => {
    const { data: tx, error: txError } = await supabase
      .from('transactions')
      .insert({
        user_id: userId,
        account_id: accountId,
        category_id: null,
        type: 'expense',
        amount: item.estimated_price,
        date: new Date().toISOString().slice(0, 10),
        note: `Pembelian project: ${item.name}`,
      })
      .select()
      .single()
    if (txError) throw txError

    const { error: itemError } = await supabase
      .from('project_items')
      .update({ status: 'bought', transaction_id: tx.id })
      .eq('id', item.id)
    if (itemError) throw itemError

    await fetchAll()
  }

  // Reverting a purchase: delete the linked transaction (so the balance is
  // restored automatically) and unmark the item, in one action.
  const unbuyProjectItem = async (itemId) => {
    const item = projectItems.find((it) => it.id === itemId)
    if (item?.transaction_id) {
      const { error: txError } = await supabase.from('transactions').delete().eq('id', item.transaction_id)
      if (txError) throw txError
    }
    const { error } = await supabase
      .from('project_items')
      .update({ status: 'not_bought', transaction_id: null })
      .eq('id', itemId)
    if (error) throw error
    await fetchAll()
  }

  // Bulk import from parsed Excel rows. Auto-creates any account/category
  // referenced by name that doesn't exist yet, then inserts all transactions
  // in one batch. Returns a summary for the confirmation UI.
  const importTransactionRows = async (rows) => {
    const accountNameToId = new Map(accounts.map((a) => [a.name.toLowerCase(), a.id]))
    const categoryKeyToId = new Map(categories.map((c) => [`${c.type}:${c.name.toLowerCase()}`, c.id]))

    const newAccountNames = new Set()
    const newCategoryKeys = new Map() // key -> {name, type}

    for (const r of rows) {
      if (!accountNameToId.has(r.account.toLowerCase())) newAccountNames.add(r.account)
      if (r.category) {
        const key = `${r.type}:${r.category.toLowerCase()}`
        if (!categoryKeyToId.has(key)) newCategoryKeys.set(key, { name: r.category, type: r.type })
      }
    }

    // Create missing accounts
    for (const name of newAccountNames) {
      const { data, error } = await supabase
        .from('accounts')
        .insert({ user_id: userId, name, type: 'bank', initial_balance: 0 })
        .select()
        .single()
      if (error) throw error
      accountNameToId.set(name.toLowerCase(), data.id)
    }

    // Create missing categories
    for (const [key, { name, type }] of newCategoryKeys) {
      const { data, error } = await supabase
        .from('categories')
        .insert({ user_id: userId, name, type })
        .select()
        .single()
      if (error) throw error
      categoryKeyToId.set(key, data.id)
    }

    // Insert transactions
    const payload = rows.map((r) => ({
      user_id: userId,
      account_id: accountNameToId.get(r.account.toLowerCase()),
      category_id: r.category ? categoryKeyToId.get(`${r.type}:${r.category.toLowerCase()}`) : null,
      type: r.type,
      amount: r.amount,
      date: r.date,
      note: r.note,
    }))

    const { error } = await supabase.from('transactions').insert(payload)
    if (error) throw error

    await fetchAll()

    return {
      inserted: payload.length,
      newAccounts: newAccountNames.size,
      newCategories: newCategoryKeys.size,
    }
  }

  // Corrects an account's balance to a target value by inserting a single
  // adjustment transaction for the difference — never touches initial_balance
  // or past transactions, so historical figures stay intact and the fix is
  // fully auditable in the Transactions list.
  const adjustAccountBalance = async (accountId, targetBalance) => {
    const current = accountBalances[accountId] || 0
    const delta = Number(targetBalance) - current
    if (Math.abs(delta) < 0.5) return { adjusted: false } // already correct (avoid a Rp0 entry)

    const { error } = await supabase.from('transactions').insert({
      user_id: userId,
      account_id: accountId,
      category_id: null,
      type: delta > 0 ? 'income' : 'expense',
      amount: Math.abs(delta),
      date: new Date().toISOString().slice(0, 10),
      note: 'Penyesuaian saldo manual',
    })
    if (error) throw error
    await fetchAll()
    return { adjusted: true, delta }
  }

  // Sends a compressed receipt photo to the scan-receipt Edge Function and
  // returns the AI's structured reading (merchant, date, items[], total).
  const scanReceipt = async (base64, mediaType) => {
    const { data, error } = await supabase.functions.invoke('scan-receipt', {
      body: { image: base64, mediaType },
    })
    if (error) throw error
    if (data?.error) throw new Error(data.error)
    return data
  }

  // Saves reviewed/edited receipt items as individual transactions, one per
  // item, auto-creating any category that doesn't exist yet (same pattern as
  // Excel import) so nothing needs to be set up beforehand.
  const saveReceiptItems = async (items, accountId, date, merchant) => {
    const categoryKeyToId = new Map(
      categories.filter((c) => c.type === 'expense').map((c) => [c.name.toLowerCase(), c.id])
    )

    const newCategories = new Map()
    for (const item of items) {
      const key = (item.category || 'Lainnya').toLowerCase()
      if (!categoryKeyToId.has(key)) newCategories.set(key, item.category || 'Lainnya')
    }
    for (const [key, name] of newCategories) {
      const { data, error } = await supabase
        .from('categories')
        .insert({ user_id: userId, name, type: 'expense' })
        .select()
        .single()
      if (error) throw error
      categoryKeyToId.set(key, data.id)
    }

    const payload = items.map((item) => ({
      user_id: userId,
      account_id: accountId,
      category_id: categoryKeyToId.get((item.category || 'Lainnya').toLowerCase()),
      type: 'expense',
      amount: Number(item.price),
      date,
      note: merchant ? `${item.name} — ${merchant}` : item.name,
    }))

    const { error } = await supabase.from('transactions').insert(payload)
    if (error) throw error
    await fetchAll()
    return { inserted: payload.length }
  }

  const addFixedExpense = async (payload) => {
    const { error } = await supabase.from('fixed_expenses').insert({ ...payload, user_id: userId })
    if (error) throw error
    await fetchAll()
  }

  const updateFixedExpense = async (id, payload) => {
    const { error } = await supabase.from('fixed_expenses').update(payload).eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const deleteFixedExpense = async (id) => {
    const item = fixedExpenses.find((f) => f.id === id)
    if (item?.last_transaction_id) {
      await supabase.from('transactions').delete().eq('id', item.last_transaction_id)
    }
    const { error } = await supabase.from('fixed_expenses').delete().eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  // Sets/updates this month's income target. One row per user per period —
  // upsert keeps it simple to call from the UI without checking existence first.
  const setMonthlyIncome = async (amount) => {
    const currentPeriod = new Date().toISOString().slice(0, 7)
    const { error } = await supabase
      .from('monthly_income')
      .upsert({ user_id: userId, period: currentPeriod, amount }, { onConflict: 'user_id,period' })
    if (error) throw error
    await fetchAll()
  }

  const addDebt = async (payload) => {
    const { error } = await supabase.from('debts').insert({ ...payload, user_id: userId })
    if (error) throw error
    await fetchAll()
  }

  const updateDebt = async (id, payload) => {
    const { error } = await supabase.from('debts').update(payload).eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  const deleteDebt = async (id) => {
    const { error } = await supabase.from('debts').delete().eq('id', id)
    if (error) throw error
    await fetchAll()
  }

  // Unpaid debts sorted by nearest deadline first; debts with no due date go
  // last, since there's nothing time-sensitive to warn about for those.
  const upcomingDebts = useMemo(() => {
    return debts
      .filter((d) => !d.is_paid)
      .sort((a, b) => {
        if (!a.due_date && !b.due_date) return 0
        if (!a.due_date) return 1
        if (!b.due_date) return -1
        return new Date(a.due_date) - new Date(b.due_date)
      })
  }, [debts])

  const totalUnpaidDebt = useMemo(
    () => debts.filter((d) => !d.is_paid).reduce((a, d) => a + Number(d.amount || 0), 0),
    [debts]
  )

  // Manually marks a fixed expense as paid this month by creating a linked
  // transaction, or reverses it by deleting that transaction — triggered only
  // by an explicit checkbox action, never automatically.
  const toggleFixedExpensePaid = async (item) => {
    const currentPeriod = new Date().toISOString().slice(0, 7)
    const alreadyPaid = item.last_paid_period === currentPeriod

    if (alreadyPaid) {
      if (item.last_transaction_id) {
        await supabase.from('transactions').delete().eq('id', item.last_transaction_id)
      }
      const { error } = await supabase
        .from('fixed_expenses')
        .update({ last_paid_period: null, last_transaction_id: null })
        .eq('id', item.id)
      if (error) throw error
    } else {
      if (!item.account_id) throw new Error('Item ini belum punya akun pembayaran. Edit dulu untuk menambahkannya.')
      const { data: tx, error: txError } = await supabase
        .from('transactions')
        .insert({
          user_id: userId,
          account_id: item.account_id,
          category_id: item.category_id,
          type: 'expense',
          amount: item.amount,
          date: new Date().toISOString().slice(0, 10),
          note: `Pengeluaran tetap: ${item.name}`,
        })
        .select()
        .single()
      if (txError) throw txError

      const { error } = await supabase
        .from('fixed_expenses')
        .update({ last_paid_period: currentPeriod, last_transaction_id: tx.id })
        .eq('id', item.id)
      if (error) throw error
    }
    await fetchAll()
  }

  const budgetSummary = useMemo(() => {
    const income = Number(monthlyIncomeRow?.amount) || 0
    const activeFixed = fixedExpenses.filter((f) => f.is_active !== false)
    const totalFixed = activeFixed.reduce((a, f) => a + Number(f.amount || 0), 0)
    const remaining = income - totalFixed
    const pctUsed = income > 0 ? Math.min(100, (totalFixed / income) * 100) : 0
    return { income, totalFixed, remaining, pctUsed }
  }, [monthlyIncomeRow, fixedExpenses])

  const value = {
    loading,
    accounts,
    categories,
    transactions,
    projects,
    projectItems,
    projectsWithProgress,
    fixedExpenses,
    monthlyIncomeRow,
    budgetSummary,
    debts,
    upcomingDebts,
    totalUnpaidDebt,
    accountBalances,
    totalBalance,
    totals,
    monthlyTotals,
    yearlyTotals,
    balanceSeries,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addAccount,
    updateAccount,
    deleteAccount,
    addCategory,
    addProject,
    updateProject,
    deleteProject,
    addProjectItem,
    updateProjectItem,
    deleteProjectItem,
    buyProjectItem,
    unbuyProjectItem,
    importTransactionRows,
    adjustAccountBalance,
    scanReceipt,
    saveReceiptItems,
    addFixedExpense,
    updateFixedExpense,
    deleteFixedExpense,
    toggleFixedExpensePaid,
    setMonthlyIncome,
    addDebt,
    updateDebt,
    deleteDebt,
    refresh: fetchAll,
  }

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance must be used within FinanceProvider')
  return ctx
}
