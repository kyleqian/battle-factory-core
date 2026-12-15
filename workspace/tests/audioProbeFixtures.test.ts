import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Hermetic schema + invariants for the ROM sound-event probe fixtures (docs/s11-audio-design.md section 2).
// No emulator: the fixtures are the committed output of tools/audio/soundEventProbe.py (stepping reference mode).

const fixtureDir = new URL("../tools/audio/fixtures/", import.meta.url);
const songsHeader = readFileSync(new URL("../reference/pokeemerald/include/constants/songs.h", import.meta.url), "utf8");

const songIds = new Map<string, number>();
for (const m of songsHeader.matchAll(/^#define (SE_\w+|MUS_\w+|PH_\w+)\s+(\d+)/gm)) songIds.set(m[1]!, Number(m[2]));

type Row = Record<string, unknown> & { frame: number; kind: string; id: number | null; name: string | null; pan: number | null; noop?: boolean };
interface Fixture {
  schema: string;
  window: string;
  profile: string;
  frames: number;
  from?: number;
  hooks: Record<string, string>;
  mode: string;
  events: Row[];
  calls?: Array<{ fn: string; frame: number; noop?: boolean }>; // absent in the aud242b fixtures (saved without the call log)
}

// "pan" = SE12PanpotControl (a running SE re-panned, e.g. CalculatePanIncrement in aud242b flamethrower / icywind)
const EVENT_KINDS = ["se", "bgm", "fanfare", "cry", "stop", "duck", "fade", "continue", "pan"];
const PLAYERS = ["BGM", "SE1", "SE2", "SE3", "cry"];
const FADE_DIRS = ["out", "out-temporary", "in"];
const PLAYED_KINDS = ["se", "bgm", "fanfare"];
const PLAYER_KINDS = ["stop", "duck", "fade", "continue"];

const files = readdirSync(fixtureDir).filter((f) => f.endsWith(".json")).sort();
const fixtures = files.map((f) => [f, JSON.parse(readFileSync(new URL(f, fixtureDir), "utf8")) as Fixture] as const);

describe("audio probe fixtures", () => {
  it("covers the draft, swap, decline and summary windows and both scene profiles of the battle windows", () => {
    expect(files).toEqual([
      "adp1s-beatup-player.json",
      "adp1s-rocksmash-player.json",
      "adp1s-withdraw-player.json",
      "aud241c-brain-off-window.json",
      "aud241c-brain-on-window.json",
      "aud241c-loss-off-window.json",
      "aud241c-loss-on-window.json",
      "aud241c-win-off-window.json",
      "aud241c-win-on-window.json",
      "aud242a-agility-player.json",
      "aud242a-ember-player.json",
      "aud242a-psybeam-player.json",
      "aud242a-razorleaf-player.json",
      "aud242a-slam-player.json",
      "aud242a-slash-opponent.json",
      "aud242a-swift-opponent.json",
      "aud242a-swordsdance-opponent.json",
      "aud242b-aurorabeam-player.json",
      "aud242b-crunch-player.json",
      "aud242b-dragonrage-opponent.json",
      "aud242b-dragonrage-player.json",
      "aud242b-flamethrower-opponent.json",
      "aud242b-haze-player.json",
      "aud242b-hijumpkick-opponent.json",
      "aud242b-hijumpkick-player.json",
      "aud242b-hyperbeam-player.json",
      "aud242b-hyperfang-player.json",
      "aud242b-icebeam-opponent.json",
      "aud242b-icywind-opponent.json",
      "aud242b-machpunch-opponent.json",
      "aud242b-megapunch-opponent.json",
      "aud242b-megapunch-player.json",
      "aud242b-shadowball-player.json",
      "aud242b-thunder-opponent.json",
      "aud242b-thunderbolt-player.json",
      "aud242c-aurorabeam-player.json",
      "aud242c-cosmicpower-player.json",
      "aud242c-crunch-player.json",
      "aud242c-dragonclaw-opponent.json",
      "aud242c-fireblast-player.json",
      "aud242c-flamethrower-opponent.json",
      "aud242c-flamethrower-player.json",
      "aud242c-flatter-player.json",
      "aud242c-hyperbeam-opponent.json",
      "aud242c-hyperbeam-player.json",
      "aud242c-hyperfang-player.json",
      "aud242c-icebeam-opponent.json",
      "aud242c-icywind-opponent.json",
      "aud242c-machpunch-opponent.json",
      "aud242c-machpunch-player.json",
      "aud242c-metalsound-opponent.json",
      "aud242c-psybeam-player.json",
      "aud242c-superpower-player.json",
      "aud242c-sweetscent-player.json",
      "aud242d-calmmind-player.json",
      "aud242d-doubleedge-player.json",
      "aud242d-hail-player.json",
      "aud242d-icywind-opponent.json",
      "aud242d-metalclaw-player.json",
      "aud242d-steelwing-player.json",
      "aud242d-sunnyday-player.json",
      "aud242d-thunderbolt-player.json",
      "aud242e-absorb-player.json",
      "aud242e-counter-player.json",
      "aud242e-doubleedge-player.json",
      "aud242e-gigadrain-player.json",
      "aud242e-megadrain-player.json",
      "aud242e-overheat-player.json",
      "aud242e-poisonfang-player.json",
      "aud242e-poisontail-player.json",
      "aud242e-rocktomb-player.json",
      "aud242e-rollingkick-player.json",
      "aud242e-sludge-player.json",
      "aud242e-thunderbolt-player.json",
      "aud242e-toxic-player.json",
      "aud242e-watergun-player.json",
      "aud242e-waterpulse-player.json",
      "aud242f-growth-player.json",
      "aud242f-headbutt-player.json",
      "aud242f-hiddenpower-player.json",
      "aud242f-horndrill-player.json",
      "aud242f-icebeam-player.json",
      "aud242f-icepunch-player.json",
      "aud242f-swagger-player.json",
      "aud242g-bubblebeam-player.json",
      "aud242g-dreameater-player.json",
      "aud242g-triattack-player.json",
      "aud242h-bodyslam-player.json",
      "aud242h-psychic-player.json",
      "aud242i-faint-opponent.json",
      "aud242i-faint-player.json",
      "aud242i-sludge-opponent.json",
      "aud242i-sludge-player.json",
      "aud242j-dig-player.json",
      "aud242j-silverwind-opponent.json",
      "aud242j-silverwind-player.json",
      "aud242j-struggle-player.json",
      "aud242k-ancientpower-player.json",
      "aud242k-crunch-player.json",
      "aud242k-firepunch-player.json",
      "aud242k-lovelykiss-player.json",
      "aud242k-recover-player.json",
      "aud242k-safeguard-player.json",
      "aud242k-scaryface-player.json",
      "aud242k-smokescreen-player.json",
      "aud242k-wish-player.json",
      "aud242k-yawn-player.json",
      "aud242l-blizzard-bulbasaur-bulbasaur-opponent.json",
      "aud242l-blizzard-bulbasaur-charizard-opponent.json",
      "aud242l-blizzard-bulbasaur-fearow-player.json",
      "aud242l-blizzard-fearow-bulbasaur-opponent.json",
      "aud242m-flail-player.json",
      "aud242m-frustration-player.json",
      "aud242m-return-player.json",
      "aud242n-confuseray-opponent.json",
      "aud242n-confuseray-player.json",
      "aud242n-spark-opponent.json",
      "aud242n-spark-player.json",
      "aud242o-dive-player.json",
      "aud242o-petaldance-player.json",
      "aud242o-rollout-player.json",
      "aud242o-rollout5-player.json",
      "aud242p-encore-player.json",
      "aud242p-flatter-player.json",
      "aud242p-karatechop-player.json",
      "aud242p-leafblade-player.json",
      "aud242p-mistball-player.json",
      "aud242p-revenge-player.json",
      "aud242p-reversal-player.json",
      "aud242p-taunt-player.json",
      "aud242q-extrasensory-player.json",
      "aud242q-furycutter-player.json",
      "aud242q-iceball5-player.json",
      "aud242q-secretpower-player.json",
      "aud242q-superfang-player.json",
      "aud242r-curse-player.json",
      "aud242r-eruption-player.json",
      "aud242r-healbell-player.json",
      "aud242r-moonlight-player.json",
      "aud242r-spikecannon-player.json",
      "aud250-focuspunch-opponent.json",
      "aud250-focuspunch-player.json",
      "aud250-leechseed-opponent.json",
      "aud250-leechseed-player.json",
      "aud252-hail-damage-player.json",
      "aud253-ai-switch-2741-off.json",
      "aud253-lowhp-switchin-2-on.json",
      "aud254-forced-sendin-237-off.json",
      "aud254-forced-sendin-237-on.json",
      "aud257-cosmicpower-player.json",
      "aud258-seismictoss-player.json",
      "aud258-seismictossstrong-player.json",
      "aud258-shockwave-player.json",
      "aud258-shockwavelow-player.json",
      "aud258-torment-player.json",
      "aud259-block-opponent.json",
      "aud259-block-player.json",
      "aud259-crabhammer-player.json",
      "aud259-dynamicpunch-player.json",
      "aud259-fakeout-player.json",
      "aud259-softboiled-player.json",
      "aud260-aircutter-opponent.json",
      "aud260-aircutter-player.json",
      "aud260-brickbreak-player.json",
      "aud260-glare-player.json",
      "aud260-recycle-player.json",
      "aud260-willowisp-opponent.json",
      "aud260-willowisp-player.json",
      "aud261-aromatherapy-opponent.json",
      "aud261-aromatherapy-player.json",
      "aud261-covet-opponent.json",
      "aud261-covet-player.json",
      "aud261-extremespeed-opponent.json",
      "aud261-extremespeed-player.json",
      "aud261-flamewheel-opponent.json",
      "aud261-flamewheel-player.json",
      "aud261-gust-opponent.json",
      "aud261-gust-player.json",
      "aud261-milkdrink-opponent.json",
      "aud261-milkdrink-player.json",
      "aud261-needlearm-opponent.json",
      "aud261-needlearm-player.json",
      "aud261-octazooka-opponent.json",
      "aud261-octazooka-player.json",
      "aud261-painsplit-opponent.json",
      "aud261-painsplit-player.json",
      "aud261-razorwind-opponent.json",
      "aud261-razorwind-player.json",
      "aud261-refresh-opponent.json",
      "aud261-refresh-player.json",
      "aud261-smellingsalt-opponent.json",
      "aud261-smellingsalt-player.json",
      "aud261-spiderweb-opponent.json",
      "aud261-spiderweb-player.json",
      "aud261-swallow-opponent.json",
      "aud261-swallow-player.json",
      "aud261-zapcannon-opponent.json",
      "aud261-zapcannon-player.json",
      "aud262-falseswipe-opponent.json",
      "aud262-falseswipe-player.json",
      "aud262-lusterpurge-opponent.json",
      "aud262-lusterpurge-player.json",
      "aud262-magnitude-opponent.json",
      "aud262-magnitude-player.json",
      "aud262-memento-opponent.json",
      "aud262-memento-player.json",
      "aud262-mementogyarados-opponent.json",
      "aud262-mementoonix-opponent.json",
      "aud262-mementoonix-player.json",
      "aud262-odorsleuth-opponent.json",
      "aud262-odorsleuth-player.json",
      "aud262-payday-opponent.json",
      "aud262-payday-player.json",
      "aud262-present-player.json",
      "aud262-presentheal-player.json",
      "aud262-rapidspin-player.json",
      "aud262-rapidspinmoltres-opponent.json",
      "aud262-rapidspinpidgey-opponent.json",
      "aud262-rapidspinvoltorb-opponent.json",
      "aud262-waterspout-opponent.json",
      "aud262-waterspout-q0-player.json",
      "aud262-waterspout-q1-player.json",
      "aud262-waterspout-q2-player.json",
      "aud262-waterspout-q3-player.json",
      "aud262-waterspoutsnorlax-player.json",
      "battle-intro-window-off.json",
      "battle-intro-window.json",
      "battle-window-off.json",
      "battle-window.json",
      "brain-heal-setup-window.json",
      "cry1-howl-jynx-player-on.json",
      "cry1-hypervoice-jynx-player-on.json",
      "cry1-hypervoice-pidgey-player-on.json",
      "cry1-roar-jynx-player-on.json",
      "cry1-roar-pidgey-opp-on.json",
      "cry1-roar-pidgey-player-on.json",
      "draft-trace-window.json",
      "draft-window.json",
      "faint-cry-length-10.json",
      "faint-cry-length-113.json",
      "faint-cry-length-129.json",
      "faint-cry-length-143.json",
      "faint-cry-length-149.json",
      "faint-cry-length-16.json",
      "faint-cry-length-202.json",
      "faint-cry-length-330.json",
      "faint-cry-length-350.json",
      "faint-cry-length-376.json",
      "faint-cry-length-40.json",
      "faint-cry-length-41.json",
      "faint-cry-length-63.json",
      "faint-cry-length-95.json",
      "faint-opponent-off-window.json",
      "faint-opponent-window.json",
      "faint-player-off-window.json",
      "faint-player-window.json",
      "frf250a-bag-off-window.json",
      "frf250a-bag-on-window.json",
      "frf250a-run-b-off-window.json",
      "frf250a-run-b-on-window.json",
      "frf250a-run-no-off-window.json",
      "frf250a-run-no-on-window.json",
      "frf250b-run-yes-off-window.json",
      "heal-window.json",
      "hie3-cheri-on.json",
      "hie3-leftovers-on.json",
      "hie3-shellbell-on.json",
      "hie3-sitrus-on.json",
      "hie3-sitrus-opp-on.json",
      "hit2-futuresight-on.json",
      "hit2-hail-on.json",
      "intro-canonical-window.json",
      "intro-magneton-off-window.json",
      "intro-magneton-on-window.json",
      "intro-yoshi-off-window.json",
      "intro-yoshi-on-window.json",
      "loss-terminal-window.json",
      "lov1-cutecharm-s3.json",
      "lov1-leechseed-lowhp-player.json",
      "lowhp-faint-off-window.json",
      "lowhp-faint-window.json",
      "lowhp-off-window.json",
      "lowhp-window.json",
      "mtr10-splash-next-opp-on.json",
      "mtr10-splash-next-player-on.json",
      "mtr11-camouflage-next-opp-on.json",
      "mtr11-camouflage-next-player-on.json",
      "mtr11-conversion-next-opp-on.json",
      "mtr11-conversion-next-player-on.json",
      "mtr11-growl-next-opp-on.json",
      "mtr11-growl-next-player-on.json",
      "mtr11-mist-next-opp-on.json",
      "mtr11-mist-next-player-on.json",
      "mtr12-furyattack-next-opp-on.json",
      "mtr12-furyattack-next-player-on.json",
      "mtr12-iciclespear-next-opp-on.json",
      "mtr12-iciclespear-next-player-on.json",
      "mtr12-rage-next-opp-on.json",
      "mtr12-rage-next-player-on.json",
      "mtr12-wingattack-next-opp-on.json",
      "mtr12-wingattack-next-player-on.json",
      "mtr13-kinesis-next-opp-on.json",
      "mtr13-kinesis-next-player-on.json",
      "mtr13-stringshot-next-opp-on.json",
      "mtr13-stringshot-next-player-on.json",
      "mtr13-thundershock-next-opp-on.json",
      "mtr13-thundershock-next-player-on.json",
      "mtr14-assist-next-opp-on.json",
      "mtr14-assist-next-player-on.json",
      "mtr14-imprison-next-opp-on.json",
      "mtr14-imprison-next-player-on.json",
      "mtr15-charge-next-opp-on.json",
      "mtr15-charge-next-player-on.json",
      "mtr15-lockon-next-opp-on.json",
      "mtr15-lockon-next-player-on.json",
      "mtr15-mindreader-next-opp-on.json",
      "mtr15-mindreader-next-player-on.json",
      "mtr15-psychoboost-next-opp-on.json",
      "mtr15-psychoboost-next-player-on.json",
      "mtr16-blastburn-next-opp-on.json",
      "mtr16-blastburn-next-player-on.json",
      "mtr16-sacredfire-next-opp-on.json",
      "mtr16-sacredfire-next-player-on.json",
      "mtr17-aeroblast-next-opp-on.json",
      "mtr17-aeroblast-next-player-on.json",
      "mtr17-frenzyplant-next-opp-on.json",
      "mtr17-frenzyplant-next-player-on.json",
      "mtr17-hydrocannon-next-opp-on.json",
      "mtr17-hydrocannon-next-player-on.json",
      "mtr17-leechlife-next-opp-on.json",
      "mtr17-leechlife-next-player-on.json",
      "mtr17-skullbash-next-opp-on.json",
      "mtr17-skullbash-next-player-on.json",
      "mtr18-powdersnow-next-opp-on.json",
      "mtr18-powdersnow-next-player-on.json",
      "mtr18-volttackle-next-opp-on.json",
      "mtr18-volttackle-next-player-on.json",
      "mtr18-weatherballfire-next-opp-on.json",
      "mtr18-weatherballfire-next-player-on.json",
      "mtr18-weatherballice-next-opp-on.json",
      "mtr18-weatherballice-next-player-on.json",
      "mtr18-weatherballnormal-next-opp-on.json",
      "mtr18-weatherballnormal-next-player-on.json",
      "mtr18-weatherballsandstorm-next-opp-on.json",
      "mtr18-weatherballsandstorm-next-player-on.json",
      "mtr18-weatherballwater-next-opp-on.json",
      "mtr18-weatherballwater-next-player-on.json",
      "mtr19-bulletseed-next-opp-on.json",
      "mtr19-bulletseed-next-player-on.json",
      "mtr19-watersport-next-opp-on.json",
      "mtr19-watersport-next-player-on.json",
      "mtr20-twister-next-opp-on.json",
      "mtr20-twister-next-player-on.json",
      "mtr20-waterfall-next-opp-on.json",
      "mtr20-waterfall-next-player-on.json",
      "mtr6-constrict-next-opp-on.json",
      "mtr6-constrict-next-player-on.json",
      "mtr6-meditate-next-opp-on.json",
      "mtr6-meditate-next-player-on.json",
      "mtr6-scratch-next-opp-on.json",
      "mtr6-scratch-next-player-on.json",
      "mtr6-sharpen-next-opp-on.json",
      "mtr6-sharpen-next-player-on.json",
      "mtr6-slackoff-next-opp-on.json",
      "mtr6-slackoff-next-player-on.json",
      "mtr6-vinewhip-next-opp-on.json",
      "mtr6-vinewhip-next-player-on.json",
      "mtr8-armthrust-next-opp-on.json",
      "mtr8-armthrust-next-player-on.json",
      "mtr8-vitalthrow-next-opp-on.json",
      "mtr8-vitalthrow-next-player-on.json",
      "mtr9-poisongas-next-opp-on.json",
      "mtr9-poisongas-next-player-on.json",
      "mvs1-aeroblast-opp-on.json",
      "mvs1-aeroblast-player-on.json",
      "mvs1-armthrust-opp-on.json",
      "mvs1-armthrust-player-on.json",
      "mvs1-assist-opp-on.json",
      "mvs1-assist-player-on.json",
      "mvs1-bide-opp-on.json",
      "mvs1-bide-player-on.json",
      "mvs1-blastburn-opp-on.json",
      "mvs1-blastburn-player-on.json",
      "mvs1-boneclub-opp-on.json",
      "mvs1-boneclub-player-on.json",
      "mvs1-bonerush-opp-on.json",
      "mvs1-bonerush-player-on.json",
      "mvs1-bubble-opp-on.json",
      "mvs1-bubble-player-on.json",
      "mvs1-bulletseed-opp-on.json",
      "mvs1-bulletseed-player-on.json",
      "mvs1-camouflage-opp-on.json",
      "mvs1-camouflage-player-on.json",
      "mvs1-charge-opp-on.json",
      "mvs1-charge-player-on.json",
      "mvs1-constrict-opp-on.json",
      "mvs1-constrict-player-on.json",
      "mvs1-conversion-opp-on.json",
      "mvs1-conversion-player-on.json",
      "mvs1-cut-opp-on.json",
      "mvs1-cut-player-on.json",
      "mvs1-eggbomb-opp-on.json",
      "mvs1-eggbomb-player-on.json",
      "mvs1-frenzyplant-opp-on.json",
      "mvs1-frenzyplant-player-on.json",
      "mvs1-furyattack-opp-on.json",
      "mvs1-furyattack-player-on.json",
      "mvs1-growl-opp-on.json",
      "mvs1-growl-player-on.json",
      "mvs1-hornattack-opp-on.json",
      "mvs1-hornattack-player-on.json",
      "mvs1-hydrocannon-opp-on.json",
      "mvs1-hydrocannon-player-on.json",
      "mvs1-iciclespear-opp-on.json",
      "mvs1-iciclespear-player-on.json",
      "mvs1-imprison-opp-on.json",
      "mvs1-imprison-player-on.json",
      "mvs1-jumpkick-opp-on.json",
      "mvs1-jumpkick-player-on.json",
      "mvs1-kinesis-opp-on.json",
      "mvs1-kinesis-player-on.json",
      "mvs1-leechlife-opp-on.json",
      "mvs1-leechlife-player-on.json",
      "mvs1-lockon-opp-on.json",
      "mvs1-lockon-player-on.json",
      "mvs1-meditate-opp-on.json",
      "mvs1-meditate-player-on.json",
      "mvs1-mindreader-opp-on.json",
      "mvs1-mindreader-player-on.json",
      "mvs1-mist-opp-on.json",
      "mvs1-mist-player-on.json",
      "mvs1-morningsun-opp-on.json",
      "mvs1-morningsun-player-on.json",
      "mvs1-mudsport-opp-on.json",
      "mvs1-mudsport-player-on.json",
      "mvs1-poisongas-opp-on.json",
      "mvs1-poisongas-player-on.json",
      "mvs1-poisonpowder-opp-on.json",
      "mvs1-poisonpowder-player-on.json",
      "mvs1-poisonsting-opp-on.json",
      "mvs1-poisonsting-player-on.json",
      "mvs1-pound-opp-on.json",
      "mvs1-pound-player-on.json",
      "mvs1-powdersnow-opp-on.json",
      "mvs1-powdersnow-player-on.json",
      "mvs1-psychoboost-opp-on.json",
      "mvs1-psychoboost-player-on.json",
      "mvs1-rage-opp-on.json",
      "mvs1-rage-player-on.json",
      "mvs1-sacredfire-opp-on.json",
      "mvs1-sacredfire-player-on.json",
      "mvs1-scratch-opp-on.json",
      "mvs1-scratch-player-on.json",
      "mvs1-sharpen-opp-on.json",
      "mvs1-sharpen-player-on.json",
      "mvs1-skullbash-opp-on.json",
      "mvs1-skullbash-player-on.json",
      "mvs1-slackoff-opp-on.json",
      "mvs1-slackoff-player-on.json",
      "mvs1-splash-opp-on.json",
      "mvs1-splash-player-on.json",
      "mvs1-strength-opp-on.json",
      "mvs1-strength-player-on.json",
      "mvs1-stringshot-opp-on.json",
      "mvs1-stringshot-player-on.json",
      "mvs1-substitute-opp-off.json",
      "mvs1-substitute-opp-on.json",
      "mvs1-substitute-player-off.json",
      "mvs1-substitute-player-on.json",
      "mvs1-tackle-opp-on.json",
      "mvs1-tackle-player-on.json",
      "mvs1-thundershock-opp-on.json",
      "mvs1-thundershock-player-on.json",
      "mvs1-transform-opp-off.json",
      "mvs1-transform-opp-on.json",
      "mvs1-transform-player-off.json",
      "mvs1-transform-player-on.json",
      "mvs1-twister-opp-on.json",
      "mvs1-twister-player-on.json",
      "mvs1-vinewhip-opp-on.json",
      "mvs1-vinewhip-player-on.json",
      "mvs1-vitalthrow-opp-on.json",
      "mvs1-vitalthrow-player-on.json",
      "mvs1-volttackle-opp-on.json",
      "mvs1-volttackle-player-on.json",
      "mvs1-waterfall-opp-on.json",
      "mvs1-waterfall-player-on.json",
      "mvs1-watersport-opp-on.json",
      "mvs1-watersport-player-on.json",
      "mvs1-weatherballfire-opp-on.json",
      "mvs1-weatherballfire-player-on.json",
      "mvs1-weatherballice-opp-on.json",
      "mvs1-weatherballice-player-on.json",
      "mvs1-weatherballnormal-opp-on.json",
      "mvs1-weatherballnormal-player-on.json",
      "mvs1-weatherballsandstorm-opp-on.json",
      "mvs1-weatherballsandstorm-player-on.json",
      "mvs1-weatherballwater-opp-on.json",
      "mvs1-weatherballwater-player-on.json",
      "mvs1-wingattack-opp-on.json",
      "mvs1-wingattack-player-on.json",
      "obr251-opponent-faint-off-window.json",
      "obr251-opponent-faint-on-window.json",
      "party-forced-window.json",
      "party-summary-entry-window.json",
      "party-voluntary-window.json",
      "postwin-record-window.json",
      "seventh-win-window.json",
      "snd1-fight-menu-off-window.json",
      "snd1-fight-menu-on-window.json",
      "snd1-first-walk-window.json",
      "snd1-forfeit-menu-off-window.json",
      "snd1-forfeit-menu-on-window.json",
      "snd1-lbrb-bcancel-window.json",
      "snd1-lbrb-happy-a-window.json",
      "snd1-lbrb-info1-window.json",
      "snd1-lbrb-levelb-window.json",
      "snd1-lbrb-overwriteno-window.json",
      "snd1-lbrb-saveb-window.json",
      "snd1-lbrb-savedlgno-window.json",
      "snd1-lbrb-saveno-window.json",
      "snd1-struggle-off-window.json",
      "snd1-struggle-on-window.json",
      "snd1-torment-reject-off-window.json",
      "snd2-switchin-faint-off-window.json",
      "snd2-switchin-faint-on-window.json",
      "snd3-batonpass-opp-on-window.json",
      "snd3-batonpass-player-on-window.json",
      "snd3-grasswhistle-opp-on-window.json",
      "snd3-grasswhistle-player-on-window.json",
      "snd3-intro-intimp-off-setup.json",
      "snd3-intro-intimp-on-setup.json",
      "snd3-perishsong-opp-on-window.json",
      "snd3-perishsong-player-on-window.json",
      "snd3-sing-opp-on-window.json",
      "snd3-sing-player-on-window.json",
      "summary-close-at-cry.json",
      "summary-close-during-cry.json",
      "summary-draft-window.json",
      "summary-party-weak-window.json",
      "summary-party-window.json",
      "summary-swap-window.json",
      "super-effective-off-window.json",
      "super-effective-window.json",
      "swap-decline-window.json",
      "swap-window.json",
      "switch-opponent-replacement-off-window.json",
      "switch-player-forced-sendout-on-window.json",
      "switch-player-off-window.json",
    ]);
    const profiles = new Set(fixtures.map(([, d]) => d.profile));
    expect([...profiles].sort()).toEqual(["battle-scene-off", "battle-scene-on"]);
  });

  for (const [file, d] of fixtures) {
    describe(file, () => {
      it("has the header", () => {
        expect(d.schema).toBe("audio-sound-events/v1");
        expect(d.mode).toBe("step");
        expect(typeof d.window).toBe("string");
        expect(Number.isInteger(d.frames) && d.frames >= 0).toBe(true);
        for (const hook of ["m4aSongNumStart", "m4aMPlayFadeOut", "m4aMPlayFadeIn", "m4aMPlayVolumeControl", "m4aMPlayStop", "m4aMPlayContinue"]) {
          expect(d.hooks[hook], hook).toMatch(/^0x08[0-9a-f]{6}$/);
        }
        expect(d.events.length).toBeGreaterThan(0);
      });

      it("has well-formed events with 1-based, non-decreasing frames", () => {
        const from = d.from ?? 0; // trace windows start after `from` frames and report absolute frames
        let last = from + 1;
        for (const e of d.events) {
          expect(EVENT_KINDS, JSON.stringify(e)).toContain(e.kind);
          expect(Number.isInteger(e.frame) && e.frame > from, JSON.stringify(e)).toBe(true);
          expect(e.frame, `frames sorted: ${JSON.stringify(e)}`).toBeGreaterThanOrEqual(last);
          last = e.frame;
          if (d.frames > 0) expect(e.frame, JSON.stringify(e)).toBeLessThanOrEqual(from + d.frames);
          if (e.pan !== null) {
            // the ROM's stat-change SE reaches pan +64 on an opponent target (aud242a swordsdance-opponent: SE_M_STAT_INCREASE)
            expect(Number.isInteger(e.pan) && e.pan >= -64 && e.pan <= 64, JSON.stringify(e)).toBe(true);
          }
          expect(typeof e.via, JSON.stringify(e)).toBe("string");
          if (e.noop !== undefined) expect(e.noop).toBe(true);
        }
      });

      it("names every played sound with a known id", () => {
        for (const e of d.events) {
          if (PLAYED_KINDS.includes(e.kind)) {
            expect(Number.isInteger(e.id), JSON.stringify(e)).toBe(true);
            expect(e.name, JSON.stringify(e)).toMatch(/^(SE|MUS)_\w+$/);
          }
          if (e.kind === "fanfare") expect(e.name).toMatch(/^MUS_/);
          if (e.kind === "cry") {
            expect(e.name, JSON.stringify(e)).toMatch(/^SPECIES_\w+$/);
            expect(Number.isInteger(e.id) && (e.id as number) > 0, JSON.stringify(e)).toBe(true);
            expect(typeof e.volume).toBe("number");
            expect(typeof e.priority).toBe("number");
            expect(typeof e.mode).toBe("string");
          }
          if (e.name !== null && e.kind !== "cry") {
            expect(songIds.get(e.name), `${e.name} in songs.h`).toBe(e.id);
          }
        }
      });

      it("describes player-targeted events (stop / duck / fade / continue)", () => {
        for (const e of d.events) {
          if (!PLAYER_KINDS.includes(e.kind)) continue;
          if (e.player === undefined) {
            // m4aSongNumStop names a song, not a player
            expect(e.kind, JSON.stringify(e)).toBe("stop");
            expect(Number.isInteger(e.id) && e.name !== null, JSON.stringify(e)).toBe(true);
          } else {
            // StopCryAndClearCrySongs before any cry has played reads a null gMPlay_PokemonCry (always a no-op)
            if (e.player === "0x00000000") expect(e.noop, JSON.stringify(e)).toBe(true);
            else expect(PLAYERS, JSON.stringify(e)).toContain(e.player);
          }
          // a player with no song loaded has no id/name (e.g. stopping an idle SE3)
          expect(e.id === null, JSON.stringify(e)).toBe(e.name === null);
          if (e.kind === "fade") {
            expect(FADE_DIRS).toContain(e.dir);
            expect(Number.isInteger(e.speed) && (e.speed as number) > 0, JSON.stringify(e)).toBe(true);
          }
          if (e.kind === "duck") {
            expect(Number.isInteger(e.tracks) && (e.tracks as number) > 0, JSON.stringify(e)).toBe(true);
            expect(Number.isInteger(e.volume) && (e.volume as number) >= 0 && (e.volume as number) <= 256, JSON.stringify(e)).toBe(true);
          }
        }
      });

      it.skipIf(d.calls === undefined && file.startsWith("aud242b-"))("has calls consistent with the hooks and events", () => {
        const calls = d.calls!;
        let last = (d.from ?? 0) + 1;
        for (const c of calls) {
          expect(Object.keys(d.hooks), JSON.stringify(c)).toContain(c.fn);
          expect(c.frame, JSON.stringify(c)).toBeGreaterThanOrEqual(last);
          last = c.frame;
        }
        const effective = (rows: Array<{ noop?: boolean }>) => rows.filter((r) => !r.noop).length;
        expect(effective(calls)).toBeGreaterThanOrEqual(effective(d.events) - d.events.filter((e) => e.via === "m4aMPlayAllStop").length);
      });
    });
  }

  it("the Scene OFF battle window drops move-animation SEs and keeps the rest of the ON window", () => {
    const byFile = new Map(fixtures);
    const on = byFile.get("battle-window.json")!;
    const off = byFile.get("battle-window-off.json")!;
    expect(off.frames).toBe(on.frames);
    const effective = (f: Fixture) => f.events.filter((e) => !e.noop);
    const key = (e: Row) => `${e.kind}:${e.name}`;
    const onKeys = effective(on).map(key);
    const offKeys = effective(off).map(key);
    expect(onKeys.some((k) => k.startsWith("se:SE_M_"))).toBe(true);
    expect(offKeys.some((k) => k.startsWith("se:SE_M_"))).toBe(false);
    const onRest = onKeys.filter((k) => !k.startsWith("se:SE_M_"));
    for (const k of offKeys) expect(onRest, k).toContain(k);
  });
});
