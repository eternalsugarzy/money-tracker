import React, { useRef } from 'react';
import { View, Text, StyleSheet, Animated, PanResponder } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';

interface SwipeableTransactionRowProps {
  onEdit: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}

// Distance (px) a swipe must travel before its action fires on release.
const TRIGGER = 70;
const MAX_SLIDE = 120;

/**
 * Swipe-left = Edit, swipe-right = Delete (Spotify-playlist style).
 * Implemented with PanResponder + Animated (pure JS) so it works over OTA
 * updates — no native library needed. A plain tap still falls through to
 * the wrapped item's onPress (opens the detail screen).
 */
export const SwipeableTransactionRow: React.FC<SwipeableTransactionRowProps> = ({
  onEdit,
  onDelete,
  children,
}) => {
  const { theme } = useTheme();
  const { language } = useLanguage();
  const translateX = useRef(new Animated.Value(0)).current;

  const snapBack = () => {
    Animated.spring(translateX, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 0,
      speed: 24,
    }).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      // Only claim clearly-horizontal drags so vertical list scrolling wins.
      onMoveShouldSetPanResponder: (_evt, g) =>
        Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
      onPanResponderMove: (_evt, g) => {
        translateX.setValue(Math.max(-MAX_SLIDE, Math.min(MAX_SLIDE, g.dx)));
      },
      onPanResponderRelease: (_evt, g) => {
        if (g.dx <= -TRIGGER) {
          snapBack();
          onEdit();
        } else if (g.dx >= TRIGGER) {
          snapBack();
          onDelete();
        } else {
          snapBack();
        }
      },
      onPanResponderTerminate: () => snapBack(),
      onPanResponderTerminationRequest: () => false,
    })
  ).current;

  return (
    <View style={[styles.container, { borderRadius: theme.neo.borderRadiusSm }]}>
      {/* Delete panel — revealed when swiping right */}
      <View
        style={[
          styles.actionPanel,
          styles.leftPanel,
          { backgroundColor: theme.colors.expense, borderRadius: theme.neo.borderRadiusSm },
        ]}
      >
        <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
        <Text style={styles.actionText}>{language === 'id' ? 'Hapus' : 'Delete'}</Text>
      </View>

      {/* Edit panel — revealed when swiping left */}
      <View
        style={[
          styles.actionPanel,
          styles.rightPanel,
          { backgroundColor: theme.colors.primary, borderRadius: theme.neo.borderRadiusSm },
        ]}
      >
        <Ionicons name="pencil" size={20} color="#121212" />
        <Text style={[styles.actionText, { color: '#121212' }]}>Edit</Text>
      </View>

      <Animated.View style={{ transform: [{ translateX }] }} {...panResponder.panHandlers}>
        {children}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
  },
  actionPanel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 96,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  leftPanel: {
    left: 0,
  },
  rightPanel: {
    right: 0,
  },
  actionText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
});
