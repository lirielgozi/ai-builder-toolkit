// week-strip: one week of days that opens into the whole month, and folds back to the week of the chosen day.
//
// The other weeks close like blinds and the kept week is never redrawn, so the eye does not lose it. The Month button
// does the same as the drag. Two small parts often stand beside it: FaceRow, for who is coming, and ReminderBell.
//
//   const [day, setDay] = useState(() => dayOf(new Date()));
//   <WeekStrip chosen={day} onChoose={setDay} marks={{ '2027-03-04': 2 }} empty={<Text>Nothing on this day.</Text>}>
//     <SessionList day={day} />
//   </WeekStrip>
//
// Put it edge to edge and outside any ScrollView. A list below it goes inside, as in the example, and scrolls alone.
// Needs GestureHandlerRootView above it. Expo Router already puts one there.
import { memo, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import {
  AccessibilityInfo, AppState, Image, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View,
  type ImageSourcePropType,
} from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  Easing, FadeIn, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useCalendars, useLocales } from 'expo-localization';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { AppButton, useColours, useReduceMotion } from './shared';

// --- Dates ---
// A day is the text '2027-03-04' and never a moment in time. Counting is done on whole days in UTC, where each day has
// 24 hours, so a clock change cannot skip or repeat one. Only "today" is read from the phone's own clock and place.

/** 'YYYY-MM-DD'. It sorts and compares as plain text. */
export type Day = string;

/** The calendar day a moment falls on where the phone is. Not toISOString(), which gives the day in London. */
export function dayOf(moment: Date): Day {
  return toDay(Date.UTC(moment.getFullYear(), moment.getMonth(), moment.getDate()));
}
const toDay = (utc: number): Day => new Date(utc).toISOString().slice(0, 10);
const toUtc = (day: Day) => Date.parse(`${day}T00:00:00Z`);

export const addDays = (day: Day, count: number): Day => toDay(toUtc(day) + count * 86_400_000);
export const monthOf = (day: Day): Day => `${day.slice(0, 7)}-01`;
/** Takes the first day of a month, so there is no 31st that could spill over. */
export function addMonths(month: Day, count: number): Day {
  const date = new Date(toUtc(month));
  return toDay(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + count, 1));
}
/** `first` is the day a week starts on: 0 for Sunday, 1 for Monday, 6 for Saturday. */
export function weekOf(day: Day, first: number): Day {
  return addDays(day, -((new Date(toUtc(day)).getUTCDay() - first + 7) % 7));
}
/** The first day of each week that touches the month: four, five or six of them. */
export function weeksOf(month: Day, first: number): Day[] {
  const end = addMonths(month, 1);
  const weeks: Day[] = [];
  for (let week = weekOf(month, first); week < end; week = addDays(week, 7)) weeks.push(week);
  return weeks;
}

// Used when the app names its own language, and on the web. Other regions start on Monday.
const SUNDAY = 'AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW';
const SATURDAY = 'AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY';
const REGION: Record<string, string> = {
  am: 'ET', ar: 'EG', bn: 'BD', en: 'US', fa: 'IR', fil: 'PH', he: 'IL', hi: 'IN', id: 'ID', ja: 'JP', ko: 'KR', pt: 'BR', ta: 'IN', th: 'TH', ur: 'PK',
};

export function firstDayFor(locale: string): number {
  const region = /-([A-Z]{2})\b/.exec(locale)?.[1] ?? REGION[locale.split('-')[0] ?? ''];
  if (!region) return 1;
  if (region === 'MV') return 5;
  return SUNDAY.includes(region) ? 0 : SATURDAY.includes(region) ? 6 : 1;
}
export const isRtl = (locale: string) => /^(ar|dv|fa|he|iw|ps|sd|ug|ur|yi)\b/.test(locale);
// --- End of dates ---

/** Today, also when the app stays open past midnight or comes back the next morning. */
function useToday(): Day {
  const [today, setToday] = useState(() => dayOf(new Date()));
  useEffect(() => {
    const look = () => setToday(dayOf(new Date()));
    const now = new Date();
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timer = setTimeout(look, midnight.getTime() - now.getTime() + 1000);
    const sub = AppState.addEventListener('change', (state) => state === 'active' && look());
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, [today]);
  return today;
}

/** All words are here. Month and day names come from the locale. */
const WORDS = {
  month: 'Month', week: 'Week', today: 'Today',
  showMonth: 'Show the whole month', showWeek: 'Show one week',
  previousWeek: 'Previous week', nextWeek: 'Next week', previousMonth: 'Previous month', nextMonth: 'Next month',
  /** Follows the date when a day is read out. Use the plural rules of your language. */
  marks: (count: number) => (count === 1 ? '1 item' : `${count} items`),
};

const FOLD = 300;
const EASE = Easing.inOut(Easing.cubic);

type Props = {
  chosen: Day;
  onChoose: (day: Day) => void;
  /** How many things each day has. A day that is missing here, or 0, gets no dot. */
  marks?: Record<Day, number>;
  /** The language the app is shown in, such as 'he' or 'en-GB'. It decides names, direction and the first weekday. */
  locale?: string;
  /** 0 for Sunday, 1 for Monday, 6 for Saturday, when people can choose it in your app. */
  firstDay?: number;
  words?: Partial<typeof WORDS>;
  /** What the chosen day holds. */
  children?: ReactNode;
  /** Shown instead when the chosen day has nothing. Say so, and offer the next step. */
  empty?: ReactNode;
};

type Showing = {
  open: boolean;
  /** The month whose weeks are drawn. While folded, all but one of them have no height. */
  month: Day;
  /** The week that stays when folded. */
  week: Day;
  /** Goes up when other dates replace the ones on screen, so that they fade in. */
  turn: number;
};

export function WeekStrip({ chosen, onChoose, marks = {}, locale, firstDay, words, children, empty }: Props) {
  const c = useColours();
  const still = useReduceMotion();
  const today = useToday();
  const say = { ...WORDS, ...words };
  const [phone] = useLocales();
  const [calendar] = useCalendars();
  const tag = locale ?? phone.languageTag;
  // Without a locale the person's own setting counts. The phone calls Sunday 1. Browsers do not say, so ask the table.
  const setting = locale || Platform.OS === 'web' || !calendar.firstWeekday ? firstDayFor(tag) : calendar.firstWeekday - 1;
  const first = firstDay ?? setting;
  const rtl = isRtl(tag);
  const names = useMemo(() => makeNames(tag), [tag]);

  const [view, setView] = useState<Showing>(() => ({ open: false, month: monthOf(chosen), week: weekOf(chosen, first), turn: 0 }));
  const progress = useSharedValue(0); // 0 is the week, 1 is the month
  const from = useSharedValue(0);
  const todayButton = useRef<ComponentRef<typeof View>>(null);
  const focusToday = useRef(false);
  const dragging = useRef(false);

  const weeks = weeksOf(view.month, first);
  const chosenWeek = weekOf(chosen, first);
  const kept = view.open && weeks.includes(chosenWeek) ? chosenWeek : weekOf(view.week, first);
  const shown = view.open ? weeks : [kept];

  /** The month to draw around a week. A week in two months goes with the chosen day, or with its middle. */
  const monthAround = (week: Day) => monthOf(week === chosenWeek ? chosen : addDays(week, 3));

  // The chosen day was changed from outside, or the week starts on another day now: go there.
  const [seen, setSeen] = useState({ chosen, first });
  if (seen.chosen !== chosen || seen.first !== first) {
    setSeen({ chosen, first });
    if (!shown.includes(chosenWeek)) setView({ ...view, month: monthOf(chosen), week: chosenWeek, turn: view.turn + 1 });
  }

  /** Before opening, the right month is put around the week. Before folding, the chosen week is brought into view. */
  const prepare = (toOpen: boolean) => setView((now) => {
    if (toOpen) return now.open ? now : { ...now, month: monthAround(now.week) };
    if (!now.open || weeks.includes(chosenWeek)) return now;
    return { ...now, month: monthOf(chosen), week: chosenWeek, turn: now.turn + 1 };
  });
  /** It starts from where the fold is now, so a press or a drag in the middle simply turns it around. */
  const settle = (open: boolean) => {
    prepare(open);
    setView((now) => (now.open === open ? now : { ...now, open, week: open ? now.week : chosenWeek }));
    progress.value = still ? Number(open) : withTiming(Number(open), { duration: FOLD, easing: EASE });
  };
  const move = (step: 1 | -1) => setView((now) => {
    if (now.open) return { ...now, month: addMonths(now.month, step), turn: now.turn + 1 };
    const week = addDays(kept, step * 7);
    return { ...now, week, month: monthAround(week), turn: now.turn + 1 };
  });
  const goToday = () => {
    focusToday.current = true;
    setView((now) => ({ ...now, month: monthOf(today), week: weekOf(today, first), turn: now.turn + 1 }));
    onChoose(today);
  };

  // The Today button is gone after its press, so focus moves on to the day itself.
  useEffect(() => {
    if (!focusToday.current) return;
    focusToday.current = false;
    // After the fade. Something that is still coming in cannot take focus.
    const timer = setTimeout(() => {
      if (!todayButton.current) return;
      if (Platform.OS === 'web') todayButton.current.focus();
      else AccessibilityInfo.sendAccessibilityEvent(todayButton.current, 'focus');
    }, 220);
    return () => clearTimeout(timer);
  }, [view.turn]);

  const title = view.open ? names.month(view.month) : names.span(kept, addDays(kept, 6));
  const spokenTitle = useRef(title);
  useEffect(() => {
    if (spokenTitle.current === title) return;
    spokenTitle.current = title;
    // Android and the web read the live region below.
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(title);
  }, [title]);

  // The numbers grow to twice their size. More does not fit in a seventh of a phone, and the full date below grows on.
  const scale = Math.min(useWindowDimensions().fontScale, 2);
  const height = Math.round(28 + 24 * scale);
  const travel = Math.max(1, weeks.length - 1) * height;

  // Looked at once things are still, because during a fold the two heights arrive one after the other.
  const [cramped, setCramped] = useState(false);
  const room = useRef({ frame: 0, content: 0 });
  const looking = useRef<ReturnType<typeof setTimeout>>(undefined);
  const measure = (part: Partial<typeof room.current>) => {
    Object.assign(room.current, part);
    clearTimeout(looking.current);
    looking.current = setTimeout(() => {
      if (!dragging.current) setCramped(room.current.content > room.current.frame + 1);
    }, 120);
  };
  useEffect(() => () => clearTimeout(looking.current), []);

  const startDrag = () => {
    dragging.current = true;
    prepare(!view.open);
  };
  // A browser still sends a click to the day under the finger. Let it pass first.
  const endDrag = (open: boolean) => {
    setTimeout(() => {
      dragging.current = false;
      measure({});
    }, 50);
    settle(open);
  };
  const choose = (day: Day) => {
    if (!dragging.current) onChoose(day);
  };

  const drag = usePanGesture({
    enabled: !cramped, // then a drag scrolls, and the button folds
    activeOffsetY: [-12, 12],
    failOffsetX: [-24, 24],
    onActivate: () => {
      'worklet';
      from.value = progress.value;
      scheduleOnRN(startDrag);
    },
    onUpdate: (event) => {
      'worklet';
      progress.value = Math.min(1, Math.max(0, from.value + event.translationY / travel));
    },
    onDeactivate: (event) => {
      'worklet';
      const flick = Math.abs(event.velocityY) > 500;
      scheduleOnRN(endDrag, event.canceled ? view.open : flick ? event.velocityY > 0 : progress.value > 0.5);
    },
  });

  const holdsDay = children != null || empty != null;
  return (
    <View style={[holdsDay ? styles.fill : styles.shrink, { direction: rtl ? 'rtl' : 'ltr' }]}>
      <GestureDetector gesture={drag}>
        <View style={[styles.calendar, { backgroundColor: c.surface, borderBottomColor: c.line }]}>
          <View style={styles.bar}>
            <Arrow back rtl={rtl} label={view.open ? say.previousMonth : say.previousWeek} onPress={() => move(-1)} />
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[styles.title, { color: c.ink }]}>{title}</Text>
            <Arrow rtl={rtl} label={view.open ? say.nextMonth : say.nextWeek} onPress={() => move(1)} />
          </View>

          <View style={styles.tools}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={view.open ? say.showWeek : say.showMonth}
              onPress={() => settle(!view.open)}
              style={({ pressed }) => [styles.toggle, pressed && styles.pressed]}>
              <Text style={[styles.toggleText, { color: c.accent }]}>{view.open ? say.week : say.month}</Text>
              <Icon ios={view.open ? 'chevron.up' : 'chevron.down'} md={view.open ? 'keyboard_arrow_up' : 'keyboard_arrow_down'} color={c.accent} size={20} />
            </Pressable>
            {!shown.includes(weekOf(today, first)) && <AppButton kind="quiet" label={say.today} onPress={goToday} />}
          </View>

          {/* Hidden from the screen reader, because each day says its weekday itself. */}
          <View style={styles.row} aria-hidden>
            {names.weekdays(first, scale > 1.2).map((name, i) => (
              <Text key={i} numberOfLines={1} maxFontSizeMultiplier={1.6} style={[styles.weekday, { color: c.muted }]}>{name}</Text>
            ))}
          </View>

          {/* Scrolls only when a month in large text, or on a phone on its side, is taller than the screen. */}
          <ScrollView
            style={styles.weeks}
            scrollEnabled={cramped}
            bounces={false}
            onLayout={(event) => measure({ frame: event.nativeEvent.layout.height })}
            onContentSizeChange={(_, content) => measure({ content })}>
            <Animated.View key={view.turn} entering={still || view.turn === 0 ? undefined : FadeIn.duration(160)}>
              {weeks.map((week) => (
                <Week key={week} kept={week === kept} open={view.open} progress={progress} height={height} still={still}>
                  {[0, 1, 2, 3, 4, 5, 6].map((i) => {
                    const day = addDays(week, i);
                    return (
                      <DayButton
                        key={day}
                        ref={day === today ? todayButton : undefined}
                        day={day}
                        number={names.number(day)}
                        spoken={[names.full(day), day === today && say.today, marks[day] && say.marks(marks[day])].filter(Boolean).join(', ')}
                        chosen={day === chosen}
                        today={day === today}
                        outside={view.open && monthOf(day) !== view.month}
                        dots={Math.min(3, marks[day] ?? 0)}
                        reachable={shown.includes(week)}
                        onPress={choose}
                      />
                    );
                  })}
                </Week>
              ))}
            </Animated.View>
          </ScrollView>
        </View>
      </GestureDetector>

      {holdsDay && (
        <View style={styles.fill}>
          <Text accessibilityRole="header" style={[styles.dayTitle, { color: c.ink }]}>{names.heading(chosen)}</Text>
          {(marks[chosen] ?? 0) > 0 ? children : empty}
        </View>
      )}
    </View>
  );
}

/** One week. Its height is the only thing that moves, and what no longer fits is cut off. */
function Week({ kept, open, progress, height, still, children }: {
  kept: boolean; open: boolean; progress: SharedValue<number>; height: number; still: boolean; children: ReactNode;
}) {
  const hold = useSharedValue(kept ? 1 : 0);
  useEffect(() => {
    // In the open month this cannot be seen. In the middle of a fold the old week lets go only after the move.
    if (still || progress.value === 1) hold.value = Number(kept);
    else hold.value = kept ? withTiming(1, { duration: FOLD, easing: EASE }) : withDelay(FOLD, withTiming(0, { duration: FOLD, easing: EASE }));
  }, [kept, still, hold, progress]);
  const blind = useAnimatedStyle(() => {
    const share = Math.max(progress.value, hold.value);
    return { height: height * share, opacity: share };
  }, [height]);
  const away = !kept && !open;
  return (
    <Animated.View
      aria-hidden={away}
      importantForAccessibility={away ? 'no-hide-descendants' : 'auto'}
      style={[styles.week, { pointerEvents: away ? 'none' : 'auto' }, blind]}>
      <View style={[styles.row, { height }]}>{children}</View>
    </Animated.View>
  );
}

type DayProps = {
  ref?: Ref<ComponentRef<typeof View>>; day: Day; number: string; spoken: string; chosen: boolean; today: boolean; outside: boolean;
  dots: number; reachable: boolean; onPress: (day: Day) => void;
};

/** Chosen is a filled shape, today is a ring, and both together are a filled shape with a ring inside. */
const DayButton = memo(function DayButton({ ref, day, number, spoken, chosen, today, outside, dots, reachable, onPress }: DayProps) {
  const c = useColours();
  const front = chosen ? c.onAccent : outside ? c.muted : c.ink;
  // The web has a pressed state for buttons. Phones know "selected".
  const state = Platform.OS === 'web' ? { 'aria-pressed': chosen } : { 'aria-selected': chosen };
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={spoken}
      {...state}
      tabIndex={reachable ? 0 : -1}
      onPress={() => onPress(day)}
      style={({ pressed }) => [styles.day, pressed && styles.pressed]}>
      <View style={[styles.pill, chosen && { backgroundColor: c.accent }]}>
        <View style={[styles.ring, { borderColor: today ? (chosen ? c.onAccent : c.accent) : 'transparent' }]}>
          <Text maxFontSizeMultiplier={2} style={[styles.number, { color: front }, (chosen || today) && styles.bold]}>{number}</Text>
          <View style={styles.dots}>
            {Array.from({ length: dots }, (_, i) => <View key={i} style={[styles.dot, { backgroundColor: chosen ? c.onAccent : c.accent }]} />)}
          </View>
        </View>
      </View>
    </Pressable>
  );
});

function Arrow({ back = false, rtl, label, onPress }: { back?: boolean; rtl: boolean; label: string; onPress: () => void }) {
  const c = useColours();
  const left = back !== rtl; // "previous" points to where the week begins
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
      <Icon ios={left ? 'chevron.left' : 'chevron.right'} md={left ? 'chevron_left' : 'chevron_right'} color={c.accent} />
    </Pressable>
  );
}

type Symbols = Exclude<SymbolViewProps['name'], string>;
function Icon({ ios, md, color, size = 24 }: { ios: Symbols['ios']; md: Symbols['android']; color: string; size?: number }) {
  return <SymbolView name={{ ios, android: md, web: md }} size={size} tintColor={color} />;
}

/** The locale's own names. UTC here matches the way days are counted, and gregory matches the grid. */
function makeNames(locale: string) {
  const format = (options: Intl.DateTimeFormatOptions) => {
    const made = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC', calendar: 'gregory' });
    return (day: Day) => made.format(toUtc(day));
  };
  const month = format({ month: 'long', year: 'numeric' });
  const short = format({ month: 'short', year: 'numeric' });
  const name = format({ weekday: 'short' });
  const letter = format({ weekday: 'narrow' });
  const digits = new Intl.NumberFormat(locale);
  return {
    month,
    span: (from: Day, to: Day) => (monthOf(from) === monthOf(to) ? month(from) : `${short(from)} - ${short(to)}`),
    full: format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    heading: format({ weekday: 'long', day: 'numeric', month: 'long' }),
    number: (day: Day) => digits.format(Number(day.slice(8))),
    /** Short names when all of them fit, else the single letters the locale uses. */
    weekdays: (first: number, tight: boolean) => {
      const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays('2023-01-01', first + i)); // 1 January 2023 was a Sunday
      const names = days.map(name);
      return tight || names.some((text) => text.length > 4) ? days.map(letter) : names;
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------
// FaceRow: a few faces that overlap, then how many more there are.
// ---------------------------------------------------------------------------------------------------------------

export type Person = { name: string; picture?: ImageSourcePropType };

type FaceRowProps = {
  /** Only people who agreed to be shown to others here. */
  people: Person[];
  size?: number;
  /** The colour the row stands on. The ring in it keeps the faces apart. */
  on?: string;
  /** One sentence for the screen reader, instead of a stop at each face. */
  say?: (names: string[], more: number) => string;
};

const sayPeople = (names: string[], more: number) => {
  const all = more ? [...names, `${more} more`] : names;
  return all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all[all.length - 1]}`;
};

export function FaceRow({ people, size = 32, on, say = sayPeople }: FaceRowProps) {
  const c = useColours();
  const across = size * Math.min(useWindowDimensions().fontScale, 1.6);
  const faces = people.slice(0, 3);
  const more = people.length - faces.length;
  if (!faces.length) return null;
  const circle = { width: across, height: across, borderRadius: across / 2, borderColor: on ?? c.surface };
  // Each face is wider than its place in the row, so it reaches over the next one in either direction.
  const place = (last: boolean) => ({ width: last ? across : across * 0.82 });
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={say(faces.map((person) => person.name), more)} style={styles.faces}>
      {faces.map((person, i) => (
        <View key={i} style={place(!more && i === faces.length - 1)}>
          <View style={[styles.face, circle, { backgroundColor: c.sunk }]}>
            <Portrait person={person} size={size} />
          </View>
        </View>
      ))}
      {more > 0 && (
        <View style={[styles.face, circle, { backgroundColor: c.solid }]}>
          <Text maxFontSizeMultiplier={1.6} style={{ fontSize: size * 0.34, fontWeight: '700', color: c.onSolid }}>{`+${more}`}</Text>
        </View>
      )}
    </View>
  );
}

/** The initials stay when there is no picture, and when it does not load. */
function Portrait({ person, size }: { person: Person; size: number }) {
  const c = useColours();
  const [broken, setBroken] = useState(false);
  if (person.picture && !broken) {
    return <Image source={person.picture} onError={() => setBroken(true)} accessible={false} style={styles.picture} />;
  }
  const parts = person.name.trim().split(/\s+/);
  const initials = [parts[0], parts.length > 1 ? parts[parts.length - 1] : ''].map((part) => Array.from(part ?? '')[0] ?? '').join('');
  return <Text maxFontSizeMultiplier={1.6} style={{ fontSize: size * 0.34, fontWeight: '700', color: c.ink }}>{initials.toLocaleUpperCase()}</Text>;
}

// ---------------------------------------------------------------------------------------------------------------
// ReminderBell: a solid or ringing bell for on, a crossed out one for off.
// ---------------------------------------------------------------------------------------------------------------

type BellProps = {
  on: boolean;
  /** Change `on` only when it worked. permission-ask.tsx has the question to the system and the way back after "no". */
  onChange: (on: boolean) => void;
  /** Which reminder: "Remind me about Pottery". */
  label: string;
  /** What is said after a change on iOS. Android and browsers read the switch themselves. */
  say?: (on: boolean) => string;
};

export function ReminderBell({ on, onChange, label, say = (now) => (now ? 'Reminder on' : 'Reminder off') }: BellProps) {
  const c = useColours();
  const was = useRef(on);
  useEffect(() => {
    if (was.current === on) return;
    was.current = on;
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(say(on));
  }, [on, say]);
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      aria-checked={on}
      onPress={() => onChange(!on)}
      style={({ pressed }) => [styles.arrow, pressed && styles.pressed]}>
      <Icon ios={on ? 'bell.fill' : 'bell.slash'} md={on ? 'notifications_active' : 'notifications_off'} color={on ? c.accent : c.muted} />
    </Pressable>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Example
// ---------------------------------------------------------------------------------------------------------------

type Session = { id: string; inDays: number; title: string; time: string; people: Person[] };
const SESSIONS: Session[] = [
  { id: 'a', inDays: 0, title: 'Throwing on the wheel', time: '09:15 to 10:45', people: ['Ada Moss', 'Ben Oak', 'Cleo Reed', 'Dan Fern', 'Eve Birch'].map((name) => ({ name })) },
  { id: 'b', inDays: 0, title: 'Glazing', time: '12:45 to 14:00', people: [{ name: 'Ada Moss' }, { name: 'Finn' }] },
  { id: 'c', inDays: 2, title: 'Open studio', time: '17:00 to 20:00', people: [{ name: 'Cleo Reed' }] },
];

export function WeekStripExample({ locale }: { locale?: string }) {
  const c = useColours();
  const [start] = useState(() => dayOf(new Date()));
  const [day, setDay] = useState(start);
  const [bells, setBells] = useState<Record<string, boolean>>({ a: true });
  const marks: Record<Day, number> = {};
  for (const session of SESSIONS) {
    const on = addDays(start, session.inDays);
    marks[on] = (marks[on] ?? 0) + 1;
  }
  return (
    <View style={[styles.fill, { backgroundColor: c.page }]}>
      <WeekStrip
        chosen={day}
        onChoose={setDay}
        marks={marks}
        locale={locale}
        words={{ marks: (count) => (count === 1 ? '1 session' : `${count} sessions`) }}
        empty={<Text style={[styles.empty, { color: c.muted }]}>No sessions on this day.</Text>}>
        <ScrollView contentContainerStyle={styles.list}>
          {SESSIONS.filter((session) => addDays(start, session.inDays) === day).map((session) => (
            <View key={session.id} style={[styles.session, { backgroundColor: c.surface }]}>
              <View style={styles.words}>
                <Text style={[styles.sessionTitle, { color: c.ink }]}>{session.title}</Text>
                <Text style={{ fontSize: 15, color: c.muted }}>{session.time}</Text>
                <FaceRow people={session.people} />
              </View>
              <ReminderBell
                label={`Remind me about ${session.title}`}
                on={!!bells[session.id]}
                onChange={(on) => setBells((now) => ({ ...now, [session.id]: on }))}
              />
            </View>
          ))}
        </ScrollView>
      </WeekStrip>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  pressed: { opacity: 0.6 },
  shrink: { flexShrink: 1 },
  calendar: { flexShrink: 1, paddingBottom: 4, borderBottomWidth: StyleSheet.hairlineWidth },
  weeks: { flexGrow: 0, flexShrink: 1 },
  bar: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, fontSize: 18, fontWeight: '700', textAlign: 'center', paddingVertical: 8 },
  arrow: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row' },
  weekday: { flex: 1, fontSize: 12, textAlign: 'center', paddingBottom: 4 },
  week: { overflow: 'hidden' },
  // The whole seventh of the width can be pressed. That is 45 on a phone 320 wide, and 48 from 336 on.
  day: { flex: 1, padding: 2, alignItems: 'center' },
  pill: { flex: 1, width: '100%', maxWidth: 56, borderRadius: 14, padding: 2 },
  ring: { flex: 1, borderWidth: 2, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  number: { fontSize: 17, lineHeight: 21, fontVariant: ['tabular-nums'] },
  bold: { fontWeight: '700' },
  dots: { flexDirection: 'row', gap: 3, height: 5 },
  dot: { width: 5, height: 5, borderRadius: 3 },
  tools: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 4 },
  toggle: { minHeight: 48, minWidth: 48, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12 },
  toggleText: { fontSize: 17, fontWeight: '600' },
  dayTitle: { fontSize: 20, fontWeight: '700', paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8 },
  faces: { flexDirection: 'row', alignSelf: 'flex-start' },
  face: { borderWidth: 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  picture: { width: '100%', height: '100%' },
  // The example
  empty: { fontSize: 17, paddingHorizontal: 16 },
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 10 },
  session: { flexDirection: 'row', alignItems: 'center', borderRadius: 16, paddingStart: 16, paddingVertical: 12 },
  words: { flex: 1, gap: 4 },
  sessionTitle: { fontSize: 17, fontWeight: '600' },
});
