"""
TikTokLive Arabic Host Monitor & Auto-Connector
-----------------------------------------------
This Python script monitors a TikTok creator account using TikTokLive.
When offline, it polls every 60 seconds.
When the user goes LIVE, it automatically connects, fetches avatar & room details,
and can optionally forward live events to the Node.js AI Host dashboard at http://localhost:3000.
"""

import asyncio
import os
import aiohttp
from TikTokLive import TikTokLiveClient
from TikTokLive.client.logger import LogLevel
from TikTokLive.events import ConnectEvent, DisconnectEvent, CommentEvent, GiftEvent, LikeEvent

# Configure Target Creator Username
TARGET_USERNAME = os.getenv("TIKTOK_TARGET_USERNAME", "@tv_asahi_news")
DASHBOARD_API_URL = os.getenv("DASHBOARD_API_URL", "http://localhost:3000/api/moderation/check")
POLL_INTERVAL_SECONDS = 60

# Initialize Client
client: TikTokLiveClient = TikTokLiveClient(unique_id=TARGET_USERNAME)


@client.on(ConnectEvent)
async def on_connect(event: ConnectEvent):
    client.logger.info(f"Connected to room {client.room_id} for {TARGET_USERNAME}!")


@client.on(DisconnectEvent)
async def on_disconnect(event: DisconnectEvent):
    client.logger.info(f"Disconnected from {TARGET_USERNAME}. Reason: {event}")


@client.on(CommentEvent)
async def on_comment(event: CommentEvent):
    client.logger.info(f"[Chat] {event.user.nickname} (@{event.user.unique_id}): {event.comment}")


@client.on(GiftEvent)
async def on_gift(event: GiftEvent):
    if event.gift.streakable and not event.gift.streaking:
        client.logger.info(f"[Gift] {event.user.nickname} sent {event.gift.count}x {event.gift.info.name}!")
    elif not event.gift.streakable:
        client.logger.info(f"[Gift] {event.user.nickname} sent {event.gift.info.name}!")


@client.on(LikeEvent)
async def on_like(event: LikeEvent):
    client.logger.info(f"[Like] {event.user.nickname} liked {event.count} times (Total: {event.total})")


async def main():
    client.logger.setLevel(LogLevel.INFO.value)
    client.logger.info(f"Starting TikTok Live 24/7 Watchdog for: {TARGET_USERNAME}")

    while True:
        try:
            is_live = await client.is_live()

            if not is_live:
                client.logger.info(
                    f"Creator {TARGET_USERNAME} is currently NOT live. "
                    f"Checking again in {POLL_INTERVAL_SECONDS} seconds..."
                )
                await asyncio.sleep(POLL_INTERVAL_SECONDS)
                continue

            # User is LIVE
            try:
                avatar_url = await client.get_avatar_url()
                client.logger.info(f"Requested creator {TARGET_USERNAME} is LIVE!")
                client.logger.info(f"Avatar URL: {avatar_url}")
            except Exception as e:
                client.logger.warning(f"Could not retrieve avatar URL: {e}")

            # Connect to live webcast
            client.logger.info(f"Connecting to livestream of {TARGET_USERNAME}...")
            await client.connect()

        except Exception as err:
            client.logger.error(f"Error during live polling/connection: {err}")

        client.logger.info(f"Stream ended or connection closed. Re-checking in {POLL_INTERVAL_SECONDS} seconds...")
        await asyncio.sleep(POLL_INTERVAL_SECONDS)


if __name__ == "__main__":
    asyncio.run(main())
