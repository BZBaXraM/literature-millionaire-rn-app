import React from 'react';
import { FlatList } from 'react-native';
import type { LibraryBook } from '@domain/models/book';
import { SERIF_FONT } from '@shared/theme/tokens';
import { Box, Heading, HStack, Pressable, Text, VStack } from '@shared/ui';
import { BookCover3D } from './BookCover3D';

interface BookShelfCarouselProps {
  books: LibraryBook[];
  onSelectBook: (book: LibraryBook) => void;
}

export function BookShelfCarousel({ books, onSelectBook }: BookShelfCarouselProps) {
  if (books.length === 0) return null;

  return (
    <VStack space="sm" testID="book-shelf-carousel">
      <HStack className="items-baseline justify-between">
        <Heading
          size="lg"
          className="text-typography-950"
          style={{ fontFamily: SERIF_FONT }}
        >
          Oxu Rəfi
        </Heading>
        <Text size="xs" muted>
          {books.length} kitab
        </Text>
      </HStack>

      <FlatList
        horizontal
        data={books}
        keyExtractor={(item) => String(item.id)}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingVertical: 4, gap: 14 }}
        renderItem={({ item, index }) => (
          <Pressable
            testID={`shelf-book-${item.id}`}
            accessibilityRole="button"
            accessibilityLabel={`${item.title} — ${item.author}`}
            onPress={() => onSelectBook(item)}
            className="w-[116px] active:opacity-85"
          >
            <VStack space="xs">
              <Box className="items-center pt-1 pb-1.5">
                <BookCover3D
                  coverImageUrl={item.coverImageUrl}
                  title={item.title}
                  author={item.author}
                  width={106}
                  height={150}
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
