import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RecipeDetailScreen } from '@/screens/discover/RecipeDetailScreen';
import { JournalDetailScreen } from '@/screens/journal/JournalDetailScreen';
import { JournalListScreen } from '@/screens/journal/JournalListScreen';
import { JournalNewEntryScreen } from '@/screens/journal/JournalNewEntryScreen';
import type { JournalStackParamList } from './types';

const Stack = createNativeStackNavigator<JournalStackParamList>();

export function JournalStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="JournalList" component={JournalListScreen} />
      <Stack.Screen name="JournalNewEntry" component={JournalNewEntryScreen} />
      <Stack.Screen name="JournalDetail" component={JournalDetailScreen} />
      <Stack.Screen name="RecipeDetail" component={RecipeDetailScreen} />
    </Stack.Navigator>
  );
}
