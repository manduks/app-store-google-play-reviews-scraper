"""Get App Store and Google Play reviews with the 88apps/app-reviews actor on Apify.

Store page: https://apify.com/88apps/app-reviews

Setup:
    pip install "apify-client>=3"
    export APIFY_TOKEN=your_token   # Apify Console > Settings > API & Integrations

Run:
    python run.py
"""
import os
from decimal import Decimal

from apify_client import ApifyClient

client = ApifyClient(os.environ["APIFY_TOKEN"])

# WhatsApp on both stores. App Store: 3 countries. Google Play: English reviews.
# maxReviewsPerApp is per app and shared by the countries (about 100 per country here).
run_input = {
    "apps": [
        "https://apps.apple.com/us/app/whatsapp-messenger/id310633997",
        "com.whatsapp",
    ],
    "countries": ["us", "gb", "de"],
    "maxReviewsPerApp": 300,
    "playLanguages": ["en"],
}

# Starts the actor and waits for it to finish.
# The run stops when it reaches max_total_charge_usd (2 apps x 300 reviews = USD 0.06 at USD 0.0001 per review).
run = client.actor("88apps/app-reviews").call(
    run_input=run_input,
    max_total_charge_usd=Decimal("0.10"),
)
if run is None:
    raise SystemExit("The run did not finish.")
print(f"Run {run.id} finished with status {run.status}")

count = 0
for review in client.dataset(run.default_dataset_id).iterate_items():
    count += 1
    text = (review.get("text") or "").replace("\n", " ")[:80]
    print(f'{review["store"]:10} {review["country"]:3} {review["rating"]} stars  {text}')
print(f"{count} reviews")

# The SUMMARY record lists inputs that were not recognized and any country or language that failed.
summary = client.key_value_store(run.default_key_value_store_id).get_record("SUMMARY")
if summary:
    print("SUMMARY:", summary["value"])
