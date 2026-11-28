---
layout: page
title: Wordlegram
permalink: /projects/wordlegram/
---

Wordlegram is a daily five-letter word game played entirely inside Telegram. Everyone receives the same UTC puzzle, with six guesses, persistent progress and statistics, spoiler-free sharing, and an opt-in 30-day leaderboard.

I built and deployed it as a TypeScript Cloudflare Worker connected to Telegram by webhook, with game state stored in Cloudflare D1. The production system also includes scheduled answer rotation, rate limiting, automated unit and integration tests, and a private administration dashboard.

[Open @wordlegrambot in Telegram](https://t.me/wordlegrambot).
