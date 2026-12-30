import React, { useMemo } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ExternalLink,
  Trash2,
} from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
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
  const { colors, isDark, radius, spacing } = useTheme();
  const insets = useSafeAreaInsets();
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
          icon={<BookOpen size={38} color={colors.textMuted} />}
          title="Entrée introuvable"
          description="Cette réalisation n'est plus dans votre carnet."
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

  const floatingBtnBg = isDark
    ? 'rgba(31, 28, 25, 0.88)'
    : 'rgba(255, 251, 247, 0.92)';

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.05,
          shadowRadius: 12,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: spacing.xl + insets.bottom }}
      >
        <View style={styles.heroContainer}>
          <Image
            source={resolveRecipeImageSource(entry.photoUri)}
            style={styles.hero}
            resizeMode="cover"
          />

          <View
            style={[
              styles.floatingHeader,
              {
                top: insets.top + 10,
                paddingHorizontal: spacing.md,
              },
            ]}
          >
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Retour"
              hitSlop={10}
              style={({ pressed }) => [
                styles.floatingBtn,
                {
                  backgroundColor: floatingBtnBg,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <ArrowLeft size={20} color={colors.text} />
            </Pressable>

            <Pressable
              onPress={handleDelete}
              accessibilityRole="button"
              accessibilityLabel="Supprimer l'entrée"
              hitSlop={10}
              style={({ pressed }) => [
                styles.floatingBtn,
                {
                  backgroundColor: floatingBtnBg,
                  borderRadius: radius.full,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Trash2 size={19} color={colors.danger} />
            </Pressable>
          </View>
        </View>

        <View
          style={[
            styles.contentSheet,
            {
              backgroundColor: colors.background,
              paddingHorizontal: spacing.md + 2,
              paddingTop: spacing.lg,
              gap: spacing.lg,
            },
          ]}
        >
          <View style={{ gap: spacing.xs + 2 }}>
            <View
              style={[
                styles.datePill,
                {
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: radius.full,
                },
              ]}
            >
              <Calendar size={13} color={colors.primary} />
              <AppText variant="label" color={colors.primary}>
                Réalisé le {entry.date}
              </AppText>
            </View>

            <AppText variant="display" style={styles.title}>
              {entry.recipeTitle}
            </AppText>

            <View style={styles.ratingRow}>
              <RatingStars rating={entry.rating} size={22} />
              <AppText
                variant="bodyBold"
                color={colors.textSecondary}
                style={{ marginLeft: 8 }}
              >
                {entry.rating} / 5
              </AppText>
            </View>
          </View>

          <View
            style={[
              styles.card,
              cardShadow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.md,
                gap: spacing.xs + 2,
              },
            ]}
          >
            <AppText variant="h3">Mes remarques</AppText>
            <AppText
              variant="body"
              color={colors.textSecondary}
              style={{ lineHeight: 23 }}
            >
              {entry.comment.length > 0
                ? entry.comment
                : 'Aucune remarque enregistrée pour cette réalisation.'}
            </AppText>
          </View>

          <AppButton
            title="Voir la recette complète"
            variant="secondary"
            rightIcon={<ExternalLink size={16} color={colors.primary} />}
            onPress={() =>
              navigation.navigate('RecipeDetail', { recipeId: entry.recipeId })
            }
            fullWidth
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  heroContainer: {
    width: '100%',
    height: 280,
    position: 'relative',
  },
  hero: {
    width: '100%',
    height: '100%',
  },
  floatingHeader: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  floatingBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  contentSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -24,
  },
  datePill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  title: {
    letterSpacing: -0.4,
    marginTop: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  card: {
    borderWidth: 1,
  },
});
