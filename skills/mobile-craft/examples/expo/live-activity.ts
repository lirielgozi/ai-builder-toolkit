// The same functions for Android and the web, where they do nothing. Metro picks live-activity.ios.tsx on
// iPhone. The nearest thing on Android is a Live Update, which needs native code.
/** `arrivesAt` is a time in milliseconds. Minutes left would stand still between two updates. */
export type Delivery = { arrivesAt: number; status: string; place: string; done: boolean };

export async function startDelivery(_now: Delivery, _link: string) {}
export async function updateDelivery(_now: Delivery) {}
export async function endDelivery(_last: Delivery) {}
