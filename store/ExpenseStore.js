/**
 * ExpenseStore.js
 * Gemeinsamer Zustand aller Gruppen und Ausgaben (Change add-expenses).
 * React Context + useReducer; Startwerte aus mockData.js. Später ersetzt ein Supabase-Service
 * die Aktionen, die Screens bleiben gleich.
 * Spec: openspec/changes/add-expenses/specs/expenses/spec.md
 */
import { createContext, useContext, useMemo, useReducer } from 'react';
import { groups as initialGroups } from './mockData';

const StoreContext = createContext(null);

function updateGroup(state, groupId, change) {
  return state.map((group) => (group.id === groupId ? { ...group, ...change(group) } : group));
}

export function expenseReducer(state, action) {
  switch (action.type) {
    case 'add':
      return updateGroup(state, action.groupId, (group) => ({
        expenses: [...group.expenses, action.expense],
      }));
    case 'update':
      return updateGroup(state, action.groupId, (group) => ({
        expenses: group.expenses.map((e) => (e.id === action.expense.id ? action.expense : e)),
      }));
    case 'delete':
      return updateGroup(state, action.groupId, (group) => ({
        expenses: group.expenses.filter((e) => e.id !== action.expenseId),
      }));
    default:
      return state;
  }
}

let nextId = 1;
function newId() {
  nextId += 1;
  return `exp-${Date.now().toString(36)}-${nextId}`;
}

export function ExpenseStoreProvider({ children, groups = initialGroups }) {
  const [state, dispatch] = useReducer(expenseReducer, groups);

  const actions = useMemo(
    () => ({
      addExpense(groupId, expense) {
        const created = { ...expense, id: newId(), createdAt: Date.now() };
        dispatch({ type: 'add', groupId, expense: created });
        return created;
      },
      updateExpense(groupId, expense) {
        dispatch({ type: 'update', groupId, expense });
      },
      deleteExpense(groupId, expenseId) {
        dispatch({ type: 'delete', groupId, expenseId });
      },
    }),
    [],
  );

  const value = useMemo(() => ({ groups: state, actions }), [state, actions]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error('ExpenseStoreProvider is missing');
  return store;
}

export function useGroups() {
  return useStore().groups;
}

export function useGroup(groupId) {
  return useStore().groups.find((group) => group.id === groupId);
}

export function useExpenseActions() {
  return useStore().actions;
}
