# Communication-and-chaos co-op: what it teaches a two-player story game

Key: `chaos`. Researched December 2026.

**How to read this.** I ran 47 different searches. Full pages could not be opened, so everything rests on long verbatim search excerpts. I checked the quotations word for word against those excerpts. "Inference" marks my own reasoning. What I could not confirm is listed under "Still unknown".

**Short version.** Overcooked-style games do not work because they are fast or hard. They work because two people have to keep talking, and they fail when the talk stops or turns into blame. The people who made Overcooked have now moved away from pure chaos. A story game should use chaos as a strong spice: two or three short chapters, each built on one communication problem, with quick forgiveness.

## What we learned

**1. The conversation is the product. Silence is the failure signal.**
Phil Duncan of Ghost Town Games says "it's about the conversation that you're having in the living room, not necessarily what's happening on the screen" ([Nintendo Life, 2026](https://www.nintendolife.com/features/interview-were-not-making-a-party-game-now-its-more-of-an-evening-thing-ghost-town-is-moving-on-from-overcooked)). Ben Kane of Keep Talking says "The fun really lives between players" ([Game Developer](https://www.gamedeveloper.com/design/finding-the-fun-in-bomb-defusal-with-i-keep-talking-and-nobody-explodes-i-)). An Overcooked reviewer saw the reverse: "I always knew things had gone horribly wrong when everyone stopped talking" ([PC Gamer, 2016](https://www.pcgamer.com/overcooked-review)). Lab work agrees. Making paired online strangers depend on each other raised closeness, and the gain "can be explained by the increase in conversational turns" ([Depping & Mandryk, 2017](https://doi.org/10.1145/3116595.3116639)).
*Do:* judge each chaos prototype by how much the pair talks, not by win rate.

**2. Three ingredients stop co-op going quiet: too many jobs, delays, and a disruption.**
Early Overcooked was lively for a minute, then "cooperation became fairly rote and cooperation unspoken." The fixes were "generally always more actions to perform than players available", then delays (a pot that cooks, then burns), and "Thirdly and most crucially, we experimented with adding disruptions: events which would change the rules midway through a level forcing players to rethink their strategy and importantly, to communicate." Controls stayed at one stick and two buttons ([Game Developer, 2016](https://www.gamedeveloper.com/design/game-design-deep-dive-building-truly-cooperative-play-in-i-overcooked-i-)).
*Do:* three or more jobs for two people, one thing that spoils if left, one upheaval.

**3. The upheaval should change who stands where, not what people must learn.**
The evidence splits here. PC Gamer's Overcooked 2 review calls the balloon kitchen that crashes into a sushi bar "outstanding" ([review](https://www.pcgamer.com/overcooked-2-review)). Its preview said that when a level transforms "you sort of just freeze and wait for it to end, like an earthquake", and that new recipes, stations and hazards with two minutes left "exhausts my brain more than hours of a competitive FPS" ([preview](https://www.pcgamer.com/beneath-overcooked-2s-charming-wrapper-is-a-brutal-co-op-romp)). One player's favourite was plainer: a divider on a turntable, visible from the start, until "We were spontaneously forced to swap roles" ([blog](https://bp-reviews.blogspot.com/2023/07/overcooked-2.html)). Ghost Town also eased the environment whenever it added a recipe ([MCV, 2017](https://mcvuk.com/development-news/the-develop-post-mortem-overcooked)).
*Do (inference):* keep verbs and goals fixed. Move the people. Warn them, then give a few seconds to regroup.

**4. Floor plans create cooperation more reliably than rules.**
With a counter down the middle, players "suddenly realise it would be far quicker to pass the onion to a friend and have them chop it, rather than walk all the way round on their own." Recipes made of linear steps led each person to do every step alone. The best ones were those "which players could prepare all the constituent parts separately and then bring together" ([RPS, 2016](https://www.rockpapershotgun.com/overcooked-interview)). Fully split maps left some players without enough to do, so Overcooked 2 added throwing ([Red Bull, 2018](https://www.redbull.com/us-en/overcooked-2-ghost-town-games-interview)). For a ready-made starting kit, AI researchers built five small two-player Overcooked layouts, each with its own coordination problem: cramped, lopsided, ring, fully split, and passing-beats-carrying ([NeurIPS 2019](https://proceedings.neurips.cc/paper_files/paper/2019/file/f5b1b89d98b7286673128a5fb112cb9a-Paper.pdf)).
*Do:* start from those five plans. Make passing faster than walking, and give a split pair a way to reach across.

**5. On one shared screen you cannot hide information. Split attention and access instead.**
Big Walk, [PC Gamer's 2026 game of the year](https://www.pcgamer.com/games/puzzle/big-walks-jake-strasser-on-the-making-of-pc-gamers-2026-goty), refuses same-screen play because it "only really works if players are physically separate from one another" ([FAQ](https://bigwalk.game/faq)). Hunting for whoever holds the thing you need fails too. The Spaceteam card game is weak with two, "because if the tool is not in your hand you already know it is in the other player's hand" ([review](https://www.kidsplayboardgames.com/games/spaceteam-card-game-review-co-op)). What works is being too busy to look. In PlateUp!, "The person working the kitchen rarely had time to actually look at the patron's orders and had to rely on the player waiting on them to bark out which orders they wanted first" ([Gideon's Gaming](https://gideonsgaming.com/plate-up-review)). In Split Fiction's motorbike chase, one steers while the other fights a phone captcha, "each player needing to focus but also struggling not to pay attention to the wild things the other is doing" ([SMH](https://www.smh.com.au/technology/video-games/video-game-auteur-s-latest-two-player-tale-is-another-bizarre-hit-20250228-p5lfw7.html)).
A shared view is a strength too: Stage Fright stays split-screen even online "because it does depend on being able to see what the other player is doing" ([PC Gamer, 2026](https://www.pcgamer.com/games/adventure/overcooked-broke-you-apart-and-stage-fright-is-there-to-put-you-back-together)).
*Do:* put what A needs to know beside B, across the screen, while A's own job demands A's eyes.

**6. A clock starts the talk. Too much clock ends it.**
Spaceteam needed one: "Without a global time limit, people just ended up with their spaceship in the middle of the screen, getting a few things right and a few things wrong" ([making-of](https://episodiccontentmag.com/2016/02/05/everybodyshake3)). Yet in an economics lab task, teams reached 69% efficiency with time to think and 56% under high time pressure, mostly because they failed to agree ([2025 study](https://www.sciencedirect.com/science/article/abs/pii/S0167268125002896)). One romantic partner found Overcooked's clock "too strenuous" even though the couple was succeeding ([ACM, 2026](https://dl.acm.org/doi/10.1145/3831343)). Good designs leave room. Overcooked 2 pairs "paused to discuss workflows before the timer started" ([FDG, 2026](https://dl.acm.org/doi/10.1145/3815598.3815674)). Dave the Diver's restaurant rush runs "without the risk of 'death'" ([The Verge](https://www.theverge.com/2023/10/25/23930889/dave-the-diver-nintendo-switch)). When Escape Academy's clock runs out, it offers five more minutes ([review](https://www.videogamesgood.com/post/review-escape-academy-bemuses-and-bewilders-beautifully)).
*Do:* let the pair start the clock. Make it a thing in the world. Make running out survivable.

**7. The best pressure is quietly managed, and music can carry much of it.**
Keep Talking distracts pairs who are doing well and holds back when they are struggling ([PCGamesN](https://www.pcgamesn.com/keep-talking-and-nobody-explodes/keep-talking-and-nobody-explodes-has-sold-over-200000-units-and-heres-how)). Kane: "We don't want to accelerate a death spiral; we want people to get those really exciting moments, where they defuse the bomb with two seconds left" ([Game Developer](https://www.gamedeveloper.com/design/finding-the-fun-in-bomb-defusal-with-i-keep-talking-and-nobody-explodes-i-)). Left 4 Dead holds a peak for 3-5 seconds, then relaxes for 30-45, and its "Algorithm adjusts pacing, not difficulty" ([Valve, 2009](https://cdn.akamai.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf)). In a small study (32 players), changing music speed changed felt stress but not performance ([CHI PLAY, 2023](https://dl.acm.org/doi/10.1145/3573382.3616085)).
*Do:* build a hidden pacing director, and raise tension with music before raising difficulty.

**8. Failure is funny when it is visible, avoidable, shared and brief.**
Overcooked dropped its three lives because players felt "that they were constantly failing" ([Game Developer, 2016](https://www.gamedeveloper.com/design/game-design-deep-dive-building-truly-cooperative-play-in-i-overcooked-i-)). Keep Talking's rule is that failure must come from an "avoidable mistake" ([GDC slides](https://media.gdcvault.com/gdc2016/Presentations/Kane_Ben_Designing_Asymmetric_Gameplay.pdf)). PEAK's co-developer says "failing is the funny part" ([Game Developer](https://www.gamedeveloper.com/design/what-developers-can-learn-from-the-indie-social-co-op-games-topping-the-steam-charts)). Two warnings. Jokes wear out: "The first time I accidentally tore off a door, it was hilarious. The 10th time was just frustrating" ([Tools Up! review](https://gideonsgaming.com/tools-up-review-a-fixer-upper-game/)). And when one person's slip sinks both, it "frequently causes blame and frustration" ([FDG, 2026](https://dl.acm.org/doi/10.1145/3815598.3815674), only 8 participants).
*Do:* let mistakes change the scene instead of ending it. Point the blame at the world.

**9. Length matters less than what a failure costs.**
One reviewer found replaying four-to-six-minute Overcooked rounds acceptable, but the long finale "too frustrating" after failing it at least four times by seconds ([Kinglink](https://kinglink-reviews.com/2018/06/29/overcooked-review)). Sources put that finale at [12](http://awkwardmixture.blogspot.com/2020/09/overcooked-fabulous-feast-for-friends.html), 15 or [17](https://overcooked.fandom.com/wiki/The_Peckening) minutes. Speed Crew's late 6-10 minute levels were "torture" to one player ([Metacritic](https://www.metacritic.com/game/speed-crew/user-reviews)). At three minutes, another was "only just getting into the swing of things as the clock runs out" ([XBLAFans](https://xblafans.com/overcooked-review-fast-food-88464.html)). A favourite Split Fiction bit "would have absolutely had diminishing returns if I'd needed to do it 10 times, or if the section was stretched out to five minutes instead of two" ([PC Gamer](https://www.pcgamer.com/games/adventure/split-fiction-review)).
*Do:* four to five minutes in total, built from ideas of one to two minutes, with a checkpoint at each.

**10. Roles appear on their own, then go stale.**
Lovers in a Dangerous Spacetime tried colour-coding items to players; it "didn't end up working", so players chose their own jobs ([Game Developer](https://www.gamedeveloper.com/design/co-op-communication-in-i-lovers-in-a-dangerous-spacetime-i-)). Left alone, though, Overcooked players "would just sit there in silence, do their job, and get through it", which is why the sliding ship exists ([Nintendo Life](https://www.nintendolife.com/features/interview-were-not-making-a-party-game-now-its-more-of-an-evening-thing-ghost-town-is-moving-on-from-overcooked)). Unrailed! uses scarcity: shared tools force players "to plan who does what and adapt on the fly" ([Co-Optimus](https://www.co-optimus.com/interview/2510/page/2/unrailed-2-back-on-track-developer-interview.html)).
*Do:* let pairs pick roles, then take the role away once.

**11. Two is a different game from four, and a better one for us.**
A Steam player: "2 players is like a well-oiled machine" and "both players are always busy", while with four "people don't know what to do" ([Steam](https://steamcommunity.com/app/448510/discussions/0/353916184355403084)). The cost is no spare hands. A lopsided map left "ONE player needing to: cook, give ingredients, AND wash dishes?" ([Steam](https://steamcommunity.com/app/448510/discussions/0/1620599015884726947)). Reports on overall difficulty with two conflict: one Unrailed! reviewer calls it "an impossible, stressful task for two" ([Gamecell](https://www.gamecell.co.uk/reviews/unrailed)), while a [Steam player](https://steamcommunity.com/app/1016920/discussions/3/3273563387052936790?l=brazilian) finds it fine. Load per seat looks like the better thing to tune (inference).
*Do:* count the work in each seat. Swap the heavy seat mid-chapter.

**12. The skill gap is the real difficulty setting.**
Ghost Town calls it "First to Fun": one player charges ahead. Oli De-Vine: "It feels bad from both sides, right?" Their answer: "The difficulty still comes from communication rather than from controls" ([Nintendo Life](https://www.nintendolife.com/features/interview-were-not-making-a-party-game-now-its-more-of-an-evening-thing-ghost-town-is-moving-on-from-overcooked)). Talk can beat skill. At conventions, Duncan watched teenage boys "play in complete silence, and they'd fail the level horribly", while an eight-year-old and her friend, "chatting the whole time", "played absolutely effortlessly" ([PC Gamer, 2026](https://www.pcgamer.com/games/adventure/overcooked-broke-you-apart-and-stage-fright-is-there-to-put-you-back-together)). The price of missing this: "I didn't enjoy Split Fiction because I could tell my wife was not enjoying it" ([TheGamer](https://www.thegamer.com/split-fiction-casual-it-takes-two-comparison)). A real-time clock can stop one player dictating every move, but it also cuts into table talk ([Analog Game Studies](https://analoggamestudies.org/2021/06/roleplaying-as-a-solution-to-the-quarterbacking-problem-of-cooperative-and-educational-games)).
*Do:* hard to agree on, easy to perform.

**13. Things with no easy name turn into private jokes, and those can pay off.**
Keep Talking's odd symbols gave one group "triangle spiderman" ([RPS](https://www.rockpapershotgun.com/keep-talking-and-nobody-explodes-review)). Big Walk builds its ending on this: it removes [voices and colours](https://www.polygon.com/big-walk-ending-explained), so friends must use codes they made themselves. A reviewer: "we'd invented our own, almost without knowing it" ([PC Gamer](https://www.pcgamer.com/games/puzzle/big-walk-review)).
*Do:* teach odd shapes in the first chaos chapter and bring them back in the last.

**14. Scores are for replay. In a story they mostly cost goodwill and time.**
Overcooked needed separate score boundaries for one to four players on 30-plus levels, and any small speed change meant redoing them all ([Game Developer, 2017](https://www.gamedeveloper.com/design/road-to-the-igf-ghost-town-games-i-overcooked-i-)). One pair met its star gates wishing for a third person to wash up ([forum](https://www.dayonepatch.com/topic/7973-my-gf-and-i-played-overcooked-for-the-first-time-yesterday-and-had-a-blast-but)). Speed Crew lets third place out of five move the story on ([Nintendo Life](https://www.nintendolife.com/news/2023/03/create-cars-and-cause-chaos-in-pit-crew-co-op-game-speed-crew)). Deep Rock Galactic "never, at any point, says somebody is better than someone else" ([PC Gamer](https://www.pcgamer.com/meet-one-of-the-last-positive-communities-left-in-gaming)).
*Do:* skip stars. Let the result colour the next scene, and offer chapter replay from the menu.

**15. Chaos lands harder when the story owns it.**
Overcooked opens on an apocalypse you lose, then sends you back in time to train ([Slant](https://www.slantmagazine.com/games/overcooked)). When KeyWe ties its obstacles to seasonal stories it "really soars" ([Slant](https://www.slantmagazine.com/games/keywe-review)).
*Do:* consider a short disaster they cannot win, then return to it at the end.

**16. Overcooked's makers now reject pure chaos, yet their new action scenes look like the weaker half.**
De-Vine: "Overcooked created a lot of interpersonal conflict, and that wasn't necessarily the intention" ([PC Gamer, 2026](https://www.pcgamer.com/games/puzzle/the-latest-trailer-for-stage-fright-a-spooky-new-adventure-from-the-creators-of-overcooked-shows-off-thrills-and-puzzles-across-two-worlds)). Their next game, Stage Fright, is a story for exactly two, due in 2027. Duncan: "What we didn't want is to create a purely chaotic game this time around" ([GamesRadar](https://www.gamesradar.com/games/co-op/what-we-didnt-want-was-to-create-a-purely-chaotic-game-this-time-around-overcooked-devs-on-stage-fright-being-a-new-kind-of-co-op-experience)). But the preview's action half "wasn't quite as memorable as the first's cerebral puzzling" ([GamesRadar](https://www.gamesradar.com/games/co-op/overcooked-devs-latest-stage-fright-trades-kitchen-chaos-for-co-op-adventure-and-after-an-hour-im-convinced-it-brings-the-togetherness-our-world-needs)), and [Nintendo Life](https://www.nintendolife.com/previews/hands-on-overcooked-devs-escape-room-puzzler-is-feeling-like-something-special) agreed.
*Do:* give every chaos chapter something to work out together. Speed alone will be the forgettable part.

## Mechanics catalog

| Mechanic | Who does what | Why it forces cooperation | Moment it creates |
|---|---|---|---|
| Central counter (Overcooked) | Ingredients one side, stove the other | Passing beats walking | The first time someone just hands it over |
| Sliding ship, turntable divider (Overcooked) | Same jobs, stations change sides | Your role physically leaves you | Instant, shouted job swap |
| Cook, then burn (Overcooked) | One fills, someone must return | The delay outlasts attention | A forgotten pot, a shared scramble |
| Orphan chore: dirty plates ([Superjump](https://www.superjumpmagazine.com/overcooked-how-design-creates-teamwork)) | Nobody is assigned | No visible timer, so nobody owns it | Sudden shortage at the worst time |
| One of each tool, train as clock (Unrailed!) | The whole team shares the axe and pickaxe | Scarcity means negotiation | Trading tools as track runs out |
| Crossed orders ([Spaceteam](https://episodiccontentmag.com/2016/01/29/everybodyshake2)) | Your order is for their panel | You cannot obey your own order | Overlapping shouts; sudden "everybody shake" |
| Bomb and manual (Keep Talking) | One sees, one knows | Neither half is enough | Private names for odd shapes |
| Four kinds of station, two crew ([Lovers](https://www.gamedeveloper.com/design/game-design-deep-dive-power-ups-in-i-lovers-in-a-dangerous-spacetime-i-)) | Run between turrets, engine, shield, super-weapon | Something is always unmanned | Calling for the empty post |
| Couch carry ([Moving Out 2](https://www.gamespew.com/2023/08/moving-out-2-review)) | Both hold one object | Movement needs agreement | "PIVOT!" |
| Lamp escort ([Stage Fright](https://gamerant.com/stage-fright-preview-hands-on-overcooked-developers)) | One steers a light, one walks under it | Your safety is in their hands; pause by standing in the light | Trust, then teasing |
| Partner-only backpack ([PEAK](https://www.gamedeveloper.com/business/peak-co-developer-aggro-crab-shares-lessons-in-friendslop)) | They fetch items off your back | Needing help is built into the body | Small favours all game long |
| Joke task mid-chase (Split Fiction) | One steers, one does something silly and fiddly | Two full-attention jobs | Laughing at the other half |
| Replay after the mission ([Space Alert](https://spaceshipadventures.com/case-studies/space-alert)) | Watch what you both did | Separates planning from consequence | Blame becomes a story |

## What goes wrong

- **Parallel solo work.** In Manic Mechanics, "Each player can happily do their own thing, oblivious to their pals" ([TheSixthAxis](https://www.thesixthaxis.com/2024/03/11/manic-mechanics-review)).
- **The controls become the enemy.** Late Moving Out 2 asks for finesse "that the over-the-top controls simply don't provide" ([TheSixthAxis](https://www.thesixthaxis.com/2023/08/11/moving-out-2-review)). Its two-person throw needs split-second timing, so one reviewer took the long way round ([Expansive](https://expansivedlc.com/moving-out-2-is-a-bigger-better-more-fun-sequel-that-gets-almost-all-of-its-ideas-just-right)).
- **Getting around becomes the job.** Late Overcooked 2 gimmicks were "making simply getting around a chore" ([Ars Technica](http://arstechnica.com/gaming/2018/08/overcooked-2-puts-some-icing-on-the-originals-delicious-co-op-cake)).
- **Gates.** PlateUp!'s creator on locked progress: "in a co-op environment it leads to blame and conflict with your friends" ([Nintendo Life](https://www.nintendolife.com/features/avoiding-co-op-frictions-and-frustrations-in-roguelite-restaurateur-plateup)).
- **Unfair respawns.** Split Fiction could drop players back "immediately into danger with no brief immunity" ([Variety](https://variety.com/2025/gaming/reviews/split-fiction-review-1236326926)).
- **The same loop again.** Once mastered, Keep Talking falls into "a chore-like rhythm" ([Ars Technica](https://arstechnica.com/gaming/2015/10/keep-talking-and-nobody-explodes-review-the-exact-opposite-of-a-bomb)). Operation: Tango repeats a solved maze four times: "Not really that rewarding" ([PC Gamer](https://www.pcgamer.com/solving-puzzles-as-a-spy-duo-in-operation-tango-is-fun-but-it-needs-to-up-the-suspense)).
- **Shared control that lasts.** In a lab game it lowered players' sense of competence and autonomy, while interdependence meant more talk and less frustration ([Emmerich & Masuch, 2017](https://dl.acm.org/doi/10.1145/3116595.3116606), abstract only).
- **Reading under pressure.** Ghost Town: "you'll be lucky to get even one person looking at the screen during any tutorial!" ([RPS](https://www.rockpapershotgun.com/overcooked-interview)).
- **The formula alone does not sell.** Speed Crew is 98% positive but shows only 67 Steam reviews ([Steam](https://store.steampowered.com/app/2367480/Speed_Crew)). Story and invention must carry us (inference).

## Implications for our game

All numbers below are starting values to test (inference), not published facts.

**Placement.** Use two or three chaos chapters in 60-90 minutes, never back to back. A good shape is a 90-second disaster at the start, one full chapter near the middle, and a finale that replays the opening with everything they have learned.

**Shape of one chapter (about five minutes).**

| Time | Beat | Rule |
|---|---|---|
| 0:00-0:30 | Calm look | Nothing moves until both players act together |
| 0:30-1:45 | First loop | Three jobs, one passing point, one thing that can spoil |
| 1:45-2:05 | Upheaval | 3-5 seconds of warning, sides swap, then a breath |
| 2:05-3:20 | Second loop | Same verbs, two overlapping delays, key information across the screen |
| 3:20-3:35 | Story beat | One line, hands briefly free |
| 3:35-4:20 | Both-together finish | Extra music layer; the director hides extra seconds |
| 4:20-5:00 | Cool-down | Characters mention what this pair actually did |

**Ten rules.**
1. One stick and at most two buttons. No precision jumps.
2. Never teach a new verb while the clock runs.
3. The clock is an object the pair can push back: rising water, a nearing train, a closing door.
4. A failure costs 60-90 seconds at most. Respawn beside the partner, briefly safe.
5. After two failures, quietly ease the pressure. After three, offer to carry on.
6. Results never block the story. They change a joke, a prop or a line.
7. No individual scores. A silly shared title is fine.
8. Each seat gets 40-60% of the work, and the upheaval swaps the heavy seat.
9. Show needs as large icons with both colour and shape. Mark each character clearly.
10. Each accident gets two or three variations and changes the scene.

**What to measure in playtests.** Longest silence, lines spoken per minute, laughs, share of work per seat, seconds lost per failure. Simulated players can check part of this: a run with one idle player should always fail, and neither seat should fall outside the 40-60% band.

**Three seeds worth prototyping (my ideas, any fiction).**
- *Turning house.* A room on a turntable. Each half holds jobs the other cannot reach, and every quarter turn swaps the halves.
- *Wrong desk.* Each player's instructions appear on the partner's side, for objects with no obvious names, while both have busy hands.
- *Fragile thing.* The pair carries one breakable object for 40 seconds through a place that is coming apart. Use it once.

**What I would leave out.** Star ratings, leaderboards, lives, a long finale, and random disasters. Overcooked's stars suit replay; ours is a story most pairs will play once.

**Still unknown.** How well attention-splitting works on one unsplit browser screen, where players can point. What first-try pass rate suits story co-op (I found no public figure). The size of the time-pressure effect in Emmerich & Masuch (paywalled). Whether Stage Fright's mostly clock-free approach succeeds.

## Sources

Every source is linked where it is used. The most useful are these.

- Ghost Town Games: [Game Developer deep dive, 2016](https://www.gamedeveloper.com/design/game-design-deep-dive-building-truly-cooperative-play-in-i-overcooked-i-); [RPS, 2016](https://www.rockpapershotgun.com/overcooked-interview); [MCV postmortem, 2017](https://mcvuk.com/development-news/the-develop-post-mortem-overcooked); [Red Bull, 2018](https://www.redbull.com/us-en/overcooked-2-ghost-town-games-interview); [Nintendo Life, 2026](https://www.nintendolife.com/features/interview-were-not-making-a-party-game-now-its-more-of-an-evening-thing-ghost-town-is-moving-on-from-overcooked); [PC Gamer, 2026](https://www.pcgamer.com/games/adventure/overcooked-broke-you-apart-and-stage-fright-is-there-to-put-you-back-together); [VGC, 2026](https://www.videogameschronicle.com/features/overcooked-creators-next-delightful-co-op-game-stage-fright-feels-like-their-next-surprise-hit)
- Assist options worth copying: [Overcooked! All You Can Eat](https://www.team17.com/news/overcooked-all-you-can-eat-updated-faqs)
- Keep Talking and Nobody Explodes: [GDC slides, 2016](https://media.gdcvault.com/gdc2016/Presentations/Kane_Ben_Designing_Asymmetric_Gameplay.pdf); [Game Developer](https://www.gamedeveloper.com/design/finding-the-fun-in-bomb-defusal-with-i-keep-talking-and-nobody-explodes-i-); [a feature cut because it stopped the talking](https://allenwp.com/blog/2023/03/01/cutting-features-that-were-too-fun-in-keep-talking-and-nobody-explodes)
- Research: [Depping & Mandryk, 2017](https://doi.org/10.1145/3116595.3116639); [Harris & Hancock, 2019](https://dl.acm.org/doi/fullHtml/10.1145/3290605.3300239); [Emmerich & Masuch, 2017](https://dl.acm.org/doi/10.1145/3116595.3116606); [Overcooked 2 and It Takes Two compared, 2026 (8 participants)](https://dl.acm.org/doi/10.1145/3815598.3815674); [couples and games, 2026](https://dl.acm.org/doi/10.1145/3831343)
- Pacing: [Left 4 Dead AI Director, 2009](https://cdn.akamai.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf); [Dave the Diver on contrasting loops](https://screenrant.com/dave-diver-game-interview)
