import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BookOpen, Compass, Heart, ShoppingCart } from 'lucide-react-native';
import { ShoppingListScreen } from '@/screens/shopping/ShoppingListScreen';
import { useTheme } from '@/theme';
import { DiscoverStack } from './DiscoverStack';
import { JournalStack } from './JournalStack';
import { MyRecipesStack } from './MyRecipesStack';
import type { AppTabsParamList } from './types';

const Tab = createBottomTabNavigator<AppTabsParamList>();

function renderTabIcon(
  routeName: keyof AppTabsParamList,
  color: string,
  size: number,
) {
  switch (routeName) {
    case 'DiscoverTab':
      return <Compass size={size} color={color} />;
    case 'MyRecipesTab':
      return <Heart size={size} color={color} />;
    case 'ShoppingTab':
      return <ShoppingCart size={size} color={color} />;
    case 'JournalTab':
      return <BookOpen size={size} color={color} />;
  }
}

export function AppTabs() {
  const { colors } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, size }) => renderTabIcon(route.name, color, size),
      })}
    >
      <Tab.Screen
        name="DiscoverTab"
        component={DiscoverStack}
        options={{ title: 'Découvrir' }}
      />
      <Tab.Screen
        name="MyRecipesTab"
        component={MyRecipesStack}
        options={{ title: 'Mes recettes' }}
      />
      <Tab.Screen
        name="ShoppingTab"
        component={ShoppingListScreen}
        options={{ title: 'Courses' }}
      />
      <Tab.Screen
        name="JournalTab"
        component={JournalStack}
        options={{ title: 'Carnet' }}
      />
    </Tab.Navigator>
  );
}
