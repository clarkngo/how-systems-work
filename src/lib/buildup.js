// "Build it up": a system told as a story, from the simplest version that works to the
// real design, adding one or two parts per stage with the problem that forced them in.
// Each stage lists the components it adds (they stay for later stages). Real connections
// appear once both ends are on screen; `shortcuts` are stand-in connections for a stage
// whose middle parts don't exist yet, and vanish when those parts arrive.
export const BUILDUPS = {
  'url-shortener': [
    {
      title: 'One server and a database',
      problem: 'Start with the smallest thing that works.',
      change: 'A server saves each new code → URL pair in a database, and looks the code up again on every click.',
      add: ['client', 'write', 'db'],
      shortcuts: [{ source: 'client', target: 'write', payload: 'POST /links · GET /{code}' }],
    },
    {
      title: 'Split clicks from new links',
      problem: 'Clicks outnumber new links about 100 to 1. A burst of clicks slows down creating links, and spam floods in.',
      change: 'A front door (the edge) sends clicks to their own redirect service and rate-limits link creation, so each side scales on its own.',
      add: ['edge', 'redirect'],
      shortcuts: [{ source: 'redirect', target: 'db', payload: 'look up code' }],
    },
    {
      title: 'Add a cache',
      problem: 'Every click is a database read, and the database becomes the bottleneck. Yet a few popular links get most of the clicks.',
      change: 'A cache keeps popular codes in memory. Only a miss goes to the database, and the answer is kept for next time.',
      add: ['cache'],
    },
    {
      title: 'Codes without collisions',
      problem: 'With several write servers, two could pick the same code. Checking the database first for every new code is slow.',
      change: 'An ID generator hands each server its own block of numbers. Each number becomes a unique short code, with nothing to check.',
      add: ['idgen'],
    },
    {
      title: 'Count clicks without slowing redirects',
      problem: 'People want to see how often their links are clicked, but counting must never make a redirect wait.',
      change: 'The redirect service fires a click event and moves on. Analytics adds them up in batches, in the background.',
      add: ['analytics'],
    },
  ],
  notifications: [
    {
      title: 'Send it straight away',
      problem: 'Start with the smallest thing that works.',
      change: 'A service calls the notification API, which hands the message straight to Apple, Google, an email or an SMS provider.',
      add: ['producers', 'api', 'providers'],
      shortcuts: [{ source: 'api', target: 'providers', payload: 'push / email / SMS' }],
    },
    {
      title: 'Respect what users want',
      problem: 'People get emails they turned off, and pings at 3 a.m.',
      change: 'Before sending, the API checks each user’s preferences: which kinds, which channels, quiet hours, and where their devices are.',
      add: ['prefs'],
    },
    {
      title: 'Absorb bursts with a queue',
      problem: 'A sale sends 10 million notifications at once. Providers throttle you, the API times out, and messages are lost.',
      change: 'The API puts each message in a queue and answers at once. Workers take messages out at the pace each provider allows, and retry failures later.',
      add: ['queue', 'workers'],
    },
    {
      title: 'Learn what was delivered',
      problem: 'Bounced emails and dead phone tokens keep getting retried, and providers start treating you as a spammer.',
      change: 'Providers report back what happened. Tracking records it and tells preferences to stop sending to addresses that bounce.',
      add: ['tracking'],
    },
  ],
  'ecommerce-checkout': [
    {
      title: 'Take the money',
      problem: 'Start with the smallest thing that works.',
      change: 'Checkout asks a payment provider to charge the card. When it succeeds, the provider tells the order service, which records the order.',
      add: ['storefront', 'checkout', 'payment', 'orders'],
    },
    {
      title: 'Never trust the browser’s price',
      problem: 'Prices change, discounts expire, and anyone can edit the total in their browser.',
      change: 'Checkout asks the pricing service to work out the total again on the server, with current prices, promotions and tax.',
      add: ['pricing'],
    },
    {
      title: 'Don’t sell the last one twice',
      problem: 'Two people buy the last item at the same moment, and both are charged.',
      change: 'Before charging, checkout reserves the items for 15 minutes. If payment fails, the reservation is released.',
      add: ['inventory'],
    },
    {
      title: 'Ship it and send the receipt',
      problem: 'After the order is saved, the warehouse and the customer both need to hear about it, even if one of them is down for a while.',
      change: 'The order service records an "order placed" event in the same save as the order. Fulfilment and notifications pick it up from there.',
      add: ['fulfillment', 'notifications'],
    },
  ],
  'chat-messaging': [
    {
      title: 'Ask the server for new messages',
      problem: 'Start with the smallest thing that works.',
      change: 'The sender posts a message, the server stores it, and the recipient’s app asks every few seconds whether anything new has arrived.',
      add: ['sender', 'chat', 'store', 'recipient'],
      shortcuts: [
        { source: 'sender', target: 'chat', payload: 'send message' },
        { source: 'recipient', target: 'chat', payload: 'anything new?' },
      ],
    },
    {
      title: 'Keep a connection open',
      problem: 'Asking every few seconds drains batteries and still feels slow, and most of the answers are "nothing new".',
      change: 'Each app keeps one connection open to a gateway (a WebSocket), so the server can push a message the moment it arrives.',
      add: ['gateway'],
    },
    {
      title: 'Find the recipient’s server',
      problem: 'Millions of open connections are spread over many gateway servers. Which one holds the recipient?',
      change: 'A presence registry records which gateway server holds each online device, so a message goes straight there.',
      add: ['presence'],
    },
    {
      title: 'Reach phones that are asleep',
      problem: 'A closed app has no open connection, so the message would wait until the person happens to open it.',
      change: 'For offline devices the message service sends a push notification, which wakes the app to fetch the message.',
      add: ['push'],
    },
  ],
};

export const hasBuildup = (id) => Boolean(BUILDUPS[id]);

// What's on screen at a stage (0-based): every component added so far, and the newest ones.
export function buildStage(systemId, index) {
  const stages = BUILDUPS[systemId];
  const stage = stages[index];
  const visible = new Set(stages.slice(0, index + 1).flatMap((s) => s.add));
  return { ...stage, index, count: stages.length, visible, added: new Set(stage.add), shortcuts: stage.shortcuts ?? [] };
}
