// Store: Gruppen, Personen, Ausgaben, Zahlungen (Context + useReducer)
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import * as groupService from '../services/groupService';
import * as expenseService from '../services/expenseService';
import * as settlementService from '../services/settlementService';
import * as receiptService from '../services/receiptService';
import { OWN_COLOR } from '../logic/memberColors';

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
        expenses: action.expenses?.[group.id] ?? [],
        settlements:
          action.settlements?.[group.id] ?? known[group.id]?.settlements ?? group.settlements ?? [],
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
    case 'addSettlement':
      return withGroups(state, (groups) =>
        updateGroup(groups, action.groupId, (group) => ({
          settlements: [...group.settlements, action.settlement],
        })),
      );
    case 'removeSettlement':
      return withGroups(state, (groups) =>
        updateGroup(groups, action.groupId, (group) => ({
          settlements: group.settlements.filter((s) => s.id !== action.settlementId),
        })),
      );
    default:
      return state;
  }
}

export function ExpenseStoreProvider({ children, currentUser }) {
  const [state, dispatch] = useReducer(expenseReducer, emptyState);

  const reloadGroups = useCallback(async () => {
    dispatch({ type: 'loading' });
    try {
      const { groups, people } = await groupService.fetchGroups(currentUser);
      const ids = groups.map((group) => group.id);
      const [expenses, settlements] = await Promise.all([
        expenseService.fetchExpenses(ids),
        settlementService.fetchSettlements(ids),
      ]);
      dispatch({ type: 'loaded', groups, people, expenses, settlements });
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
          people: { [currentUser.id]: { name: currentUser.name, color: OWN_COLOR } },
        });
        return group;
      },
      async addExpense(groupId, expense) {
        const created = await expenseService.saveExpense(groupId, expense);
        dispatch({ type: 'add', groupId, expense: created });
        return created;
      },
      async updateExpense(groupId, expense) {
        const saved = await expenseService.saveExpense(groupId, expense, expense.id);
        dispatch({ type: 'update', groupId, expense: saved });
        return saved;
      },
      // Ausgabe löschen, Foto mit
      async deleteExpense(groupId, expenseId, receiptPath = null) {
        await expenseService.deleteExpense(expenseId);
        dispatch({ type: 'delete', groupId, expenseId });
        await receiptService.removeReceiptFile(receiptPath);
      },
      // Foto hochladen (uri) oder entfernen (null)
      async setReceipt(groupId, expense, uri) {
        const { receiptPath: oldPath, ...rest } = expense;
        let updated = rest;
        if (uri) {
          // receiptVersion: neuer Link für ersetztes Foto
          updated = {
            ...rest,
            receiptPath: await receiptService.attachReceipt(groupId, expense.id, uri),
            receiptVersion: Date.now(),
          };
        } else if (oldPath) {
          await receiptService.detachReceipt(expense.id, oldPath);
        }
        dispatch({ type: 'update', groupId, expense: updated });
        return updated;
      },
      // Vorschlag als bezahlt eintragen
      async markAsPaid(groupId, payment) {
        const settlement = await settlementService.markAsPaid(groupId, payment);
        dispatch({ type: 'addSettlement', groupId, settlement });
        return settlement;
      },
      // Zahlung löschen
      async deleteSettlement(groupId, settlementId) {
        await settlementService.deleteSettlement(settlementId);
        dispatch({ type: 'removeSettlement', groupId, settlementId });
      },
      async undoSettlement(groupId, settlementId) {
        await settlementService.undoSettlement(settlementId);
        dispatch({ type: 'removeSettlement', groupId, settlementId });
      },
      // nach jeder Änderung Gruppen neu laden
      async updateGroup(groupId, form) {
        await groupService.updateGroup(groupId, form);
        await reloadGroups();
      },
      async removeMember(groupId, userId) {
        await groupService.removeMember(groupId, userId);
        await reloadGroups();
      },
      // letzte Person: die Datenbank löscht die Gruppe
      async leaveGroup(groupId, isLast = false) {
        if (isLast) await receiptService.removeGroupReceipts(groupId);
        await groupService.leaveGroup(groupId);
        await reloadGroups();
      },
      async deleteGroup(groupId) {
        await receiptService.removeGroupReceipts(groupId);
        await groupService.deleteGroup(groupId);
        await reloadGroups();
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

// Namen und Farben: people[userId]
export function usePeople() {
  return useStore().people;
}

// angemeldete Person
export function useCurrentUser() {
  return useStore().currentUser;
}

// Ladezustand der Gruppen
export function useGroupsStatus() {
  const { loading, error } = useStore();
  return { loading, error };
}

export function useExpenseActions() {
  return useStore().actions;
}
