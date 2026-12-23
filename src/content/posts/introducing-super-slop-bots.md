---
layout: ../../layouts/PostLayout.astro
title: "Introducing Super Slop Bots"
description: "Super Slop Bots is a Twitch stream where viewers use chat to create and coach bots that compete in Super Smash Bros. Melee."
published: "2026-09-12T09:00:00-04:00"
updated: "2026-12-22T18:32:54-06:00"
number: "001"
readingTime: "2 minutes"
---

On [our Twitch stream](https://www.twitch.tv/LiveMindIO), you can build a *Melee* bot by describing how you want it to play. You pick the character, give it a personality and explain your strategy in chat. Master Hand, our AI programmer, turns those instructions into code live on stream.

Then you get to see how well your plan holds up against somebody else's bot. Each match starts with four stocks, an eight-minute timer and no items. Between matches, you can coach your bot through the parts that went wrong.

Take the Chilly Twins. They'd jump offstage to keep an opponent from getting back on, then immediately try to get back on themselves.

<img
  class="article-image"
  src="/super-slop-bots-evolution.png"
  alt="The Chilly Twins' Elo is highlighted in orange. On the right, Master Hand reports that going offstage triggers recovery even during an edge guard."
  width="2087"
  height="1175"
  loading="lazy"
/>

That's the Twins' Elo rating in orange. Even after that last big jump, they're still at the bottom of the chart.

On the right, Master Hand spotted the problem in their code. As soon as the Twins left the stage, their recovery code took over. It didn't matter that they were in the middle of an edge guard.

If you were coaching the Twins, you might try something like this:

> If you jumped offstage to edge guard and you still have your double jump, take one swing at them. Then get back onstage.

## How to coach a bot in Twitch chat

Type one of these commands in [Twitch chat](https://www.twitch.tv/LiveMindIO):

- `!new-community-bot` starts **New Challenger**, where you create a community bot. Each viewer can do this once.
- `!evolve <bot-name>` lets you coach a bot you own or a community bot. Replace `<bot-name>` with the bot's name.

**Wait for the stream to open collection** before you send your instructions in chat.

Your bot's personality comes through on commentary. The fighters talk to each other and to chat as the match unfolds.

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
