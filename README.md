# App Store and Google Play Reviews Scraper

Export the reviews of any app from the Apple App Store and Google Play into one table: rating, title, text, date, user name, the developer's reply, and on Google Play the app version and helpful votes. It runs as the Apify actor [88apps/app-reviews](https://apify.com/88apps/app-reviews). Apple's public RSS feed stops at the newest 500 reviews per country. This actor reads App Store reviews newest first from the App Store web app's own data, as far back as the app's history goes. One run can read all 156 App Store countries. A date cutoff ("only reviews newer than 1 day") lets a daily schedule pay only for the new reviews.

**Run it on Apify:** https://apify.com/88apps/app-reviews

This repository holds usage examples (Python and JavaScript). The actor runs on Apify; its source code is not here.

## What you get

- **Both stores, one schema.** Paste App Store links or ids and Google Play links or package names in the same run.
- **No 500-review cap on the App Store.** Reviews come newest first, with the developer's reply when there is one.
- **Every App Store country in one run.** Set `countries` to `["ALL"]` for all 156 storefronts. `maxReviewsPerApp` is shared evenly by the countries; a country with few reviews leaves its share to the others.
- **Date cutoff.** `sinceDate` takes a date (`2026-12-01`) or a period (`1 day`). The actor stops when it reaches older reviews.
- **Rating filter.** `maxRating: 2` keeps only 1 and 2 star reviews. Filtered reviews are not charged.
- **No login, no cookies.** Public review data only.

## Quick start

1. Create an Apify account and copy your API token (Apify Console, Settings, API & Integrations).
2. Run one of the examples:

```bash
export APIFY_TOKEN=your_token

# Python
pip install "apify-client>=3"
python examples/run.py

# JavaScript (Node.js 18+)
npm install apify-client@3
node examples/run.mjs
```

The core of the Python example:

```python
import os
from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])
run = client.actor("88apps/app-reviews").call(run_input={
    "apps": ["https://apps.apple.com/us/app/whatsapp-messenger/id310633997", "com.whatsapp"],
    "countries": ["us", "gb", "de"],
    "maxReviewsPerApp": 300,
})
for review in client.dataset(run.default_dataset_id).iterate_items():
    print(review["store"], review["country"], review["rating"], review["text"])
```

You can also run it with no code from the [Store page](https://apify.com/88apps/app-reviews) and download the results as CSV, Excel or JSON.

## Sample output

One row per review. Field names are the actor's real output; the values below are samples.

App Store row:

```json
{
  "store": "appstore",
  "appId": "310633997",
  "country": "gb",
  "language": null,
  "reviewId": "11223344556",
  "rating": 2,
  "title": "Sample title: calls keep dropping",
  "text": "Sample review text. Video calls drop after the latest update.",
  "userName": "sample_user_01",
  "date": "2026-12-08T14:02:11.000Z",
  "appVersion": null,
  "thumbsUp": null,
  "isEdited": false,
  "replyText": "Sample developer reply. Please contact support from the app.",
  "replyDate": "2026-12-09T09:15:00.000Z",
  "reviewUrl": "https://apps.apple.com/gb/app/id310633997?see-all=reviews",
  "input": "https://apps.apple.com/us/app/whatsapp-messenger/id310633997",
  "scrapedAt": "2026-12-10T08:00:00.000Z"
}
```

Google Play row:

```json
{
  "store": "googleplay",
  "appId": "com.whatsapp",
  "country": "us",
  "language": "en",
  "reviewId": "00000000-sample-review-id",
  "rating": 5,
  "title": null,
  "text": "Sample review text. Uses little data.",
  "userName": "Sample User",
  "date": "2026-12-08T09:30:39.000Z",
  "appVersion": "2.26.46.82",
  "thumbsUp": 0,
  "replyText": null,
  "replyDate": null,
  "reviewUrl": "https://play.google.com/store/apps/details?id=com.whatsapp&reviewId=00000000-sample-review-id",
  "input": "com.whatsapp",
  "scrapedAt": "2026-12-10T08:00:00.000Z"
}
```

App Store rows have `title`, `isEdited` and the developer reply; `appVersion` and `thumbsUp` are empty there. Google Play rows have the app version, helpful votes (`thumbsUp`) and the developer reply, and no title. If Apple's web data refuses the first page of a country, the actor falls back to Apple's public feed for that country (newest 500, with app version, no replies) and says so in the log. A `SUMMARY` record in the run's key-value store lists inputs that were not recognized and any source that failed.

## Input

| Field | Type | Default | Notes |
|---|---|---|---|
| `apps` | array of strings | required | App Store URLs or numeric ids (`310633997`), Google Play URLs or package names (`com.whatsapp`). Mix both. |
| `maxReviewsPerApp` | integer | `500` | Per app, all countries and languages together. |
| `sinceDate` | string | none | A date (`2026-12-01`) or a period (`1 day`). Stops at older reviews. |
| `countries` | array of strings | URL's country, else `us` | Two-letter App Store codes (`us`, `gb`, `mx`) or `ALL`. |
| `playLanguages` | array of strings | `["en"]` | Google Play groups reviews by language. One pass per language. |
| `playCountry` | string | `us` | Country for Google Play requests. |
| `playSort` | `newest`, `relevant`, `rating` | `newest` | The date cutoff works with `newest` only. |
| `minRating` | integer 1-5 | none | Keep reviews with at least this many stars. |
| `maxRating` | integer 1-5 | none | Keep reviews with at most this many stars (`2` = complaints). |
| `maxConcurrency` | integer 1-10 | `4` | Countries (or Play languages) read at once, each through its own proxy IP. |
| `proxyConfiguration` | object | Apify datacenter proxy | |

## Price

USD 0.10 per 1,000 reviews saved (USD 0.0001 per review). Reviews filtered out by date or rating are not charged. Pass a maximum charge per run (`max_total_charge_usd` in Python, `maxTotalChargeUsd` in JavaScript) and the actor stops at it. Check the [Store page](https://apify.com/88apps/app-reviews) for the current price.

## Ready-made examples on Apify

Open one, press **Try for free**, and it runs with the inputs filled in.

- [WhatsApp App Store reviews from every country](https://apify.com/88apps/app-reviews/examples/whatsapp-reviews-every-country)
- [Daily 1-2 star review alert, App Store + Google Play](https://apify.com/88apps/app-reviews/examples/daily-one-two-star-review-alert)
- [Export Google Play reviews of any app](https://apify.com/88apps/app-reviews/examples/google-play-reviews-export)

## FAQ

**How do I get more than 500 App Store reviews?**
Apple's RSS feed returns the newest 500 per country. This actor reads the App Store web app's review data instead, newest first, with no depth cap. Raise `maxReviewsPerApp` to the number you need.

**Can I get App Store reviews from every country at once?**
Yes. Set `countries` to `["ALL"]` for all 156 storefronts. Each country has its own reviews, so raise `maxReviewsPerApp` too: it is shared by all countries.

**How do I get only new reviews every day?**
Set `sinceDate` to `1 day` and schedule the actor (or a saved task) daily on Apify. It stops at the first older review, so a quiet day costs little.

**How do I get only 1 and 2 star reviews?**
Set `maxRating` to `2`. Reviews with more stars are skipped and not charged.

**Do I need an Apple or Google account or API key?**
No. You need only an Apify account and its API token to run the actor.

## Limits

- Apple shows each country's reviews separately. Add the countries you need or use `ALL`.
- Google Play returns reviews one language per pass. Add languages to cover more markets.
- App Store rows from the main source have no app version.
- Public review data only. You are responsible for how you use it.

## Related

- [app-store-keyword-rank-tracker](https://github.com/manduks/app-store-keyword-rank-tracker): App Store and Google Play keyword ranks per country
- [shopify-products-scraper](https://github.com/manduks/shopify-products-scraper): Shopify catalogs and price and stock changes
- [telegram-channel-scraper](https://github.com/manduks/telegram-channel-scraper): posts, views and reactions from public Telegram channels
- [website-contact-details-extractor](https://github.com/manduks/website-contact-details-extractor): emails, phones and social profiles per website
- [google-ads-transparency-scraper](https://github.com/manduks/google-ads-transparency-scraper): a competitor's Google ads from the Ads Transparency Center
- [youtube-transcript-scraper](https://github.com/manduks/youtube-transcript-scraper): transcripts of YouTube videos, playlists and channels

## License

MIT for the code in this repository. See [LICENSE](LICENSE).
