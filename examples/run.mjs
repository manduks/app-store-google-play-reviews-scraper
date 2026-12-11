// Get App Store and Google Play reviews with the 88apps/app-reviews actor on Apify.
//
// Store page: https://apify.com/88apps/app-reviews
//
// Setup:
//   npm install apify-client@3
//   export APIFY_TOKEN=your_token   # Apify Console > Settings > API & Integrations
//
// Run:
//   node run.mjs
import { ApifyClient } from 'apify-client';

const client = new ApifyClient({ token: process.env.APIFY_TOKEN });

// WhatsApp on both stores. App Store: 3 countries. Google Play: English reviews.
// maxReviewsPerApp is per app and shared by the countries (about 100 per country here).
const input = {
    "apps": [
        "https://apps.apple.com/us/app/whatsapp-messenger/id310633997",
        "com.whatsapp"
    ],
    "countries": ["us", "gb", "de"],
    "maxReviewsPerApp": 300,
    "playLanguages": ["en"]
};

// Starts the actor and waits for it to finish.
// The run stops when it reaches maxTotalChargeUsd (2 apps x 300 reviews = USD 0.06 at USD 0.0001 per review).
const run = await client.actor('88apps/app-reviews').call(input, { maxTotalChargeUsd: 0.1 });
console.log(`Run ${run.id} finished with status ${run.status}`);

let count = 0;
for await (const review of client.dataset(run.defaultDatasetId).listItems({ chunkSize: 1000 })) {
    count++;
    const text = (review.text ?? '').replace(/\n/g, ' ').slice(0, 80);
    console.log(`${review.store.padEnd(10)} ${review.country.padEnd(3)} ${review.rating} stars  ${text}`);
}
console.log(`${count} reviews`);

// The SUMMARY record lists inputs that were not recognized and any country or language that failed.
const summary = await client.keyValueStore(run.defaultKeyValueStoreId).getRecord('SUMMARY');
if (summary) console.log('SUMMARY:', JSON.stringify(summary.value));
