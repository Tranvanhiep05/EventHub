import type { NavigatorScreenParams } from '@react-navigation/native';
import type { Category } from './events';

export type Tabs = {
  Explore: undefined;
  Tickets: undefined;
  Map: undefined;
  Profile: undefined;
};

export type Root = {
  Welcome: undefined;
  SignIn: undefined;
  SignUp: undefined;
  Main: NavigatorScreenParams<Tabs> | undefined;
  Search: { category?: Category; filter?: boolean } | undefined;
  Event: { id: string };
  Checkout: { id: string };
  Ticket: { id: string; fresh?: boolean };
  Notifications: undefined;
  Saved: undefined;
  CreateEvent: undefined;
};
