import { Composition } from "remotion";
import { TEST_DURATION, TestFilm } from "./films/test/TestFilm";
import { Rope, ROPE_DURATION } from "./films/rope/Rope";
import { CharacterSheet } from "./films/sheet/CharacterSheet";
import { FigureSheet } from "./films/sheet/FigureSheet";
import { Rope2, ROPE2_DURATION } from "./films/rope2/Rope2";
import { AirPocket, AIRPOCKET_DURATION } from "./films/airpocket/AirPocket";

import { Mailbox, MAILBOX_DURATION } from "./films/mailbox/Mailbox";

import { Avatar, Banner } from "./films/brand/Brand";

import { UnderTheIce, UNDERTHEICE_DURATION } from "./films/undertheice/UnderTheIce";
import { TwoBombs, TWOBOMBS_DURATION } from "./films/twobombs/TwoBombs";
import { LastAir, LASTAIR_DURATION } from "./films/lastair/LastAir";
import { TheFall, THEFALL_DURATION } from "./films/fall/TheFall";
import { TheRaft, THERAFT_DURATION } from "./films/raft/TheRaft";
import { Sahara, SAHARA_DURATION } from "./films/sahara/Sahara";
import { Wrangel, WRANGEL_DURATION } from "./films/wrangel/Wrangel";
import { Everest, EVEREST_DURATION } from "./films/everest/Everest";
import { Amazon, AMAZON_DURATION } from "./films/amazon/Amazon";
import { Cell, CELL_DURATION } from "./films/cell/Cell";
import { Martunis, MARTUNIS_DURATION } from "./films/martunis/Martunis";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition id="UnderTheIce" component={UnderTheIce} durationInFrames={UNDERTHEICE_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="TwoBombs" component={TwoBombs} durationInFrames={TWOBOMBS_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="LastAir" component={LastAir} durationInFrames={LASTAIR_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="TheFall" component={TheFall} durationInFrames={THEFALL_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="TheRaft" component={TheRaft} durationInFrames={THERAFT_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Sahara" component={Sahara} durationInFrames={SAHARA_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Wrangel" component={Wrangel} durationInFrames={WRANGEL_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Everest" component={Everest} durationInFrames={EVEREST_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Amazon" component={Amazon} durationInFrames={AMAZON_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Cell" component={Cell} durationInFrames={CELL_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Martunis" component={Martunis} durationInFrames={MARTUNIS_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Avatar" component={Avatar} durationInFrames={1} fps={60} width={800} height={800} />
      <Composition id="Banner" component={Banner} durationInFrames={1} fps={60} width={2560} height={1440} />
      <Composition id="Mailbox" component={Mailbox} durationInFrames={MAILBOX_DURATION} fps={60} width={1080} height={1920} />
      <Composition
        id="TestFilm"
        component={TestFilm}
        durationInFrames={TEST_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition id="AirPocket" component={AirPocket} durationInFrames={AIRPOCKET_DURATION} fps={60} width={1080} height={1920} />
      <Composition id="Rope2" component={Rope2} durationInFrames={ROPE2_DURATION} fps={60} width={1920} height={1080} />
      <Composition id="FigureSheet" component={FigureSheet} durationInFrames={60} fps={60} width={1920} height={1080} />
      <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={60} fps={30} width={1920} height={1080} />
      <Composition id="Rope" component={Rope} durationInFrames={ROPE_DURATION} fps={30} width={1920} height={1080} />
    </>
  );
};
