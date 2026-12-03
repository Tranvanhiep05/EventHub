import Feather from '@expo/vector-icons/Feather';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Root, Tabs } from './src/navigation';
import { Notifications, Profile, Saved } from './src/screens/Account';
import { Auth } from './src/screens/Auth';
import { Checkout, Ticket, Tickets } from './src/screens/Booking';
import { Explore, Search } from './src/screens/Discover';
import { EventScreen } from './src/screens/Event';
import { MapScreen } from './src/screens/Map';
import { Welcome } from './src/screens/Welcome';
import { EventHubProvider, useEventHub } from './src/store';
import { color } from './src/theme';
import { Glyph, type Icon } from './src/ui';

const Stack = createNativeStackNavigator<Root>();
const Tab = createBottomTabNavigator<Tabs>();
const icons: Record<keyof Tabs, Icon> = {
  Explore: 'compass', Tickets: 'calendar', Map: 'map', Saved: 'bookmark', Profile: 'user',
};

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: color.paper,
    card: color.paper,
    text: color.ink,
    border: color.line,
    primary: color.primary,
  },
};

function Main() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tab.Navigator screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: color.primary,
      tabBarInactiveTintColor: color.faint,
      tabBarStyle: [s.tabBar, { height: 62 + bottom, paddingBottom: 4 + bottom }],
      tabBarLabelStyle: s.tabLabel,
      tabBarIcon: ({ color: ink, focused }) => (
        <View style={[s.tabIcon, focused && s.tabFocused]}><Glyph name={icons[route.name]} size={20} ink={ink} /></View>
      ),
    })}>
      <Tab.Screen name="Explore" component={Explore} options={{ title: 'Khám phá' }} />
      <Tab.Screen name="Tickets" component={Tickets} options={{ title: 'Vé của tôi' }} />
      <Tab.Screen name="Map" component={MapScreen} options={{ title: 'Bản đồ' }} />
      <Tab.Screen name="Saved" component={Saved} options={{ title: 'Đã lưu' }} />
      <Tab.Screen name="Profile" component={Profile} options={{ title: 'Hồ sơ' }} />
    </Tab.Navigator>
  );
}

function Routes() {
  const { ready, onboardingDone } = useEventHub();
  const [fontsLoaded, fontError] = useFonts(Feather.font);
  if (!ready || (!fontsLoaded && !fontError)) return <View style={s.load}><ActivityIndicator color={color.primary} size="large" /></View>;

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator initialRouteName={onboardingDone ? 'Main' : 'Welcome'} screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Welcome" component={Welcome} />
        <Stack.Screen name="SignIn" component={Auth} navigationKey="sign-in" />
        <Stack.Screen name="SignUp" component={Auth} navigationKey="sign-up" />
        <Stack.Screen name="Main" component={Main} />
        <Stack.Screen name="Search" component={Search} />
        <Stack.Screen name="Event" component={EventScreen} />
        <Stack.Screen name="Checkout" component={Checkout} />
        <Stack.Screen name="Ticket" component={Ticket} />
        <Stack.Screen name="Notifications" component={Notifications} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <View style={s.backdrop}>
      <View style={s.shell}>
        <SafeAreaProvider style={s.provider}>
          <EventHubProvider>
            <StatusBar style="dark" />
            <Routes />
          </EventHubProvider>
        </SafeAreaProvider>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#E9E8F8', alignItems: 'center' },
  shell: { flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 480 : undefined, overflow: 'hidden', backgroundColor: color.paper },
  provider: { flex: 1 },
  load: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: color.paper },
  tabBar: { borderTopColor: color.line, paddingTop: 2 },
  tabLabel: { fontSize: 10, fontWeight: '700' },
  tabIcon: { width: 43, height: 27, justifyContent: 'center', alignItems: 'center', borderRadius: 11 },
  tabFocused: { backgroundColor: color.tint },
});
