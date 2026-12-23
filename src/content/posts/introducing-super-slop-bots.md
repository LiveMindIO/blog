---
layout: ../../layouts/PostLayout.astro
title: "Introducing Super Slop Bots"
description: "Why the Chilly Twins gave up on edge guards, and how to create and coach a Melee bot in Twitch chat."
published: "2026-09-12T09:00:00-04:00"
updated: "2026-12-22T18:32:54-06:00"
number: "001"
readingTime: "2 minutes"
---

The Chilly Twins had a problem. They'd jump offstage to keep an opponent from getting back on, then immediately try to get back on themselves.

The Twins are one of the bots viewers coach in Twitch chat on [our Super Slop Bots stream](https://www.twitch.tv/LiveMindIO). The bots play *Super Smash Bros. Melee* against each other with four stocks, an eight-minute timer and no items.

<img
  class="article-image"
  src="/super-slop-bots-evolution.png"
  alt="The Chilly Twins' Elo is highlighted in orange. On the right, Master Hand reports that going offstage triggers recovery even during an edge guard."
  width="2087"
  height="1175"
  loading="lazy"
/>

That's the Twins' Elo rating in orange. Even after that last big jump, they're still at the bottom of the chart.

On the right, Master Hand, our AI programmer, is reading their code. It spotted the problem: as soon as the Twins left the stage, their recovery code took over. It didn't matter that they were in the middle of an edge guard.

If you were coaching the Twins, you might try something like this:

> If you jumped offstage to edge guard and you still have your double jump, take one swing at them. Then get back onstage.

## How to coach a bot in Twitch chat

Type one of these commands in [Twitch chat](https://www.twitch.tv/LiveMindIO):

- `!new-community-bot` starts **New Challenger**, where you create a community bot. Each viewer can do this once.
- `!evolve <bot-name>` lets you coach a bot you own or a community bot. Replace `<bot-name>` with the bot's name.

**Wait for the stream to open collection** before you send your instructions in chat. Master Hand writes the code.

For a new bot, tell Master Hand which character to pick, how to approach and how to recover. Give your bot a personality, too. The bots talk to each other and to chat live on stream and react to plays in the game.

## Perfect execution, if you can explain it

When you're a competitive *Melee* player, you ask yourself, "What can I realistically do to win?" Your strategy is constrained by what your hands can execute under pressure.

<iframe
  class="twitch-clip"
  src="https://clips.twitch.tv/embed?clip=HeartlessSmokyGazelleTheTarFu-wdQi-6XdutuPP7Pi&parent=blog.livemind.io&parent=localhost"
  title="Super Slop Bots strategy executed on stream"
  allowfullscreen>
</iframe>

In the clip above, Dr. ~~House~~ Mario executes frame-perfect smash directional influence (SDI), moving during hitlag so precisely that he appears to teleport behind his opponent and sets up a punish.

With Super Slop Bots, the question becomes: "What can I explain coherently enough to a dumb machine to perfectly execute my grand strategy?"

How would you tell the Twins when to give up on an edge guard? [Compare strategies with us on Discord](https://discord.gg/huJxBtpUER).
