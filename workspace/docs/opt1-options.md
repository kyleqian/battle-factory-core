# opt1: the website's options (first-line Lobby, animations switch, 2x with sound, Battle Points, battle record)

Kyle, 2026-12-24/25. Library changes only; without the new options and calls the game is the same frame by frame.

- **`lobby: "first-line"`** (`FactoryLobbyMode`). After a round the ROM's own Lobby plays up to the press that leaves the attendant's
  first message ("Thank you for participating!", or the seven-win congratulations / the Factory Head's line). On that press a result
  hold starts (`src/engine/resultHold.ts`) with the picture kept (`keepsPicture`) instead of black, and `result-screen` tells the host to
  put its card on it. Everything the ROM says after that line (Battle Points, "your Pokémon", the save) is not shown: the site has no use
  for it. A won round's carry (streak, symbols, points, rents) is banked when the hold is left, as in `"skip"`. A retire's
  `challenge-end` comes with the hold. The host must not put its card up on a timer: the hold waits for the player's press.
- **`FactoryGame.setBattleScene("on" | "off")`**: the BATTLE SCENE option from the next battle on. The change is one frame of a button
  chord no player can press, written into the trace (`src/engine/hostCommand.ts`); `tick` takes it as a command and reads the frame
  before's buttons again. Trace format, resume and `replayChallenge` need nothing new, but an older engine build would read the chord as
  buttons: a trace belongs to its build, as always.
- **`setSpeed(2)` is heard** (`AudioPlayer.setRate`): event times and fades run at twice the pace, sounds and music keep their pitch and
  length; a fanfare still sounding when the music comes back is let go. Above 2 it stays silent (ffw1).
- **`ReplayResult.battlePoints`**: the points the challenge's finished rounds awarded (`frontier_givepoints`), 9,999 at most.
- **`replayChallenge({ record: true })`** adds `record` (`src/battleRecord.ts`, types in `src/factoryContract.ts`): each draft's six and the
  picks, both teams of every battle, every choice with the legal options and the field before it, what happened, the swaps. Names, no ids.

Tests: `tests/opt1FirstLineLobby.test.ts`, `tests/opt1SceneSwitchRecord.test.ts`, two cases in `tests/ffw1FastForward.test.ts`.
