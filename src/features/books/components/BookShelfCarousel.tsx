import React from 'react';
import { FlatList, Platform } from 'react-native';
import { BookOpen, ChevronRight } from 'lucide-react-native';
import type { LibraryBook } from '@domain/models/book';
import { useAppPalette } from '@shared/theme/useAppPalette';
import { Box, Heading, HStack, Pressable, Text, VStack } from '@shared/ui';
import { BookCover3D } from './BookCover3D';

interface BookShelfCarouselProps {
  books: LibraryBook[];
  onSelectBook: (book: LibraryBook) => void;
}

const SERIF_FONT = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' });

export function BookShelfCarousel({ books, onSelectBook }: BookShelfCarouselProps) {
  const palette = useAppPalette();
  if (books.length === 0) return null;

  return (
    <VStack space="sm" testID="book-shelf-carousel">
      <HStack className="items-center justify-between">
        <HStack space="xs" className="items-center">
          <BookOpen size={17} color={palette.accent} strokeWidth={2} />
          <Heading
            size="lg"
            className="text-typography-950"
            style={{ fontFamily: SERIF_FONT }}
          >
            Oxu Rəfi
          </Heading>
        </HStack>
        <HStack space="xs" className="items-center">
          <Text size="xs" muted>
            {books.length} kitab
          </Text>
          <ChevronRight size={13} color={palette.textMuted} />
        </HStack>
      </HStack>

      <FlatList
        horizontal
        data={books}
        keyExtractor={(item) => String(item.id)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 6, gap: 14 }}
        renderItem={({ item, index }) => (
          <Pressable
            testID={`shelf-book-${item.id}`}
            accessibilityRole="button"
            accessibilityLabel={`${item.title} — ${item.author}`}
            onPress={() => onSelectBook(item)}
            className="w-[126px] active:opacity-85"
          >
            <VStack space="xs">
              <Box className="items-center pt-1 pb-2">
                <BookCover3D
                  coverImageUrl={item.coverImageUrl}
                  title={item.title}
                  author={item.author}
                  width={114}
                  height={160}
                  showRibbon={index === 0}
                />
              </Box>
              <Text
                size="sm"
                semibold
                className="text-typography-950 leading-5"
                style={{ fontFamily: SERIF_FONT }}
                numberOfLines={2}
              >
                {item.title}
              </Text>
              <Text size="xs" muted numberOfLines={1}>
                {item.author}
              </Text>
            </VStack>
          </Pressable>
        )}
      />
    </VStack>
  );
}
