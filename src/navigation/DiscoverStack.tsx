import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CategoryRecipesScreen } from '@/screens/discover/CategoryRecipesScreen';
import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import type { DiscoverStackParamList } from './types';

const Stack = createNativeStackNavigator<DiscoverStackParamList>();

export function DiscoverStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="DiscoverHome" component={DiscoverScreen} />
      <Stack.Screen name="CategoryRecipes" component={CategoryRecipesScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
