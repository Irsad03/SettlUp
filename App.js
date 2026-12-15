/**
 * App.js
 * App-Shell von SettlUp (Change add-app-shell, Figma 02 und 06):
 * - vier Tabs Groups, Activity, All expenses, Profile in einer schwebenden Tab-Leiste
 * - im Tab Groups ein Stack: Gruppenliste → Gruppendetail (Tab-Leiste bleibt sichtbar)
 * - „Add expense“ als Modal über allem, ohne Tab-Leiste
 * add-expenses: Detail einer Ausgabe im Groups-Stack (Figma 07), Schritt 2 „Split it“
 * im Modal (Figma 16–18), danach „Split done!“ (Figma 19, add-unequal-splits),
 * gemeinsamer Zustand im ExpenseStoreProvider.
 * add-auth: ohne Anmeldung Welcome → Sign up / Sign in (Figma 01), mit Anmeldung die Tabs.
 * Umschalten über den Zustand im AuthStore (Muster „Authentication flows“ von React Navigation).
 * add-groups: „New group“ als Modal (Figma 03).
 * add-group-invites: „Invite people“ (Figma 04) und „Join group“ (Figma 05) als Modals.
 * add-balances-screen: „All square!“ (Figma 09) als Modal nach der letzten Zahlung.
 * add-all-expenses: eigener Stack im Tab All expenses (Liste → Detail einer Ausgabe, Figma 21/07).
 * add-activity: ebenso ein Stack im Tab Activity (Verlauf → Detail einer Ausgabe, Figma 20/07).
 * add-group-management: „Group settings“ im Groups-Stack (Zahnrad in der Gruppe).
 * Navigation mit React Navigation wie in Folie 05 (Hands On Pt. 2).
 * fix-review-findings: Eine Error Boundary um die App zeigt bei Render-Fehlern
 * „Something went wrong“ mit „Try again“ statt die App zu schließen.
 */
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

import GroupListScreen from './screens/GroupListScreen';
import GroupDetailScreen from './screens/GroupDetailScreen';
import GroupSettingsScreen from './screens/GroupSettingsScreen';
import AddExpenseScreen from './screens/AddExpenseScreen';
import SplitExpenseScreen from './screens/SplitExpenseScreen';
import SplitDoneScreen from './screens/SplitDoneScreen';
import ExpenseDetailScreen from './screens/ExpenseDetailScreen';
import ActivityScreen from './screens/ActivityScreen';
import AllExpensesScreen from './screens/AllExpensesScreen';
import ProfileScreen from './screens/ProfileScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import SignUpScreen from './screens/SignUpScreen';
import SignInScreen from './screens/SignInScreen';
import NewGroupScreen from './screens/NewGroupScreen';
import InvitePeopleScreen from './screens/InvitePeopleScreen';
import JoinGroupScreen from './screens/JoinGroupScreen';
import AllSquareScreen from './screens/AllSquareScreen';
import { colors } from './theme/colors';
import { typography } from './theme/typography';
import { tabBar } from './theme/layout';
import { spacing } from './theme/typography';
import { ExpenseStoreProvider } from './store/ExpenseStore';
import ErrorBoundary from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './store/AuthStore';

const RootStack = createNativeStackNavigator();
const GroupsStack = createNativeStackNavigator();
const AllExpensesStack = createNativeStackNavigator();
const ActivityStack = createNativeStackNavigator();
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
      <GroupsStack.Screen name="GroupSettings" component={GroupSettingsScreen} />
    </GroupsStack.Navigator>
  );
}

function AllExpensesStackScreen() {
  return (
    <AllExpensesStack.Navigator screenOptions={{ headerShown: false }}>
      <AllExpensesStack.Screen name="AllExpensesList" component={AllExpensesScreen} />
      <AllExpensesStack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} />
    </AllExpensesStack.Navigator>
  );
}

function ActivityStackScreen() {
  return (
    <ActivityStack.Navigator screenOptions={{ headerShown: false }}>
      <ActivityStack.Screen name="ActivityList" component={ActivityScreen} />
      <ActivityStack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} />
    </ActivityStack.Navigator>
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
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarLabelStyle: typography.tab,
        tabBarIcon: ({ color, size }) => (
          <Feather name={TAB_ICONS[route.name]} size={size} color={color} />
        ),
        tabBarStyle: [styles.tabBar, { bottom: Math.max(insets.bottom, 8) }],
        tabBarItemStyle: styles.tabItem,
      })}
    >
      <Tab.Screen name="Groups" component={GroupsStackScreen} />
      <Tab.Screen name="Activity" component={ActivityStackScreen} />
      <Tab.Screen
        name="AllExpenses"
        component={AllExpensesStackScreen}
        options={{ title: 'All expenses' }}
      />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function SignedInStack() {
  return (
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
      <RootStack.Screen
        name="NewGroup"
        component={NewGroupScreen}
        options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
      />
      <RootStack.Screen
        name="InvitePeople"
        component={InvitePeopleScreen}
        options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
      />
      <RootStack.Screen
        name="JoinGroup"
        component={JoinGroupScreen}
        options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
      />
      <RootStack.Screen
        name="AllSquare"
        component={AllSquareScreen}
        options={{ presentation: 'fullScreenModal', animation: 'fade' }}
      />
    </RootStack.Navigator>
  );
}

function SignedOutStack() {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="Welcome" component={WelcomeScreen} />
      <RootStack.Screen name="SignUp" component={SignUpScreen} />
      <RootStack.Screen name="SignIn" component={SignInScreen} />
    </RootStack.Navigator>
  );
}

function AppContent() {
  const { user, loading, startError } = useAuth();

  if (loading) {
    return (
      <View style={styles.center} accessibilityLabel="Loading">
        <ActivityIndicator color={colors.onDark} size="large" />
      </View>
    );
  }

  if (startError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>SettlUp can't start</Text>
        <Text style={styles.errorText}>{startError}</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <NavigationContainer>
        <SignedOutStack />
      </NavigationContainer>
    );
  }

  return (
    <ExpenseStoreProvider currentUser={user}>
      <NavigationContainer>
        <SignedInStack />
      </NavigationContainer>
    </ExpenseStoreProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ErrorBoundary>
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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.header,
    padding: spacing.xl,
  },
  errorTitle: {
    ...typography.heading,
    color: colors.onDark,
  },
  errorText: {
    ...typography.label,
    color: colors.onDarkMuted,
    textAlign: 'center',
    marginTop: spacing.s,
  },
});
