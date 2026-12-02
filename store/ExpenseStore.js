/**
 * ExpenseStore.js
 * Gemeinsamer Zustand aller Gruppen, Personen und Ausgaben.
 * add-expenses: React Context + useReducer für Ausgaben (noch im Speicher).
 * add-groups: Gruppen und Personen kommen aus Supabase (services/groupService.js) für die
 * angemeldete Person; Neuladen behält die Ausgaben, die schon im Speicher sind.
 * Specs: openspec/specs/expenses, openspec/changes/add-groups/specs/groups/spec.md
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import * as groupService from '../services/groupService';
import { computeBalances } from '../logic/computeBalances';

const StoreContext = createContext(null);

const emptyState = { groups: [], people: {}, loading: true, error: null };

function updateGroup(groups, groupId, change) {
  return groups.map((group) => (group.id === groupId ? { ...group, ...change(group) } : group));
}

function withGroups(state, change) {
  return { ...state, groups: change(state.groups) };
}

export function expenseReducer(state, action) {
  switch (action.type) {
    case 'loading':
      return { ...state, loading: true, error: null };
    case 'loaded': {
      const known = Object.fromEntries(state.groups.map((g) => [g.id, g]));
      const groups = action.groups.map((group) => ({
        ...group,
        expenses: known[group.id]?.expenses ?? group.expenses ?? [],
        settlements: known[group.id]?.settlements ?? group.settlements ?? [],
      }));
      return { groups, people: action.people, loading: false, error: null };
    }
    case 'failed':
      return { ...state, loading: false, error: action.error };
    case 'addGroup':
      return {
        ...state,
        groups: [...state.groups, action.group],
        people: { ...action.people, ...state.people },
      };
    case 'add':
      return withGroups(state, (groups) =>
        updateGroup(groups, action.groupId, (group) => ({
          expenses: [...group.expenses, action.expense],
        })),
      );
    case 'update':
      return withGroups(state, (groups) =>
        updateGroup(groups, action.groupId, (group) => ({
          expenses: group.expenses.map((e) => (e.id === action.expense.id ? action.expense : e)),
        })),
      );
    case 'delete':
      return withGroups(state, (groups) =>
        updateGroup(groups, action.groupId, (group) => ({
          expenses: group.expenses.filter((e) => e.id !== action.expenseId),
        })),
      );
    default:
      return state;
  }
}

let nextId = 1;
function newId() {
  nextId += 1;
  return `exp-${Date.now().toString(36)}-${nextId}`;
}

/** Saldo einer Person in einer Gruppe, in Cent. */
export function myBalance(group, userId) {
  return computeBalances(group.expenses, group.settlements, group.members)[userId] ?? 0;
}

/**
 * @param {{ currentUser: { id: string, name: string } }} props angemeldete Person aus dem AuthStore
 */
export function ExpenseStoreProvider({ children, currentUser }) {
  const [state, dispatch] = useReducer(expenseReducer, emptyState);

  const reloadGroups = useCallback(async () => {
    dispatch({ type: 'loading' });
    try {
      const { groups, people } = await groupService.fetchGroups(currentUser);
      dispatch({ type: 'loaded', groups, people });
    } catch (error) {
      dispatch({ type: 'failed', error: error.message });
    }
  }, [currentUser]);

  useEffect(() => {
    reloadGroups();
  }, [reloadGroups]);

  const actions = useMemo(
    () => ({
      reloadGroups,
      async createGroup(form) {
        const group = await groupService.createGroup(form, currentUser);
        dispatch({
          type: 'addGroup',
          group,
          people: { [currentUser.id]: { name: currentUser.name, color: '#4F46E5' } },
        });
        return group;
      },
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
    [reloadGroups, currentUser],
  );

  const value = useMemo(
    () => ({ ...state, currentUser, actions }),
    [state, currentUser, actions],
  );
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

/** Namen und Avatar-Farben aller Personen: people[userId] = { name, color }. */
export function usePeople() {
  return useStore().people;
}

/** Angemeldete Person `{ id, name, email }`. */
export function useCurrentUser() {
  return useStore().currentUser;
}

/** `{ loading, error }` beim Laden der Gruppen. */
export function useGroupsStatus() {
  const { loading, error } = useStore();
  return { loading, error };
}

export function useExpenseActions() {
  return useStore().actions;
}
