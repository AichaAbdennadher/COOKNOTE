import React from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BookOpen, Plus } from 'lucide-react-native';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { RatingStars } from '@/components/molecules/RatingStars';
import { AppLayout } from '@/components/templates/AppLayout';
import { useUserJournalEntries } from '@/hooks/useCurrentUserData';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useTheme } from '@/theme';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalList'>;

export function JournalListScreen({ navigation }: Props) {
  const { colors, radius, spacing } = useTheme();
  const entries = useUserJournalEntries();

  const openProfile = () => {
    const rootNav = navigation.getParent()?.getParent();
    if (rootNav) {
      (rootNav as { navigate: (name: keyof RootStackParamList) => void }).navigate(
        'Profile',
      );
    }
  };

  return (
    <AppLayout
      title="Carnet de cuisine"
      onProfilePress={openProfile}
      headerRight={
        <IconButton
          icon={<Plus size={20} color={colors.primaryText} />}
          onPress={() => navigation.navigate('JournalNewEntry')}
          accessibilityLabel="Nouvelle entrée"
          backgroundColor={colors.primary}
          size={38}
        />
      }
    >
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: spacing.md,
          paddingBottom: spacing.xl,
          flexGrow: 1,
        }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate('JournalDetail', { entryId: item.id })
            }
            style={({ pressed }) => [
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.sm,
                marginBottom: spacing.md,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Image
              source={resolveRecipeImageSource(item.photoUri)}
              style={[styles.thumb, { borderRadius: radius.md }]}
              resizeMode="cover"
            />
            <View style={[styles.info, { marginLeft: spacing.md }]}>
              <AppText variant="h3" numberOfLines={1}>
                {item.recipeTitle}
              </AppText>
              <AppText
                variant="caption"
                color={colors.textSecondary}
                style={{ marginTop: 2 }}
              >
                {item.date}
              </AppText>
              <View style={{ marginTop: spacing.xs }}>
                <RatingStars rating={item.rating} size={16} />
              </View>
              {item.comment.length > 0 ? (
                <AppText
                  variant="caption"
                  color={colors.textMuted}
                  numberOfLines={2}
                  style={{ marginTop: spacing.xs }}
                >
                  {item.comment}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon={<BookOpen size={42} color={colors.textMuted} />}
            title="Votre carnet est vide"
            description="Photographiez vos plats réalisés, notez-les et ajoutez vos remarques."
            actionLabel="Ajouter une réalisation"
            onAction={() => navigation.navigate('JournalNewEntry')}
          />
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    alignItems: 'center',
  },
  thumb: {
    width: 88,
    height: 88,
  },
  info: {
    flex: 1,
  },
});
