// tab-bar-looks: ten drawn tab bars, for a brand that has a reason to draw its own.
//
// The real system bar in tab-bar.tsx stays the default. It brings the current iOS and Android looks, large text,
// screen reader support and the system's glass with no work. Take a look from here only when the bar itself has to
// carry the brand, and choose one. A bar needs a single idea.
//
// Works with the JavaScript tabs of Expo Router. Save as app/(tabs)/_layout.tsx, beside a file for each tab:
//
//   import { Tabs } from 'expo-router/js-tabs';
//   import { TabBarLooks, tabIcon } from './tab-bar-looks';
//
//   export default function TabsLayout() {
//     return (
//       <Tabs tabBar={(props) => <TabBarLooks {...props} look="floating-pill" />}>
//         <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: tabIcon('sun.max', 'sun.max.fill', 'wb_sunny') }} />
//         <Tabs.Screen name="beds" options={{ title: 'Beds', tabBarIcon: tabIcon('leaf', 'leaf.fill', 'grass') }} />
//       </Tabs>
//     );
//   }
//
// Three to five tabs. Four bars lie over the page (floating-pill, glass, curved-notch, morph), so give each list
// contentContainerStyle={{ paddingBottom: useBottomTabBarHeight() }}, with the hook from 'expo-router/js-tabs'.
// To lift one look out, copy "Shared by all looks" and that look's own section, and render it from TabBarLooks.
import { use, useEffect, useId, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import {
  AccessibilityInfo, BackHandler, I18nManager, Keyboard, Platform, Pressable, StyleSheet, Text, useColorScheme, View,
  type ColorValue, type LayoutChangeEvent, type StyleProp, type ViewStyle,
} from 'react-native';
import Animated, {
  Easing, useAnimatedStyle, useDerivedValue, useSharedValue, withDelay, withRepeat, withSequence,
  withSpring, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { BottomTabBarHeightCallbackContext, type BottomTabBarProps } from 'expo-router/js-tabs';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import boldSymbols from 'expo-symbols/androidWeights/bold';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

import { useColours, useReduceMotion } from './shared';

export type TabBarLook =
  | 'floating-pill' | 'sliding-dot' | 'glass' | 'center-action' | 'label-reveal'
  | 'curved-notch' | 'glow' | 'bounce' | 'badge' | 'morph';

export type BarAction = { label: string; icon: (props: IconProps) => ReactNode; onPress: () => void };

type Props = BottomTabBarProps & {
  look?: TabBarLook;
  /** For center-action: up to three things to make. Offer the same actions somewhere on a screen too. */
  actions?: BarAction[];
  /** For center-action: the name of the round button. */
  actionsLabel?: string;
  /** For badge: a quiet dot on a tab, as route name and the words a screen reader says, { profile: 'new reply' }. */
  status?: Record<string, string>;
  /** For badge: a tab with a count or a dot was opened. Clear both in your own data here. */
  onSeen?: (routeName: string) => void;
  /** How a count is spoken. */
  sayCount?: (count: string) => string;
};

export function TabBarLooks({ look = 'floating-pill', actions = [], actionsLabel = 'Add', status, onSeen, sayCount, ...props }: Props) {
  const { tabs, active, hidden } = useTabs(props, look === 'badge' ? status : undefined, sayCount);
  const reportHeight = use(BottomTabBarHeightCallbackContext);
  useEffect(() => {
    if (hidden) reportHeight?.(0);
  }, [hidden, reportHeight]);
  if (hidden) return null;

  const bar: LookProps = { tabs, active, insets: props.insets };
  switch (look) {
    case 'floating-pill': return <FloatingPill {...bar} />;
    case 'sliding-dot': return <SlidingDot {...bar} />;
    case 'glass': return <Glass {...bar} />;
    case 'center-action': return <CenterAction {...bar} actions={actions} label={actionsLabel} />;
    case 'label-reveal': return <LabelReveal {...bar} />;
    case 'curved-notch': return <CurvedNotch {...bar} />;
    case 'glow': return <Glow {...bar} />;
    case 'bounce': return <Bounce {...bar} />;
    case 'badge': return <BadgeBar {...bar} onSeen={onSeen} />;
    case 'morph': return <Morph {...bar} />;
  }
}

// ---------------------------------------------------------------------------------------------------------------
// Shared by all looks
// ---------------------------------------------------------------------------------------------------------------

const ICON = 24;
/** Icon and label in a column: 8 above the icon, 8 between them. The markers count on these. */
const TOP = 8;
const GAP = 8;

export type IconProps = { focused: boolean; color: ColorValue; size: number };
type Symbols = Exclude<SymbolViewProps['name'], string>;

/** An outline that turns solid on iOS. Material Symbols come without a solid version here, so there it turns bold. */
export function tabIcon(sf: Symbols['ios'], sfActive: Symbols['ios'], md: Symbols['android']) {
  return function TabIcon({ focused, color, size }: IconProps) {
    return (
      <SymbolView
        name={{ ios: focused ? sfActive : sf, android: md, web: md }}
        weight={focused ? { ios: 'semibold', android: boldSymbols } : undefined}
        size={size}
        tintColor={color}
      />
    );
  };
}

type Tab = {
  /** The route name. It is the React key too, because route.key can change on the first visit. */
  name: string; label: string; spoken: string; focused: boolean; testID?: string;
  badge?: string; status?: string; icon: (props: IconProps) => ReactNode; press: () => void; hold: () => void;
};
type LookProps = { tabs: Tab[]; active: number; insets: BottomTabBarProps['insets'] };

/** Everything the standard bar does, without its drawing. */
function useTabs(
  { state, descriptors, emitter, navigateToTab }: BottomTabBarProps,
  status: Record<string, string> = {},
  sayCount = (count: string) => `${count} new`,
) {
  const keyboard = useKeyboardOpen();
  const current = state.routes[state.index]?.key;
  // A screen with href: null has no place in the bar.
  const routes = state.routes.filter(
    (route) => StyleSheet.flatten(descriptors[route.key]?.options.tabBarItemStyle)?.display !== 'none',
  );
  const tabs = routes.map((route, index): Tab => {
    const options = descriptors[route.key]?.options ?? {};
    const focused = route.key === current;
    const label = typeof options.tabBarLabel === 'string' ? options.tabBarLabel : (options.title ?? route.name);
    const count = options.tabBarBadge;
    const badge = count === undefined || count === 0 || count === '' ? undefined : Number(count) > 99 ? '99+' : String(count);
    const words = [label, badge && sayCount(badge), status[route.name]].filter(Boolean).join(', ');
    return {
      name: route.name, label, focused, badge, status: status[route.name],
      testID: options.tabBarButtonTestID,
      // iOS has no tab role to give to a drawn button, so the words say it, as in the standard bar. Translate them.
      spoken: options.tabBarAccessibilityLabel
        ?? (Platform.OS === 'ios' ? `${words}, tab, ${index + 1} of ${routes.length}` : words),
      icon: (props) => options.tabBarIcon?.(props),
      press: () => {
        // The event goes out for the active tab too. That is how a list goes back to its top.
        const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
        if (!focused && !event.defaultPrevented) navigateToTab(route.key);
      },
      hold: () => emitter.emit({ type: 'tabLongPress', target: route.key }),
    };
  });
  const hideOption = current ? descriptors[current]?.options.tabBarHideOnKeyboard : false;
  return {
    tabs,
    active: tabs.findIndex((tab) => tab.focused),
    // Android lifts the bar on top of the keyboard. On iOS the keyboard covers it.
    hidden: keyboard && (Platform.OS === 'android' || !!hideOption),
  };
}

function useKeyboardOpen() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const subs = [
      Keyboard.addListener('keyboardDidShow', () => setOpen(true)),
      Keyboard.addListener('keyboardDidHide', () => setOpen(false)),
    ];
    return () => subs.forEach((sub) => sub.remove());
  }, []);
  return open;
}

/** The pressable part. role and aria-selected are used because they reach iOS, Android and the web alike. */
function TabButton({ tab, style = styles.fill, reach = 0, onLayout, children }: {
  tab: Tab; style?: StyleProp<ViewStyle>; reach?: number; onLayout?: (event: LayoutChangeEvent) => void; children: ReactNode;
}) {
  return (
    <Pressable
      role={Platform.OS === 'ios' ? 'button' : 'tab'}
      aria-selected={tab.focused}
      aria-label={tab.spoken}
      accessibilityShowsLargeContentViewer
      accessibilityLargeContentTitle={tab.label}
      testID={tab.testID}
      hitSlop={reach ? { top: reach } : undefined}
      onPress={tab.press}
      onLongPress={tab.hold}
      onLayout={onLayout}
      style={({ pressed }) => [styles.tab, style, pressed && styles.pressed]}>
      {children}
    </Pressable>
  );
}

/** Labels grow with the person's text size up to one and a half. Past that, iOS shows a held tab in large. */
function Label({ tab, color, bold = tab.focused }: { tab: Tab; color: ColorValue; bold?: boolean }) {
  return (
    <Text numberOfLines={1} maxFontSizeMultiplier={1.5} style={[styles.label, { color, fontWeight: bold ? '700' : '500' }]}>
      {tab.label}
    </Text>
  );
}

/** Icon over label, in one state and one colour. */
function Face({ tab, color, active = false }: { tab: Tab; color: ColorValue; active?: boolean }) {
  return (
    <>
      <IconBox tab={tab}>{tab.icon({ focused: active, color, size: ICON })}</IconBox>
      <Label tab={tab} color={color} bold={active} />
    </>
  );
}

function IconBox({ tab, children }: { tab: Tab; children: ReactNode }) {
  return (
    <View style={styles.icon}>
      {children}
      <Count value={tab.badge} />
    </View>
  );
}

/** Two drawings of one icon, blended by how near the marker is, so that it can be read all the way. */
function BlendIcon({ tab, from, to, near }: { tab: Tab; from: ColorValue; to: ColorValue; near: SharedValue<number> }) {
  const rest = useAnimatedStyle(() => ({ opacity: 1 - near.value }));
  const lit = useAnimatedStyle(() => ({ opacity: near.value }));
  return (
    <IconBox tab={tab}>
      <Animated.View style={rest}>{tab.icon({ focused: false, color: from, size: ICON })}</Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, lit]}>{tab.icon({ focused: true, color: to, size: ICON })}</Animated.View>
    </IconBox>
  );
}

/** The red count. It pops when the number changes, once, and never on its own. */
function Count({ value }: { value?: string }) {
  const c = useColours();
  const still = useReduceMotion();
  const scale = useSharedValue(1);
  const last = useRef(value);
  useEffect(() => {
    if (value && value !== last.current && !still) {
      scale.value = withSequence(withTiming(1.4, { duration: 100 }), withSpring(1, { duration: 200, dampingRatio: 0.6 }));
    }
    last.current = value;
  }, [value, still, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  if (!value) return null;
  return (
    <Animated.View style={[styles.count, { backgroundColor: c.danger }, pop]}>
      <Text maxFontSizeMultiplier={1.2} style={[styles.countText, { color: c.onDanger }]}>{value}</Text>
    </Animated.View>
  );
}

type Box = { x: number; y: number; width: number; height: number };

/** Where the tabs really are. Markers follow these, so right to left and rotation need no special case. */
function useBoxes(count: number) {
  const [boxes, setBoxes] = useState<(Box | undefined)[]>([]);
  const measure = (index: number) => (event: LayoutChangeEvent) => {
    const { x, y, width, height } = event.nativeEvent.layout;
    setBoxes((old) => {
      const was = old[index];
      if (was && was.x === x && was.y === y && was.width === width && was.height === height) return old;
      const next = old.slice();
      next[index] = { x, y, width, height };
      return next;
    });
  };
  const known = boxes.slice(0, count).filter((box): box is Box => !!box);
  return { boxes: known.length === count ? known : [], measure };
}

/** The value of a list at a place between two tabs. It never leaves the list, so a marker never leaves the bar. */
function at(list: number[], place: number) {
  'worklet';
  const p = Math.min(Math.max(place, 0), list.length - 1);
  const i = Math.floor(p);
  const a = list[i] ?? 0;
  return a + ((list[i + 1] ?? a) - a) * (p - i);
}

/** The place of the marker, as a tab number. A spring keeps its speed when a second tap comes in the middle. */
function useMarker(active: number, duration = 190) {
  const still = useReduceMotion();
  const place = useSharedValue(active);
  useEffect(() => {
    if (active < 0) return;
    // Coming from a screen that is not in the bar, there is nowhere to slide from.
    place.value = still || place.value < 0 ? active : withSpring(active, { duration, dampingRatio: 1, overshootClamping: true });
  }, [active, duration, still, place]);
  return place;
}

/** 1 when the marker is on this tab, 0 from one tab away. */
function useNear(place: SharedValue<number>, index: number) {
  return useDerivedValue(() => Math.max(0, 1 - Math.abs(place.value - index)));
}

/** 0 to 1 for a tab that changes in its own place, with no travelling marker. */
function useOn(on: boolean, duration = 180) {
  const still = useReduceMotion();
  const value = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    value.value = still ? Number(on) : withTiming(Number(on), { duration, easing: Easing.out(Easing.cubic) });
  }, [on, duration, still, value]);
  return value;
}

/** Tells the screens how much of the bottom the bar takes. useBottomTabBarHeight() reads it. */
function useReportHeight() {
  const report = use(BottomTabBarHeightCallbackContext);
  return (event: LayoutChangeEvent) => report?.(event.nativeEvent.layout.height);
}

/** Full width, against the bottom edge. Its colour runs on under the home bar. */
function Docked({ insets, style, children }: { insets: LookProps['insets']; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const onLayout = useReportHeight();
  return (
    <View
      onLayout={onLayout}
      style={[{ paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }, style]}>
      <View style={styles.dockedRow}>{children}</View>
    </View>
  );
}

/** Over the page, with a gap on every side. Presses beside it go through to the page. */
function Floating({ insets, children }: { insets: LookProps['insets']; children: ReactNode }) {
  const onLayout = useReportHeight();
  return (
    <View
      onLayout={onLayout}
      style={[styles.over, {
        paddingTop: 8, paddingBottom: Math.max(insets.bottom, 12),
        paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right,
      }]}>
      <View style={styles.floatingRow}>{children}</View>
    </View>
  );
}

/** A layer for markers. Always left to right inside, because the measured places count from the left. */
function MarkerLayer({ children }: { children: ReactNode }) {
  return <View aria-hidden style={[StyleSheet.absoluteFill, styles.marker]}>{children}</View>;
}

/**
 * A marker that works as a window. A second drawing of the tabs, in the colours that suit the marker, is seen only
 * through it. Half covered icons are right on both halves, however fast the marker moves.
 */
function MarkerWindow({ tabs, boxes, rect, back, color, radius }: {
  tabs: Tab[]; boxes: Box[]; rect: SharedValue<Box>; back: ColorValue; color: ColorValue; radius: number;
}) {
  const frame = useAnimatedStyle(() => ({
    width: rect.value.width, height: rect.value.height, borderRadius: Math.min(radius, rect.value.height / 2),
    transform: [{ translateX: rect.value.x }, { translateY: rect.value.y }],
  }));
  const inside = useAnimatedStyle(() => ({ transform: [{ translateX: -rect.value.x }, { translateY: -rect.value.y }] }));
  return (
    <MarkerLayer>
      <Animated.View style={[styles.window, { backgroundColor: back }, frame]}>
        <Animated.View style={[styles.corner, inside]}>
          {boxes.map((box, i) => {
            const tab = tabs[i];
            return tab && (
              <View key={tab.name} style={[styles.corner, { left: box.x, top: box.y, width: box.width, height: box.height }]}>
                <View style={[styles.tab, styles.fill, styles.reading]}><Face tab={tab} color={color} active /></View>
              </View>
            );
          })}
        </Animated.View>
      </Animated.View>
    </MarkerLayer>
  );
}

/** Round ends, until large text makes a tab nearly square. Then the corners open up, or they would cut the label. */
function roundness([box]: Box[]) {
  return box ? Math.min(box.height / 2, 18 + Math.max(0, box.width - box.height)) : 999;
}

// ---------------------------------------------------------------------------------------------------------------
// 1. floating-pill: a solid capsule. The pill slides behind the active tab.
// ---------------------------------------------------------------------------------------------------------------

function FloatingPill({ tabs, active, insets }: LookProps) {
  const c = useColours();
  const place = useMarker(active);
  const { boxes, measure } = useBoxes(tabs.length);
  const xs = boxes.map((box) => box.x);
  const widths = boxes.map((box) => box.width);
  const top = boxes[0]?.y ?? 0;
  const height = boxes[0]?.height ?? 0;
  const radius = roundness(boxes);
  const rect = useDerivedValue(() => ({ x: at(xs, place.value), y: top, width: at(widths, place.value), height }));
  return (
    <Floating insets={insets}>
      <View role="tablist" style={[styles.row, styles.capsule, styles.shadow, { backgroundColor: c.solid, borderRadius: radius + 4 }]}>
        {tabs.map((tab, i) => (
          <TabButton key={tab.name} tab={tab} onLayout={measure(i)}>
            <Face tab={tab} color={c.onSolid} />
          </TabButton>
        ))}
        {active >= 0 && boxes.length > 0 && (
          <MarkerWindow tabs={tabs} boxes={boxes} rect={rect} back={c.onSolidAccent} color={c.solid} radius={radius} />
        )}
      </View>
    </Floating>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 2. sliding-dot: the active icon rises, and a dot slides under it, stretched into a dash on the way.
// ---------------------------------------------------------------------------------------------------------------

const DOT = 5;

function SlidingDot({ tabs, active, insets }: LookProps) {
  const c = useColours();
  // Two ends of one mark. The slow end trails behind the quick one, and the space between them is the dash.
  const lead = useMarker(active, 160);
  const trail = useMarker(active, 270);
  const { boxes, measure } = useBoxes(tabs.length);
  const centres = boxes.map((box) => box.x + box.width / 2);
  const dot = useAnimatedStyle(() => {
    const a = at(centres, lead.value);
    const b = at(centres, trail.value);
    const width = DOT + Math.min(Math.abs(a - b), 24);
    return { width, transform: [{ translateX: (a + b) / 2 - width / 2 }] };
  });
  return (
    <Docked insets={insets} style={[styles.topLine, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View role="tablist" style={styles.row}>
        {tabs.map((tab, i) => (
          <TabButton key={tab.name} tab={tab} onLayout={measure(i)}>
            <RisingIcon tab={tab} place={lead} index={i} />
            <Label tab={tab} color={tab.focused ? c.accent : c.muted} />
          </TabButton>
        ))}
        {active >= 0 && boxes.length > 0 && (
          <MarkerLayer>
            <Animated.View style={[styles.corner, styles.dot, { backgroundColor: c.accent }, dot]} />
          </MarkerLayer>
        )}
      </View>
    </Docked>
  );
}

function RisingIcon({ tab, place, index }: { tab: Tab; place: SharedValue<number>; index: number }) {
  const c = useColours();
  const near = useNear(place, index);
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: -3 * near.value }] }));
  return <Animated.View style={rise}><BlendIcon tab={tab} from={c.muted} to={c.accent} near={near} /></Animated.View>;
}

// ---------------------------------------------------------------------------------------------------------------
// 3. glass: a translucent capsule with a lighter pill. Real glass on iOS 26 and later, a solid bar everywhere else.
// ---------------------------------------------------------------------------------------------------------------

const hasGlass = Platform.OS === 'ios' && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/** On until the setting is known, so nobody who turned glass off sees it flash. */
function useSolidOnly() {
  const [solid, setSolid] = useState(true);
  useEffect(() => {
    if (!hasGlass) return;
    let live = true;
    AccessibilityInfo.isReduceTransparencyEnabled().then((on) => live && setSolid(on));
    const sub = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setSolid);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return solid;
}

function Glass({ tabs, active, insets }: LookProps) {
  const c = useColours();
  const dark = useColorScheme() === 'dark';
  const solid = useSolidOnly();
  const place = useMarker(active);
  const { boxes, measure } = useBoxes(tabs.length);
  const xs = boxes.map((box) => box.x);
  const widths = boxes.map((box) => box.width);
  const pill = useAnimatedStyle(() => ({ width: at(widths, place.value), transform: [{ translateX: at(xs, place.value) }] }));
  const radius = roundness(boxes);
  const round = { borderRadius: radius + 4 };
  const lighter = dark ? c.line : c.surface;
  return (
    <Floating insets={insets}>
      <View style={[round, styles.shadow]}>
        {solid
          ? <View style={[StyleSheet.absoluteFill, round, styles.rim, { backgroundColor: c.sunk, borderColor: c.line }]} />
          : <GlassView style={[StyleSheet.absoluteFill, round]} />}
        <View role="tablist" style={[styles.row, styles.capsule]}>
          {/* The pill lies under the tabs, and the same ink can be read on it and beside it. */}
          {active >= 0 && boxes[0] && (
            <MarkerLayer>
              <Animated.View
                style={[styles.corner, styles.rim,
                  { top: boxes[0].y, height: boxes[0].height, borderRadius: radius, borderColor: c.line, backgroundColor: solid ? lighter : `${lighter}b3` },
                  pill]}
              />
            </MarkerLayer>
          )}
          {tabs.map((tab, i) => (
            <TabButton key={tab.name} tab={tab} onLayout={measure(i)}>
              <Face tab={tab} color={c.ink} active={tab.focused} />
            </TabButton>
          ))}
        </View>
      </View>
    </Floating>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 4. center-action: a round button between the places. It turns into a cross while three actions fan out.
//    Both platforms advise against an action in a bar of places. A button on the screen is the better default.
// ---------------------------------------------------------------------------------------------------------------

const ACTION = 56;
const RAISE = 20;
const SIDE = I18nManager.isRTL ? -1 : 1;
const FAN = [{ x: -100 * SIDE, y: -62 }, { x: 0, y: -112 }, { x: 100 * SIDE, y: -62 }];

function CenterAction({ tabs, active, insets, actions, label }: LookProps & { actions: BarAction[]; label: string }) {
  const c = useColours();
  const still = useReduceMotion();
  const [open, setOpen] = useState(false);
  const [drawn, setDrawn] = useState(false);
  const button = useRef<ComponentRef<typeof View>>(null);
  const turn = useSharedValue(0);
  const half = Math.ceil(tabs.length / 2);

  const show = () => {
    setDrawn(true);
    setOpen(true);
  };
  const close = (returnFocus = false) => {
    setOpen(false);
    if (!returnFocus || !button.current) return;
    if (Platform.OS === 'web') button.current.focus();
    else AccessibilityInfo.sendAccessibilityEvent(button.current, 'focus');
  };

  // Opening another place closes the fan, also when a link did it.
  const [seen, setSeen] = useState(active);
  if (seen !== active) {
    setSeen(active);
    setOpen(false);
  }
  useEffect(() => {
    turn.value = withTiming(Number(open), { duration: still ? 0 : open ? 220 : 160 }, (done) => {
      // Cut off by a second press, this does not count as done, and the actions stay.
      if (done && !open) scheduleOnRN(setDrawn, false);
    });
  }, [open, still, turn]);

  const closeNow = useRef(close);
  useEffect(() => {
    closeNow.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      closeNow.current(true);
      return true;
    });
    const key = (event: KeyboardEvent) => event.key === 'Escape' && closeNow.current(true);
    if (Platform.OS === 'web') document.addEventListener('keydown', key);
    return () => {
      back.remove();
      if (Platform.OS === 'web') document.removeEventListener('keydown', key);
    };
  }, [open]);

  const shade = useAnimatedStyle(() => ({ opacity: turn.value * 0.32 }));
  const cross = useAnimatedStyle(() => ({ transform: [{ rotate: `${45 * turn.value}deg` }] }));
  const pressTab = (tab: Tab) => {
    close();
    tab.press();
  };
  const place = (tab: Tab) => (
    <TabButton key={tab.name} tab={{ ...tab, press: () => pressTab(tab) }}>
      <TintedIcon tab={tab} />
      <Label tab={tab} color={tab.focused ? c.accent : c.muted} />
    </TabButton>
  );

  return (
    <>
      {drawn && (
        <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]}>
          {/* For fingers only. With a screen reader the round button, Back or the escape gesture closes it. */}
          <Pressable aria-hidden accessible={false} focusable={false} tabIndex={-1} onPress={() => close()} style={StyleSheet.absoluteFill} />
        </Animated.View>
      )}
      <View style={[styles.raised, { marginTop: -RAISE }]} onAccessibilityEscape={open ? () => close(true) : undefined}>
        <Docked insets={insets} style={[styles.topLine, { backgroundColor: c.surface, borderColor: c.line, marginTop: RAISE }]}>
          <View role="tablist" style={styles.row}>
            <View style={styles.side}>{tabs.slice(0, half).map(place)}</View>
            <View style={{ width: ACTION + 8 }} />
            <View style={styles.side}>{tabs.slice(half).map(place)}</View>
          </View>
        </Docked>
        <View style={styles.actionSpot}>
          {actions.length > 0 && (
            <Pressable
              ref={button}
              role="button"
              aria-label={label}
              aria-expanded={open}
              onPress={() => (open ? close() : show())}
              style={({ pressed }) => [styles.action, { backgroundColor: c.accent, borderColor: c.surface }, pressed && styles.pressed]}>
              <Animated.View style={cross}>
                <View style={[styles.stroke, { backgroundColor: c.onAccent }]} />
                <View style={[styles.stroke, styles.upright, { backgroundColor: c.onAccent }]} />
              </Animated.View>
            </Pressable>
          )}
        </View>
      </View>
      {drawn && (
        <View
          style={[styles.fan, { bottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }]}
          onAccessibilityEscape={() => close(true)}>
          {actions.slice(0, 3).map((action, i, all) => (
            <FanItem
              key={action.label}
              action={action}
              index={i}
              spot={(all.length === 1 ? FAN[1] : all.length === 2 ? FAN[i * 2] : FAN[i]) ?? { x: 0, y: 0 }}
              open={open}
              onPress={() => {
                close(true);
                action.onPress();
              }}
            />
          ))}
        </View>
      )}
    </>
  );
}

function TintedIcon({ tab }: { tab: Tab }) {
  const c = useColours();
  const on = useOn(tab.focused);
  const tint = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ scaleX: 0.6 + 0.4 * on.value }] }));
  return (
    <View>
      <Animated.View style={[styles.tint, { backgroundColor: c.sunk }, tint]} />
      <BlendIcon tab={tab} from={c.muted} to={c.accent} near={on} />
    </View>
  );
}

function FanItem({ action, index, spot, open, onPress }: {
  action: BarAction; index: number; spot: { x: number; y: number }; open: boolean; onPress: () => void;
}) {
  const c = useColours();
  const still = useReduceMotion();
  const out = useSharedValue(0);
  useEffect(() => {
    if (still) out.value = Number(open);
    else if (open) out.value = withDelay(index * 60, withSpring(1, { duration: 260, dampingRatio: 0.7 }));
    else out.value = withTiming(0, { duration: 140 });
  }, [open, still, index, out]);
  const fly = useAnimatedStyle(() => ({
    opacity: Math.min(1, out.value * 1.6),
    transform: [{ translateX: spot.x * out.value }, { translateY: spot.y * out.value }, { scale: 0.4 + 0.6 * out.value }],
  }));
  return (
    <Animated.View style={[styles.fanItem, { pointerEvents: open ? 'auto' : 'none' }, fly]}>
      <Pressable role="button" aria-label={action.label} onPress={onPress} style={({ pressed }) => [styles.fanButton, pressed && styles.pressed]}>
        <View style={[styles.fanCircle, styles.shadow, { backgroundColor: c.surface }]}>
          {action.icon({ focused: false, color: c.accent, size: ICON })}
        </View>
        <Text numberOfLines={1} maxFontSizeMultiplier={1.5} style={[styles.fanLabel, { color: c.ink, backgroundColor: c.surface }]}>
          {action.label}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 5. label-reveal: the active icon opens into a pill and uncovers its label. The only look that hides labels, and
//    the only one where the other tabs move. Use it when every icon is known without its word.
// ---------------------------------------------------------------------------------------------------------------

function LabelReveal({ tabs, insets }: LookProps) {
  const c = useColours();
  const [row, setRow] = useState(0);
  // What is left for the word when every tab keeps its 48.
  const room = Math.max(0, row - tabs.length * 48 - 16);
  return (
    <Docked insets={insets} style={[styles.topLine, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View role="tablist" onLayout={(event) => setRow(event.nativeEvent.layout.width)} style={[styles.row, styles.spread]}>
        {tabs.map((tab) => <RevealTab key={tab.name} tab={tab} room={room} />)}
      </View>
    </Docked>
  );
}

function RevealTab({ tab, room }: { tab: Tab; room: number }) {
  const c = useColours();
  const on = useOn(tab.focused, 240);
  const [word, setWord] = useState(0);
  const width = Math.min(word, room);
  const pill = useAnimatedStyle(() => ({ opacity: on.value }));
  const cover = useAnimatedStyle(() => ({ width: width * on.value }));
  return (
    <TabButton tab={tab} style={styles.reveal}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.capsuleShape, { backgroundColor: c.sunk }, pill]} />
      <BlendIcon tab={tab} from={c.muted} to={c.accent} near={on} />
      {/* The word keeps its full width and only its cover moves, so the letters stand still. */}
      <Animated.View style={[styles.cover, cover]}>
        <View style={{ width }}>
          <Text numberOfLines={1} maxFontSizeMultiplier={1.5} style={[styles.word, { color: c.accent }]}>{tab.label}</Text>
        </View>
      </Animated.View>
      {/* Measures the whole word, out of sight. */}
      <View aria-hidden style={styles.ruler}>
        <View style={styles.rulerRoom}><Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.5}
          onLayout={(event) => setWord(Math.ceil(event.nativeEvent.layout.width) + 1)}
          style={styles.word}>
          {tab.label}
        </Text></View>
      </View>
    </TabButton>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 6. curved-notch: the active icon stands in a raised circle, in a dip of the bar. Both travel as one.
// ---------------------------------------------------------------------------------------------------------------

const LIFT = 26;
const CIRCLE = 46;
const DIP = { half: 46, depth: 30 };

function CurvedNotch({ tabs, active, insets }: LookProps) {
  const c = useColours();
  const place = useMarker(active, 210);
  const { boxes, measure } = useBoxes(tabs.length);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const onLayout = useReportHeight();
  const centres = boxes.map((box) => insets.left + box.x + box.width / 2);
  const { width, height } = size;
  // The shape is twice as wide as the bar with the dip in its middle, so sliding it is all the drawing there is.
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: at(centres, place.value) - width }] }));
  const ride = useAnimatedStyle(() => {
    const between = Math.abs(place.value - Math.round(place.value)) * 2;
    return { transform: [{ translateX: at(centres, place.value) - CIRCLE / 2 }, { translateY: -4 * between }] };
  });
  const { half, depth } = DIP;
  const dip = active < 0 ? '' : `H${width - half} C${width - half + 18} ${LIFT} ${width - 30} ${LIFT + depth} ${width} ${LIFT + depth} `
    + `C${width + 30} ${LIFT + depth} ${width + half - 18} ${LIFT} ${width + half} ${LIFT} `;
  return (
    <View
      style={styles.over}
      onLayout={(event) => {
        onLayout(event);
        setSize({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height });
      }}>
      {boxes.length > 0 && width > 0 && (
        <MarkerLayer>
          <View style={[StyleSheet.absoluteFill, styles.clip]}>
            <Animated.View style={[styles.corner, slide]}>
              <Svg width={width * 2} height={height}>
                <Path d={`M0 ${LIFT} ${dip}H${width * 2} V${height} H0 Z`} fill={c.solid} />
              </Svg>
            </Animated.View>
          </View>
          {active >= 0 && (
            <Animated.View style={[styles.corner, styles.circle, { backgroundColor: c.accent }, ride]}>
              {tabs.map((tab, i) => <CircleIcon key={tab.name} tab={tab} place={place} index={i} />)}
            </Animated.View>
          )}
        </MarkerLayer>
      )}
      <View style={{ paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }}>
        <View role="tablist" style={[styles.row, styles.notchRow]}>
          {tabs.map((tab, i) => (
            <TabButton key={tab.name} tab={tab} reach={tab.focused ? LIFT : 0} onLayout={measure(i)}>
              <SeatedIcon tab={tab} place={place} index={i} />
              <Label tab={tab} color={c.onSolid} />
            </TabButton>
          ))}
        </View>
      </View>
    </View>
  );
}

/** Each icon is in one of two seats: in the bar, or in the circle once the circle is nearer to it than to any other. */
function SeatedIcon({ tab, place, index }: { tab: Tab; place: SharedValue<number>; index: number }) {
  const c = useColours();
  const seat = useAnimatedStyle(() => {
    const away = Math.abs(place.value - index);
    return { opacity: Math.min(1, Math.max(0, (away - 0.4) * 5)) };
  });
  return <Animated.View style={seat}><IconBox tab={tab}>{tab.icon({ focused: false, color: c.onSolid, size: ICON })}</IconBox></Animated.View>;
}

function CircleIcon({ tab, place, index }: { tab: Tab; place: SharedValue<number>; index: number }) {
  const c = useColours();
  const seat = useAnimatedStyle(() => ({ opacity: Math.round(place.value) === index ? 1 : 0 }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.middle, styles.reading, seat]}>
      <IconBox tab={tab}>{tab.icon({ focused: true, color: c.onAccent, size: ICON })}</IconBox>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 7. glow: a dark bar in both themes, a line of light on its edge and a beam under it. One colour for each tab.
//    It suits games and music. It is loud anywhere else.
// ---------------------------------------------------------------------------------------------------------------

const NIGHT = { back: '#0c1218', line: '#26313b', text: '#b4c0ca' };
const LIGHTS = ['#5ad7ff', '#b79bff', '#6fe3a1', '#f0e65a', '#8fb4ff'];
const LAMP = 64;

function Glow({ tabs, active, insets }: LookProps) {
  const place = useMarker(active);
  const { boxes, measure } = useBoxes(tabs.length);
  const centres = boxes.map((box) => box.x + box.width / 2);
  const height = boxes[0]?.height ?? 0;
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: at(centres, place.value) - LAMP / 2 }] }));
  return (
    <Docked insets={insets} style={[styles.topLine, { backgroundColor: NIGHT.back, borderColor: NIGHT.line }]}>
      <View role="tablist" style={styles.row}>
        {active >= 0 && boxes.length > 0 && (
          <MarkerLayer>
            <Animated.View style={[styles.corner, move]}>
              {tabs.map((tab, i) => <Lamp key={tab.name} color={lightOf(i)} place={place} index={i} height={height} />)}
            </Animated.View>
          </MarkerLayer>
        )}
        {tabs.map((tab, i) => (
          <TabButton key={tab.name} tab={tab} onLayout={measure(i)}>
            <LitIcon tab={tab} place={place} index={i} />
            <Label tab={tab} color={tab.focused ? lightOf(i) : NIGHT.text} />
          </TabButton>
        ))}
      </View>
    </Docked>
  );
}

const lightOf = (index: number) => LIGHTS[index % LIGHTS.length] ?? '#5ad7ff';

/** All lamps hang in the same place. The nearest one shines, so the colour changes on the way. */
function Lamp({ color, place, index, height }: { color: string; place: SharedValue<number>; index: number; height: number }) {
  const id = useId();
  const near = useNear(place, index);
  const shine = useAnimatedStyle(() => ({ opacity: Math.sqrt(near.value) }));
  return (
    <Animated.View style={[styles.corner, shine]}>
      <Svg width={LAMP} height={height}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity={0.42} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </LinearGradient>
        </Defs>
        <Path d={`M16 0 H${LAMP - 16} L${LAMP} ${height} H0 Z`} fill={`url(#${id})`} />
      </Svg>
      <View style={[styles.corner, styles.tube, { backgroundColor: color, boxShadow: `0 0 10px 1px ${color}` }]} />
    </Animated.View>
  );
}

function LitIcon({ tab, place, index }: { tab: Tab; place: SharedValue<number>; index: number }) {
  const near = useNear(place, index);
  return <BlendIcon tab={tab} from={NIGHT.text} to={lightOf(index)} near={near} />;
}

// ---------------------------------------------------------------------------------------------------------------
// 8. bounce: the icon gains colour, tilts, jumps, and settles a little larger. Nothing travels.
// ---------------------------------------------------------------------------------------------------------------

function Bounce({ tabs, insets }: LookProps) {
  const c = useColours();
  return (
    <Docked insets={insets} style={{ backgroundColor: c.surface, borderTopWidth: 2, borderColor: c.ink }}>
      <View role="tablist" style={styles.row}>
        {tabs.map((tab) => (
          <TabButton key={tab.name} tab={tab}>
            <JumpingIcon tab={tab} />
            <Label tab={tab} color={tab.focused ? c.ink : c.muted} />
          </TabButton>
        ))}
      </View>
    </Docked>
  );
}

function JumpingIcon({ tab }: { tab: Tab }) {
  const c = useColours();
  const still = useReduceMotion();
  const { focused } = tab;
  const on = useOn(focused, 120);
  const size = useSharedValue(focused ? 1.2 : 1);
  const lift = useSharedValue(0);
  const tilt = useSharedValue(0);
  const was = useRef(focused);
  useEffect(() => {
    const changed = was.current !== focused;
    was.current = focused;
    const rest = focused ? 1.2 : 1;
    if (still || !changed || !focused) {
      size.value = still ? rest : withTiming(rest, { duration: 140 });
      lift.value = still ? 0 : withTiming(0, { duration: 140 });
      tilt.value = still ? 0 : withTiming(0, { duration: 140 });
      return;
    }
    const land = { duration: 260, dampingRatio: 0.55 };
    size.value = withSequence(withTiming(1.36, { duration: 130 }), withSpring(rest, land));
    lift.value = withSequence(withTiming(-12, { duration: 130, easing: Easing.out(Easing.quad) }), withSpring(0, land));
    tilt.value = withSequence(withTiming(-14, { duration: 130 }), withSpring(0, land));
  }, [focused, still, size, lift, tilt]);
  const jump = useAnimatedStyle(() => ({
    transform: [{ translateY: lift.value }, { rotate: `${tilt.value}deg` }, { scale: size.value }],
  }));
  return <Animated.View style={jump}><BlendIcon tab={tab} from={c.muted} to={c.accent} near={on} /></Animated.View>;
}

// ---------------------------------------------------------------------------------------------------------------
// 9. badge: a plain bar where the news speaks. The count pops when it changes, a dot pulses three times and rests.
// ---------------------------------------------------------------------------------------------------------------

function BadgeBar({ tabs, active, insets, onSeen }: LookProps & { onSeen?: (routeName: string) => void }) {
  const c = useColours();
  const open = tabs[active];
  const name = open?.name;
  const news = open?.badge ?? open?.status;
  const tell = useRef(onSeen);
  useEffect(() => {
    tell.current = onSeen;
  });
  useEffect(() => {
    if (name && news) tell.current?.(name);
  }, [name, news]);
  return (
    <Docked insets={insets} style={[styles.topLine, { backgroundColor: c.surface, borderColor: c.line }]}>
      <View role="tablist" style={styles.row}>
        {tabs.map((tab) => <NewsTab key={tab.name} tab={tab} />)}
      </View>
    </Docked>
  );
}

function NewsTab({ tab }: { tab: Tab }) {
  const c = useColours();
  const on = useOn(tab.focused);
  const mark = useAnimatedStyle(() => ({ opacity: on.value, transform: [{ scaleX: on.value }] }));
  return (
    <TabButton tab={tab}>
      <Animated.View style={[styles.mark, { backgroundColor: c.accent }, mark]} />
      <View>
        <BlendIcon tab={tab} from={c.muted} to={c.accent} near={on} />
        {tab.status && !tab.badge && <StatusDot words={tab.status} />}
      </View>
      <Label tab={tab} color={tab.focused ? c.accent : c.muted} />
    </TabButton>
  );
}

/** Three pulses for each new message, then it rests. The words are in the name of the tab. */
function StatusDot({ words }: { words: string }) {
  const c = useColours();
  const still = useReduceMotion();
  const wave = useSharedValue(1);
  useEffect(() => {
    if (still) {
      wave.value = 1;
      return;
    }
    wave.value = 0;
    wave.value = withRepeat(withTiming(1, { duration: 750, easing: Easing.out(Easing.quad) }), 3);
  }, [words, still, wave]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - wave.value), transform: [{ scale: 1 + 1.4 * wave.value }] }));
  return (
    <View style={styles.status}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.capsuleShape, { backgroundColor: c.accent }, ring]} />
      <View style={[styles.statusDot, { backgroundColor: c.accent, borderColor: c.surface }]} />
    </View>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// 10. morph: a blob behind the icon stretches flat on its way and is round again when it arrives.
// ---------------------------------------------------------------------------------------------------------------

const BLOB = 40;

function Morph({ tabs, active, insets }: LookProps) {
  const c = useColours();
  const lead = useMarker(active, 160);
  const trail = useMarker(active, 270);
  const { boxes, measure } = useBoxes(tabs.length);
  const centres = boxes.map((box) => box.x + box.width / 2);
  const middle = (boxes[0]?.y ?? 0) + TOP + ICON / 2;
  const rect = useDerivedValue(() => {
    const a = at(centres, lead.value);
    const b = at(centres, trail.value);
    const pull = Math.min(Math.abs(a - b), 44);
    const width = BLOB + 4 + pull;
    const height = BLOB - pull * 0.36;
    return { x: (a + b) / 2 - width / 2, y: middle - height / 2, width, height };
  });
  return (
    <Floating insets={insets}>
      <View role="tablist" style={[styles.row, styles.soft, styles.shadow, { backgroundColor: c.surface }]}>
        {tabs.map((tab, i) => (
          <TabButton key={tab.name} tab={tab} onLayout={measure(i)}>
            <Face tab={tab} color={c.ink} active={tab.focused} />
          </TabButton>
        ))}
        {active >= 0 && boxes.length > 0 && (
          <MarkerWindow tabs={tabs} boxes={boxes} rect={rect} back={c.accent} color={c.onAccent} radius={BLOB} />
        )}
      </View>
    </Floating>
  );
}

const styles = StyleSheet.create({
  // Shared
  row: { flexDirection: 'row' },
  fill: { flex: 1 },
  tab: { minWidth: 48, minHeight: 56, paddingTop: TOP, paddingBottom: 6, alignItems: 'center' },
  pressed: { opacity: 0.7 },
  icon: { width: ICON, height: ICON },
  label: { marginTop: GAP - 2, paddingHorizontal: 2, maxWidth: '100%', fontSize: 12, textAlign: 'center' },
  count: { position: 'absolute', top: -6, left: 13, minWidth: 18, minHeight: 18, paddingHorizontal: 4, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center' },
  countText: { fontSize: 11, fontWeight: '700' },
  marker: { direction: 'ltr', pointerEvents: 'none' },
  /** Back to the app's own direction inside a marker, for the side of the count. */
  reading: { direction: I18nManager.isRTL ? 'rtl' : 'ltr' },
  corner: { position: 'absolute', left: 0, top: 0 },
  window: { position: 'absolute', left: 0, top: 0, overflow: 'hidden' },
  clip: { overflow: 'hidden' },
  middle: { alignItems: 'center', justifyContent: 'center' },
  dockedRow: { width: '100%', maxWidth: 600, alignSelf: 'center' },
  over: { position: 'absolute', left: 0, right: 0, bottom: 0, pointerEvents: 'box-none' },
  floatingRow: { width: '100%', maxWidth: 480, alignSelf: 'center' },
  topLine: { borderTopWidth: StyleSheet.hairlineWidth },
  capsule: { padding: 4 },
  capsuleShape: { borderRadius: 999 },
  shadow: { boxShadow: '0 4px 16px rgba(0, 0, 0, 0.18)' },
  rim: { borderWidth: 1 },
  // sliding-dot
  dot: { top: TOP + ICON + 1, height: DOT, borderRadius: DOT / 2 },
  // center-action
  raised: { pointerEvents: 'box-none' },
  side: { flex: 1, flexDirection: 'row' },
  shade: { backgroundColor: '#000000' },
  actionSpot: { position: 'absolute', left: 0, right: 0, top: 0, alignItems: 'center', pointerEvents: 'box-none' },
  action: { width: ACTION, height: ACTION, borderRadius: ACTION / 2, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  stroke: { width: 20, height: 2.5, borderRadius: 2 },
  upright: { position: 'absolute', transform: [{ rotate: '90deg' }] },
  tint: { position: 'absolute', left: -16, right: -16, top: -4, bottom: -4, borderRadius: 16 },
  fan: { position: 'absolute', left: 0, right: 0, height: 210, alignItems: 'center', justifyContent: 'flex-end', pointerEvents: 'box-none' },
  fanItem: { position: 'absolute', bottom: 0, width: 96 },
  fanButton: { alignItems: 'center', gap: 4 },
  fanCircle: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  fanLabel: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden', fontSize: 13, fontWeight: '600' },
  // label-reveal
  spread: { justifyContent: 'space-between', paddingHorizontal: 8, paddingVertical: 6 },
  reveal: { flexDirection: 'row', minHeight: 48, paddingTop: 0, paddingBottom: 0, paddingHorizontal: 12 },
  cover: { overflow: 'hidden', alignItems: 'flex-start' },
  word: { paddingHorizontal: 6, fontSize: 14, fontWeight: '700' },
  ruler: { position: 'absolute', width: 0, height: 0, overflow: 'hidden' },
  rulerRoom: { width: 600, alignItems: 'flex-start' },
  // curved-notch
  notchRow: { paddingTop: LIFT, paddingHorizontal: 12, pointerEvents: 'box-none' },
  circle: { top: LIFT + DIP.depth - 7 - CIRCLE, width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2 },
  // glow
  tube: { left: 16, top: -1, width: LAMP - 32, height: 3, borderRadius: 2 },
  // badge
  mark: { position: 'absolute', top: 0, width: 28, height: 3, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
  status: { position: 'absolute', top: -3, right: -5, width: 12, height: 12 },
  statusDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  // morph
  soft: { padding: 6, borderRadius: 28 },
});
