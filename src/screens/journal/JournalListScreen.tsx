import React from 'react';
import {
  FlatList,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  BookOpen,
  Calendar,
  Plus,
  Star,
  User,
} from 'lucide-react-native';
import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { EmptyState } from '@/components/molecules/EmptyState';
import { RatingStars } from '@/components/molecules/RatingStars';
import { AppLayout } from '@/components/templates/AppLayout';
import {
  useUserJournalEntries,
  useUserJournalStats,
} from '@/hooks/useCurrentUserData';
import type {
  JournalStackParamList,
  RootStackParamList,
} from '@/navigation/types';
import { useTheme } from '@/theme';
import { resolveRecipeImageSource } from '@/utils/recipeImages';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalList'>;

export function JournalListScreen({ navigation }: Props) {
  const { colors, isDark, radius, spacing } = useTheme();
  const { width } = useWindowDimensions();
  const isNarrow = width < 360;
  const horizontalPadding = isNarrow ? spacing.md : spacing.md + 4;

  const entries = useUserJournalEntries();
  const { totalEntries, averageRating } = useUserJournalStats();

  const openProfile = () => {
    const rootNav = navigation.getParent()?.getParent();
    if (rootNav) {
      (
        rootNav as { navigate: (name: keyof RootStackParamList) => void }
      ).navigate('Profile');
    }
  };

  const cardShadow = !isDark
    ? Platform.select({
        ios: {
          shadowColor: '#1F1A17',
          shadowOffset: { width: 0, height: 3 },
          shadowOpacity: 0.05,
          shadowRadius: 10,
        },
        android: {
          elevation: 1,
        },
      })
    : undefined;

  return (
    <AppLayout>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: horizontalPadding,
            paddingTop: spacing.sm + 4,
            paddingBottom: spacing.sm,
          },
        ]}
      >
        <View style={styles.headerTextCol}>
          <AppText variant={isNarrow ? 'h1' : 'display'}>
            Carnet de cuisine
          </AppText>
          <AppText
            variant="caption"
            color={colors.textSecondary}
            style={{ marginTop: 2 }}
          >
            Vos réalisations, notes et astuces
          </AppText>
        </View>

        <Pressable
          onPress={openProfile}
          accessibilityRole="button"
          accessibilityLabel="Ouvrir le profil"
          hitSlop={8}
          style={({ pressed }) => [
            styles.profileButton,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.full,
              opacity: pressed ? 0.75 : 1,
            },
          ]}
        >
          <User size={20} color={colors.text} />
        </Pressable>
      </View>

      <View
        style={{
          paddingHorizontal: horizontalPadding,
          paddingBottom: spacing.sm + 4,
          gap: spacing.sm + 2,
        }}
      >
        {totalEntries > 0 ? (
          <View
            style={[
              styles.statsBar,
              cardShadow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm + 4,
              },
            ]}
          >
            <View style={styles.statItem}>
              <BookOpen size={16} color={colors.primary} />
              <AppText variant="bodyBold">
                {totalEntries}{' '}
                {totalEntries > 1 ? 'plats réalisés' : 'plat réalisé'}
              </AppText>
            </View>
            <View
              style={[styles.statDivider, { backgroundColor: colors.border }]}
            />
            <View style={styles.statItem}>
              <Star size={16} color={colors.accent} fill={colors.accent} />
              <AppText variant="bodyBold">
                {averageRating > 0 ? `${averageRating} / 5` : '—'}
              </AppText>
            </View>
          </View>
        ) : null}

        <AppButton
          title="Ajouter une réalisation"
          leftIcon={<Plus size={18} color={colors.primaryText} />}
          onPress={() => navigation.navigate('JournalNewEntry')}
          fullWidth
        />
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: horizontalPadding,
          paddingTop: spacing.xs,
          paddingBottom: spacing.xl,
          flexGrow: 1,
        }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              navigation.navigate('JournalDetail', { entryId: item.id })
            }
            accessibilityRole="button"
            accessibilityLabel={`${item.recipeTitle}, noté ${item.rating} sur 5, le ${item.date}`}
            style={({ pressed }) => [
              styles.card,
              cardShadow,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.sm + 2,
                marginBottom: spacing.sm + 4,
                opacity: pressed ? 0.92 : 1,
                transform: [{ scale: pressed ? 0.99 : 1 }],
              },
            ]}
          >
            <Image
              source={resolveRecipeImageSource(item.photoUri)}
              style={[styles.thumb, { borderRadius: radius.md }]}
              resizeMode="cover"
            />
            <View style={styles.info}>
              <View style={styles.dateRow}>
                <Calendar size={12} color={colors.textMuted} />
                <AppText variant="caption" color={colors.textMuted}>
                  {item.date}
                </AppText>
              </View>

              <AppText variant="h3" numberOfLines={1} style={styles.title}>
                {item.recipeTitle}
              </AppText>

              <View style={styles.ratingRow}>
                <RatingStars rating={item.rating} size={15} />
                <AppText
                  variant="label"
                  color={colors.textSecondary}
                  style={{ marginLeft: 6 }}
                >
                  {item.rating}/5
                </AppText>
              </View>

              {item.comment.length > 0 ? (
                <AppText
                  variant="caption"
                  color={colors.textSecondary}
                  numberOfLines={2}
                  style={{ marginTop: 4 }}
                >
                  {item.comment}
                </AppText>
              ) : null}
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <EmptyState
              icon={
                <View
                  style={[
                    styles.emptyIconCircle,
                    {
                      backgroundColor: colors.surfaceAlt,
                      borderColor: colors.border,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <BookOpen size={34} color={colors.primary} />
                </View>
              }
              title="Votre carnet est vide"
              description="Photographiez vos plats réalisés, attribuez une note et gardez vos astuces culinaires."
              actionLabel="Ajouter une réalisation"
              onAction={() => navigation.navigate('JournalNewEntry')}
            />
          </View>
        }
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextCol: {
    flex: 1,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderWidth: 1,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statDivider: {
    width: 1,
    height: 20,
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
  },
  thumb: {
    width: 96,
    height: 96,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  title: {
    fontSize: 16,
    marginTop: 2,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
