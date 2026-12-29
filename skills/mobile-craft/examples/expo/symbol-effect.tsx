// symbol-effect: the icon itself answers. A filled heart means a state that stays, the small bounce marks
// the moment. On iOS the system symbol bounces. Android has no such effect, so the icon is scaled there.
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { SymbolView } from 'expo-symbols';

import { useColours, useReduceMotion } from './shared';

export function LikeButton({ what }: { what: string }) {
  const c = useColours();
  const still = useReduceMotion();
  const [liked, setLiked] = useState(false);
  const scale = useSharedValue(1);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const press = () => {
    const next = !liked;
    setLiked(next);
    if (next && !still && Platform.OS !== 'ios') {
      scale.value = withSequence(withTiming(1.25, { duration: 110 }), withSpring(1, { damping: 12, stiffness: 260 }));
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Like ${what}`}
      accessibilityState={{ selected: liked }}
      onPress={press}
      style={styles.target}>
      <Animated.View style={pop}>
        <SymbolView
          name={{ ios: liked ? 'heart.fill' : 'heart', android: 'favorite', web: 'favorite' }}
          size={28}
          tintColor={liked ? c.heart : c.muted}
          animationSpec={liked && !still ? { effect: { type: 'bounce', direction: 'up' }, repeating: false } : undefined}
        />
      </Animated.View>
      {/* The word changes too, so the state is not told by colour alone. */}
      <Text style={{ fontSize: 16, color: c.ink }}>{liked ? 'Liked' : 'Like'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  target: { minHeight: 48, minWidth: 48, paddingHorizontal: 12, flexDirection: 'row', gap: 8, alignItems: 'center' },
});
