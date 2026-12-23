#!/usr/bin/env bash
# Round replay (docs/parity-mac/round-replay.md): one whole Battle Factory round on the real ROM and the engine's round orchestrator, compared at the start of
# every battle and turn by turn. Chain: request (battle number 0 of the challenge) -> tools/audio/romRoundDriver.py (lab staging of battle 1, then the ROM plays
# the round; at each battle start it runs the engine's `round` mode for the decisions) -> `round-compare`.
# Usage (cwd = workspace/): REPLAY_OUT=/abs/outdir tools/audio/romRoundReplay.sh SEED [POLICY [SWAP [CHALLENGE]]]
#   POLICY census (default) | ai-v1 | random-v1.  SWAP never (default) | weakest | random.  CHALLENGE 0..7 (0-based; default: the census mapping's challenge).
#   REPLAY_SCENE=on|off (default off). REPLAY_FRAME_BUDGET / REPLAY_DRIVE_FRAMES: engine frame budget / ROM frame cap per battle.
#   REPLAY_PROMPT_DELAY=K@N: wait K more frames at the swap prompt after battle N (0-based) before answering; the ID gets -dK@N.
#   ROM_REPLAY_SWAP_OVERRIDE=N:player|enemy: after battle N (0-based) cancel the swap (YES, then back out at that list); the ID gets -oN-LIST.
#   REPLAY_ROUNDS=R: R rounds back to back (the ROM plays the Lobby and each new draft; a lost round is followed by a new challenge); the ID gets -rR.
#   REPLAY_DRAFT=strongest: the draft rule (default first); REPLAY_SEARCH=N: the engine tries up to N plays of a battle it would lose (--search-wins);
#   REPLAY_STOP_ON_LOSS=1: stop at the first lost round; REPLAY_STAGE_RENTS=N: start from rent count N. Each adds to the ID (-draftS, -sN, -stop, -rentsN).
#   REPLAY_LOBBY=1: also compare the Lobby at the end of every round (BP awarded and total, symbols, streak and rents, text lines; not modelled ones reported); -lobby.
#   REPLAY_GOON=N:record|rest|retire: take that GO ON menu item after battle N (0-based over the run; RECORD answers NO, REST answers the save and quit YES, the game soft-resets and
#     the driver presses through the title and Continue to the resumed challenge, RETIRE ends the round and compares the Lobby); -gN-ITEM.
#   REPLAY_SUMMARY=N: after battle N (0-based over the run) open the SUMMARY of the own Pokemon the swap policy gives up, close it, then decide; -sumN.
#   REPLAY_REFUSE=N: after battle N first pick a beaten-trainer Pokemon whose species a kept Pokemon holds (the ROM refuses it), then make the policy's choice; -refN.
#     REPLAY_REFUSE=N:stage: when no such pick exists (a real run's trainer Pokemon never match a rental), copy the trainer's first Pokemon over a kept slot for the refused pick, restore it after; -refN-stage.
#     Both need a swap policy that swaps (weakest|random) and name no screen when there is none to use (the cmp says so).
#   REPLAY_DRAFT_SUMMARY=R[:slot[:rents]]: in the draft of round R (1-based over the run, R >= 2; needs REPLAY_ROUNDS >= R) open the SUMMARY of rental candidate `slot` (0..5, default 0)
#     once `rents` rentals (0..2, default 0) are taken, close it, then draft as the policy does; -dsumR[-slot[-rents]]. Off by default: nothing changes when unset.
#   REPLAY_SUMMARY_KEYS=K,K,... (rpa20, needs REPLAY_SUMMARY): the same key list syntax on the swap screen's open SUMMARY (SUMMARY_MODE_NORMAL: page / mon keys, A on a Moves page opens the select, UP / DOWN / B in it, A on CANCEL;
#     rpa23: an A on a move starts the move position switch: UP / DOWN move the second selector, A on another row swaps the two moves, A on the same row or B leaves it; 1..12 keys; the ID gets -sumk<first letters>).
#     rpa27: a mon change (UP / DOWN) moves the swap list cursor; the swap then replaces the last viewed own slot on both sides (compare row swapSlot).
#   REPLAY_DRAFT_SUMMARY2=slot:rents (rsd2, needs REPLAY_DRAFT_SUMMARY): a second view in the same draft, after more rentals (rents 1..2, above the first view's; slot not a rented one: >= rents); -v2-slot-rents.
#   REPLAY_DRAFT_SUMMARY2_KEYS=K,K,... (rpa20, needs REPLAY_DRAFT_SUMMARY2): the same key list syntax on the second view's open summary screen; the ID gets -k2<first letters>.
#   REPLAY_DRAFT_SUMMARY_KEYS=K,K,... (rpa6, needs REPLAY_DRAFT_SUMMARY): 1..8 page / mon presses (LEFT|RIGHT = page, UP|DOWN = mon) on the first view's open summary screen, each at the first advance the ROM
#     takes it; the compare adds per press the advances to the next input, the page and mon shown, the LCG draws; -kRRLDU (first letters).
#   REPLAY_DRAFT_MENU=R:close|others|deselect (rpa1): in the draft of round R (R >= 2) a menu variant the policy never plays, before any rental; -dmenu<R-variant>.
#     rpa8: R:decline[:a|b] (rent three, then NO at the confirm via A or B, D12) and R:noop[:KEYS[:rents]] (KEYS = UP+DOWN+L+R+SELECT+START or a subset, rents 0..2 first; L is skipped when the save's button mode is L=A, D4).
#   REPLAY_DRAFT_REFUSE=R[:slot][:stage] (rpa10): in the draft of round R (R >= 2) rent the first pick, then RENT a second Pokemon of its species (the generator lets one pair through, battle_factory.c:571-577:
#     ~3 drafts in 100): the screen refuses it (D11, STATE_CHOOSE_MONS_INVALID), A dismisses the message, then the policy drafts; slot 0..5 = the refused one. Without `stage` it applies only when the real draft holds
#     such a pair; `stage` writes one into the six set ids before the screen builds its Pokemon when it does not. The same --draft-menu view as REPLAY_DRAFT_MENU (set one); -drefuseR[-slot][-stage].
#   REPLAY_DRAFT_HOLD=R:dir:frames[:early[:rents]] (rpa1, rpa1b): in the draft of round R (R >= 2) hold dir (LEFT|RIGHT|UP|DOWN) for `frames` advances before any rental (the ROM's auto-repeat runs), then release;
#     rents (0..2, default 0; rpa1b): that many rentals first (slot 0, then RIGHT and slot 1), so the held cursor runs with rented balls (their Random() rolls); with rents the compare adds the `rolls` row; -dholdR-DIR-FRAMES-EARLY-RENTS.
#     early (0..60): first A, B at the menu's first input, and the hold starts that many advances after the B (the mon pic still closing); -dholdR-DIR-FRAMES[-EARLY].
#   REPLAY_GOON_VARIANT=N:wander|b|rest-no|retire-no|record-yes[,N:variant] (rpa9): after battle N (0-based over the run) a GO ON menu action no policy plays (cursor wander, B, NO on REST / RETIRE, YES on RECORD), then GO ON;
#     the compare adds per press the frames to the next input and the LCG draws (engine: the same plan through FactorySession.tick); -gvN-variant.
#   REPLAY_BATTLE_ACTION=N:T:bag|run-no|run-b|run-yes[,N:T:action] (rpa9): in battle N (0-based over the run) at turn T (0-based) open BAG and dismiss it, or RUN then NO / B / YES (YES forfeits the match), then the normal
#     decision; the compare adds the frames from the press to the next accepted input and the LCG draws (a forfeit: the round's end too); -baN-T-action.
#     rpa11: party-b | party-cancel | party-wander | party-sub-b | party-summary: POKEMON, then the party menu's own presses (B; CANCEL, A; DOWN x3, UP x2, B; A on slot 1 and B out of its window, B; A, SUMMARY, RIGHT x2, DOWN, B, B, B), each when its
#     screen takes input; the compare adds per press the screen and the cursor after it; ROM_REPLAY_ACTION_PROBE=n sends one RIGHT n frames after the last press.
#   REPLAY_SYMBOLS=1|2: the player holds the silver (and gold) Factory symbol; the ID gets -gold / -sym2. REPLAY_HEARD=S,G: the heard-speech bits; -hS-G.
#   REPLAY_MOVESWITCH=N:a:b[,N:a:b]: in battle N (0-based over the run) swap move slots a and b with SELECT at the first fight menu, then pick the policy's move where it landed; -mswN-a-b.
#   REPLAY_SWAP_VARIANT=N:no-accept|no-quit|rechoose|menu-b|updown[:hold[:frames]] (rpa4): after battle N (0-based over the run) a swap-screen action no policy plays (NO at "Accept?", NO at "Quit swapping?", the option popup's RECHOOSE or B,
#     UP/DOWN on the own list, or DOWN held), then the policy goes on (several, comma-separated, at different battles: one run, several views); the compare adds the screen's frames, draws and cursors; -swvN-variant.
#   REPLAY_GAP=1: record each between-battle gap (ROM frames and LCG steps from the inBattle clear to the trainer roll, events, presses); -gap. REPLAY_DWELL=K@N:goon|postwin|room|intro: hold the presses K frames on that screen after battle N (intro, rpa3d: from the battle room's first frame, the walk-in and the intro text); -dwK@N-screen. With either, the gap also records the battle start (rpa3d: the enemy personalities, the transition, gRngValue at inBattle).
# Writes OUTDIR/ID.cmp.json (ID = SEED-POLICY-SWAP[-cC][-on]), keeps OUTDIR/ID.drive.json and OUTDIR/ID.d/ (setups, engine.json), appends "ID rc=N" to done.txt.
# rc: 11 request, 14 ROM round drive, 16 compare.
#     rpa14: summary-pages | summary-move | summary-mon: the same visit to slot 1's SUMMARY (A, SUMMARY, A), then on the screen RIGHT x4 + LEFT x4 | RIGHT x2, A and the move select's UP / DOWN / A / B (and the contest page) | UP / DOWN / page keys; out by B, B, B. Each press when RAM says the screen (msel: Task_HandleInput_MoveSelect) takes input.
set -uo pipefail
SC=${REPLAY_SCENE:-off}
D=${REPLAY_OUT:?set REPLAY_OUT to an absolute output directory}; mkdir -p "$D"
S=$1; P=${2:-census}; W=${3:-never}; C=${4:-${ROM_REPLAY_CHALLENGE:-}}
ID="$S-$P-$W"; [ -n "$C" ] && ID="$ID-c$C"; [ "$SC" = on ] && ID="$ID-on"; [ -n "${REPLAY_PROMPT_DELAY:-}" ] && ID="$ID-d$REPLAY_PROMPT_DELAY"; G=${REPLAY_SYMBOLS:-0}; [ "$G" = 1 ] && ID="$ID-gold"; [ "$G" = 2 ] && ID="$ID-sym2"; [ -n "${REPLAY_HEARD:-}" ] && ID="$ID-h${REPLAY_HEARD/,/-}"; [ -n "${ROM_REPLAY_SWAP_OVERRIDE:-}" ] && ID="$ID-o${ROM_REPLAY_SWAP_OVERRIDE/:/-}"; R=${REPLAY_ROUNDS:-1}; [ "$R" != 1 ] && ID="$ID-r$R"
[ -n "${REPLAY_DRAFT:-}" ] && ID="$ID-draft$REPLAY_DRAFT"; [ -n "${REPLAY_SEARCH:-}" ] && ID="$ID-s$REPLAY_SEARCH"; [ "${REPLAY_STOP_ON_LOSS:-0}" = 1 ] && ID="$ID-stop"
[ -n "${REPLAY_STAGE_RENTS:-}" ] && ID="$ID-rents$REPLAY_STAGE_RENTS"
[ "${REPLAY_LOBBY:-0}" = 1 ] && ID="$ID-lobby"; [ -n "${REPLAY_GOON:-}" ] && ID="$ID-g${REPLAY_GOON/:/-}"
[ -n "${REPLAY_SUMMARY_KEYS:-}" ] && ID="$ID-sumk$(echo "${REPLAY_SUMMARY_KEYS//,/ }" | tr a-z A-Z | sed 's/\([A-Z]\)[A-Z]*/\1/g; s/ //g')"
[ -n "${REPLAY_SUMMARY:-}" ] && ID="$ID-sum$REPLAY_SUMMARY"; [ -n "${REPLAY_REFUSE:-}" ] && ID="$ID-ref${REPLAY_REFUSE/:/-}"
[ -n "${REPLAY_DRAFT_SUMMARY:-}" ] && ID="$ID-dsum${REPLAY_DRAFT_SUMMARY//:/-}"
[ -n "${REPLAY_MOVESWITCH:-}" ] && ID="$ID-msw${REPLAY_MOVESWITCH//[:,]/-}"
[ "${REPLAY_GAP:-0}" = 1 ] && ID="$ID-gap"; [ -n "${REPLAY_DWELL:-}" ] && ID="$ID-dw${REPLAY_DWELL/:/-}"
[ -n "${REPLAY_DRAFT_SUMMARY_KEYS:-}" ] && ID="$ID-k$(echo "${REPLAY_DRAFT_SUMMARY_KEYS//,/ }" | tr a-z A-Z | sed 's/\([A-Z]\)[A-Z]*/\1/g; s/ //g')"
[ -n "${REPLAY_DRAFT_SUMMARY2:-}" ] && ID="$ID-v2-${REPLAY_DRAFT_SUMMARY2//:/-}"
[ -n "${REPLAY_DRAFT_SUMMARY2_KEYS:-}" ] && ID="$ID-k2$(echo "${REPLAY_DRAFT_SUMMARY2_KEYS//,/ }" | tr a-z A-Z | sed 's/\([A-Z]\)[A-Z]*/\1/g; s/ //g')"
[ -n "${REPLAY_DRAFT_HOLD:-}" ] && ID="$ID-dhold${REPLAY_DRAFT_HOLD//:/-}"
[ -n "${REPLAY_DRAFT_MENU:-}" ] && ID="$ID-dmenu${REPLAY_DRAFT_MENU//:/-}"
if [ -n "${REPLAY_DRAFT_REFUSE:-}" ]; then
  [ -n "${REPLAY_DRAFT_MENU:-}" ] && { echo "REPLAY_DRAFT_REFUSE and REPLAY_DRAFT_MENU are one --draft-menu view; set one" >&2; exit 2; }
  ID="$ID-drefuse${REPLAY_DRAFT_REFUSE//:/-}"; REPLAY_DRAFT_MENU="${REPLAY_DRAFT_REFUSE%%:*}:refuse${REPLAY_DRAFT_REFUSE#"${REPLAY_DRAFT_REFUSE%%:*}"}"
fi
[ -n "${REPLAY_SWAP_VARIANT:-}" ] && ID="$ID-swv${REPLAY_SWAP_VARIANT//[:,]/-}"
[ -n "${REPLAY_GOON_VARIANT:-}" ] && ID="$ID-gv${REPLAY_GOON_VARIANT//[:,]/-}"
[ -n "${REPLAY_BATTLE_ACTION:-}" ] && ID="$ID-ba${REPLAY_BATTLE_ACTION//[:,]/-}"
T="$D/$ID"
export ROM_REPLAY_POLICY=$P ROM_REPLAY_SYMBOLS=$G ROM_REPLAY_ROUND=1 ROM_REPLAY_CHALLENGE=$C ROM_REPLAY_SWAP=$W
NODE="node --experimental-strip-types --no-warnings tools/integration/soundCensusRomReplay.ts"
PROBE="python3 tools/run-mgba-probe.py --max-log-bytes 8192"
rm -f "$T".{req,drive,cmp}.json "$T".drive.json.log; rm -rf "$T.d"
run() {
  ROM_REPLAY_DRAFT=${REPLAY_DRAFT:-first} $NODE request --seed="$S" --scene="$SC" --round=1 --out="$T.req.json" || return 11
  $PROBE "$T.drive.json" -- python3 tools/audio/romRoundDriver.py "$T.drive.json" "$T.req.json" --seed "$S" --profile "$SC" --policy "$P" --swap "$W" \
    --dir "$T.d" ${C:+--challenge "$C"} ${REPLAY_PROMPT_DELAY:+--prompt-delay "$REPLAY_PROMPT_DELAY"} --symbols "$G" ${REPLAY_HEARD:+--heard "$REPLAY_HEARD"} --rounds "$R" ${REPLAY_DRAFT:+--draft "$REPLAY_DRAFT"} ${REPLAY_SEARCH:+--search-wins "$REPLAY_SEARCH"} \
    $([ "${REPLAY_STOP_ON_LOSS:-0}" = 1 ] && echo --stop-on-loss) ${REPLAY_STAGE_RENTS:+--stage-rents "$REPLAY_STAGE_RENTS"} $([ "${REPLAY_LOBBY:-0}" = 1 ] && echo --lobby 1) ${REPLAY_GOON:+--goon "$REPLAY_GOON"} ${REPLAY_SUMMARY:+--summary "$REPLAY_SUMMARY"} ${REPLAY_SUMMARY_KEYS:+--summary-keys "$REPLAY_SUMMARY_KEYS"} ${REPLAY_REFUSE:+--refuse "$REPLAY_REFUSE"} ${REPLAY_DRAFT_SUMMARY:+--draft-summary "$REPLAY_DRAFT_SUMMARY"} ${REPLAY_DRAFT_SUMMARY2:+--draft-summary2 "$REPLAY_DRAFT_SUMMARY2"} ${REPLAY_DRAFT_SUMMARY_KEYS:+--draft-summary-keys "$REPLAY_DRAFT_SUMMARY_KEYS"} ${REPLAY_DRAFT_SUMMARY2_KEYS:+--draft-summary2-keys "$REPLAY_DRAFT_SUMMARY2_KEYS"} ${REPLAY_DRAFT_HOLD:+--draft-hold "$REPLAY_DRAFT_HOLD"} ${REPLAY_DRAFT_MENU:+--draft-menu "$REPLAY_DRAFT_MENU"} ${REPLAY_SWAP_VARIANT:+--swap-variant "$REPLAY_SWAP_VARIANT"} ${REPLAY_MOVESWITCH:+--move-switch "$REPLAY_MOVESWITCH"} ${REPLAY_GOON_VARIANT:+--goon-variant "$REPLAY_GOON_VARIANT"} ${REPLAY_BATTLE_ACTION:+--battle-action "$REPLAY_BATTLE_ACTION"} $([ "${REPLAY_GAP:-0}" = 1 ] && echo --gap 1) ${REPLAY_DWELL:+--dwell "$REPLAY_DWELL"} ${REPLAY_DRIVE_FRAMES:+--frames "$REPLAY_DRIVE_FRAMES"} ${REPLAY_FRAME_BUDGET:+--frame-budget "$REPLAY_FRAME_BUDGET"} >/dev/null 2>&1 || return 14
  $NODE round-compare --seed="$S" --engine="$T.d/engine.json" --drive="$T.drive.json" ${REPLAY_DRAFT_SUMMARY:+--draft-summary="$REPLAY_DRAFT_SUMMARY"} ${REPLAY_DRAFT_SUMMARY2:+--draft-summary2="$REPLAY_DRAFT_SUMMARY2"} ${REPLAY_DRAFT_SUMMARY_KEYS:+--draft-summary-keys="$REPLAY_DRAFT_SUMMARY_KEYS"} ${REPLAY_DRAFT_SUMMARY2_KEYS:+--draft-summary2-keys="$REPLAY_DRAFT_SUMMARY2_KEYS"} ${REPLAY_DRAFT_HOLD:+--draft-hold="$REPLAY_DRAFT_HOLD"} ${REPLAY_DRAFT_MENU:+--draft-menu="$REPLAY_DRAFT_MENU"} ${REPLAY_MOVESWITCH:+--move-switch="$REPLAY_MOVESWITCH"} ${REPLAY_GOON_VARIANT:+--goon-variant="$REPLAY_GOON_VARIANT"} ${REPLAY_BATTLE_ACTION:+--battle-action="$REPLAY_BATTLE_ACTION"} --out="$T.cmp.json" >/dev/null || return 16
}
run 2> "$T.stderr"; rc=$?
echo "$ID rc=$rc" >> "$D/done.txt"
