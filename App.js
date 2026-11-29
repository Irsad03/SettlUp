/**
 * App.js
 * App-Shell von SettlUp (Change add-app-shell, Figma 02 und 06):
 * - vier Tabs Groups, Activity, All expenses, Profile in einer schwebenden Tab-Leiste
 * - im Tab Groups ein Stack: Gruppenliste → Gruppendetail (Tab-Leiste bleibt sichtbar)
 * - „Add expense“ als Modal über allem, ohne Tab-Leiste
 * add-expenses: Detail einer Ausgabe im Groups-Stack (Figma 07), Schritt 2 „Split it“
 * im Modal (Figma 16–18), danach „Split done!“ (Figma 19, add-unequal-splits),
 * gemeinsamer Zustand im ExpenseStoreProvider.
 * Navigation mit React Navigation wie in Folie 05 (Hands On Pt. 2).
 */
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import GroupListScreen from './screens/GroupListScreen';
import GroupDetailScreen from './screens/GroupDetailScreen';
import AddExpenseScreen from './screens/AddExpenseScreen';
import SplitExpenseScreen from './screens/SplitExpenseScreen';
import SplitDoneScreen from './screens/SplitDoneScreen';
import ExpenseDetailScreen from './screens/ExpenseDetailScreen';
import ActivityScreen from './screens/ActivityScreen';
import AllExpensesScreen from './screens/AllExpensesScreen';
import SettingsScreen from './screens/SettingsScreen';
import { colors } from './theme/colors';
import { typography } from './theme/typography';
import { tabBar } from './theme/layout';
import { ExpenseStoreProvider } from './store/ExpenseStore';

const RootStack = createNativeStackNavigator();
const GroupsStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const TAB_ICONS = {
  Groups: 'users',
  Activity: 'activity',
  AllExpenses: 'file-text',
  Profile: 'user',
};

function GroupsStackScreen() {
  return (
    <GroupsStack.Navigator screenOptions={{ headerShown: false }}>
      <GroupsStack.Screen name="GroupList" component={GroupListScreen} />
      <GroupsStack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <GroupsStack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} />
    </GroupsStack.Navigator>
  );
}

function MainTabs() {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="Groups"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: typography.tab,
        tabBarIcon: ({ color, size }) => (
          <Feather name={TAB_ICONS[route.name]} size={size} color={color} />
        ),
        tabBarStyle: [styles.tabBar, { bottom: Math.max(insets.bottom, 8) }],
        tabBarItemStyle: styles.tabItem,
      })}
    >
      <Tab.Screen name="Groups" component={GroupsStackScreen} />
      <Tab.Screen name="Activity" component={ActivityScreen} />
      <Tab.Screen
        name="AllExpenses"
        component={AllExpensesScreen}
        options={{ title: 'All expenses' }}
      />
      <Tab.Screen name="Profile" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ExpenseStoreProvider>
        <NavigationContainer>
          <RootStack.Navigator screenOptions={{ headerShown: false }}>
            <RootStack.Screen name="Main" component={MainTabs} />
            <RootStack.Screen
              name="AddExpense"
              component={AddExpenseScreen}
              options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
            />
            <RootStack.Screen
              name="SplitExpense"
              component={SplitExpenseScreen}
              options={{ presentation: 'fullScreenModal', animation: 'slide_from_right' }}
            />
            <RootStack.Screen
              name="SplitDone"
              component={SplitDoneScreen}
              options={{ presentation: 'fullScreenModal', animation: 'fade' }}
            />
          </RootStack.Navigator>
        </NavigationContainer>
      </ExpenseStoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: tabBar.margin,
    right: tabBar.margin,
    height: tabBar.height,
    paddingTop: 10,
    paddingBottom: 10,
    borderRadius: tabBar.radius,
    borderTopWidth: 0,
    backgroundColor: colors.card,
    elevation: 8,
    shadowColor: colors.text,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
  },
  tabItem: {
    paddingVertical: 2,
  },
});
