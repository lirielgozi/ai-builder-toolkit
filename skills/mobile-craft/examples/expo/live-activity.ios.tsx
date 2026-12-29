// live-activity and dynamic-island: one thing that is running now, on the Lock Screen and around the camera.
// iPhone only, and it needs a development build with the expo-widgets config plugin. It never runs in Expo Go.
// The layout function runs outside your app, so it may use only its own props and these components.
import { Image, Text, VStack } from '@expo/ui/swift-ui';
import { accessibilityLabel, font, padding } from '@expo/ui/swift-ui/modifiers';
import { after, createLiveActivity, type LiveActivityEnvironment } from 'expo-widgets';

import type { Delivery } from './live-activity';

const Layout = (props: Delivery, env: LiveActivityEnvironment) => {
  'widget';
  const icon = props.done ? 'checkmark.circle.fill' : 'shippingbox.fill';
  const status = env.isStale ? `${props.status}, not updated lately` : props.status;
  const arrives = new Date(props.arrivesAt);
  // The system writes the time in the person's own format
  const time = () => (props.done ? <Text>Here</Text> : <Text date={arrives} dateStyle="time" />);
  const picture = () => <Image systemName={icon} modifiers={[accessibilityLabel(status)]} />;
  return {
    banner: (
      <VStack alignment="leading" modifiers={[padding({ all: 16 })]}>
        <Text modifiers={[font({ weight: 'semibold', size: 17 })]}>{status}</Text>
        {time()}
        <Text>{props.place}</Text>
      </VStack>
    ),
    compactLeading: picture(),
    compactTrailing: time(),
    minimal: picture(),
    expandedLeading: picture(),
    expandedTrailing: time(),
    expandedBottom: <Text>{`${status}, ${props.place}`}</Text>,
  };
};

const activity = createLiveActivity('DeliveryActivity', Layout);
const soon = () => new Date(Date.now() + 5 * 60_000); // after this without news it is marked as old

/** Start it from the person's own action, such as placing the order. An older card is taken away first. */
export async function startDelivery(now: Delivery, link: string) {
  try {
    await Promise.all(activity.getInstances().map((one) => one.end('immediate')));
    activity.start(now, link, soon());
  } catch {
    // Turned off in Settings, or not possible on this phone. The screen in the app still shows everything.
  }
}

/** For news that arrives while the app is closed, your server sends the update through Apple's push service. */
export async function updateDelivery(now: Delivery) {
  await Promise.all(activity.getInstances().map((one) => one.update(now, soon())));
}

/** End it as soon as the thing ends. The result stays on the Lock Screen for 15 minutes. */
export async function endDelivery(last: Delivery) {
  await Promise.all(activity.getInstances().map((one) => one.end(after(new Date(Date.now() + 15 * 60_000)), last)));
}
