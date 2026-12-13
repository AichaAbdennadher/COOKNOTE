import React, { useMemo } from 'react';
import { Alert, Image, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Trash2 } from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { IconButton } from '@/components/atoms/IconButton';
import { EmptyState } from '@/components/molecules/EmptyState';
import { RatingStars } from '@/components/molecules/RatingStars';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useCurrentUserId,
  useUserJournalEntries,
} from '@/hooks/useCurrentUserData';
import type { JournalStackParamList } from '@/navigation/types';
import { useJournalStore } from '@/store/useJournalStore';
import { useTheme } from '@/theme';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalDetail'>;

export function JournalDetailScreen({ route, navigation }: Props) {
  const { entryId } = route.params;
  const { colors, radius, spacing } = useTheme();
  const userId = useCurrentUserId();
  const entries = useUserJournalEntries();
  const deleteEntry = useJournalStore((s) => s.deleteEntry);

  const entry = useMemo(
    () => entries.find((e) => e.id === entryId),
    [entries, entryId],
  );

  if (!entry) {
    return (
      <AppLayout title="Détail" onBack={() => navigation.goBack()}>
        <EmptyState
          title="Entrée introuvable"
          actionLabel="Retour"
          onAction={() => navigation.goBack()}
        />
      </AppLayout>
    );
  }

  const handleDelete = () => {
    if (!userId) {
      return;
    }
    Alert.alert(
      'Supprimer cette entrée',
      'Voulez-vous supprimer cette réalisation du carnet ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: () => {
            deleteEntry(userId, entry.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <AppLayout
      title={entry.recipeTitle}
      onBack={() => navigation.goBack()}
      scrollable
      headerRight={
        <IconButton
          icon={<Trash2 size={18} color={colors.danger} />}
          onPress={handleDelete}
          accessibilityLabel="Supprimer l'entrée"
          size={38}
        />
      }
    >
      <Image
        source={resolveRecipeImageSource(entry.photoUri)}
        style={styles.hero}
        resizeMode="cover"
      />
      <View style={{ padding: spacing.md, gap: spacing.md }}>
        <AppText variant="h1">{entry.recipeTitle}</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          Réalisé le {entry.date}
        </AppText>

        <RatingStars rating={entry.rating} size={24} />

        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              padding: spacing.md,
            },
          ]}
        >
          <AppText variant="h3" style={{ marginBottom: spacing.xs }}>
            Remarques
          </AppText>
          <AppText variant="body" color={colors.textSecondary}>
            {entry.comment.length > 0
              ? entry.comment
              : 'Aucune remarque enregistrée.'}
          </AppText>
        </View>

        <AppButton
          title="Voir la recette"
          variant="secondary"
          onPress={() =>
            navigation.navigate('RecipeDetail', { recipeId: entry.recipeId })
          }
          fullWidth
        />
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    height: 250,
  },
  card: {
    borderWidth: 1,
  },
});
