import "./fonts";
import React from "react";
import { Composition, Folder, Still } from "remotion";
import { Stage } from "./components/Stage";
import { MetaAd } from "./ad/MetaAd";
import { StoryImage } from "./ad/StoryImage";
import { OfferImage } from "./ad/OfferImage";
import { PortfolioStory, STORY_DURATION } from "./portfolio/PortfolioStory";
import { STORY_ORDER } from "./portfolio/sites";
import {
  DD_DURATION,
  DowntownDentistsStory,
} from "./portfolio/stories/DowntownDentists";
import { PN_DURATION, PediNNailsStory } from "./portfolio/stories/PediNNails";
import { SAM_DURATION, SamanthaStory } from "./portfolio/stories/Samantha";
import { CROWN_DURATION, CrownStory } from "./portfolio/stories/Crown";
import { RIEL_DURATION, RielBuildStory } from "./portfolio/stories/RielBuild";
import { StoryThumb, THUMB_ORDER } from "./portfolio/StoryThumbs";
import { GINCO_DURATION, GincoStory } from "./portfolio/stories/Ginco";
import { HB_DURATION, HBStory } from "./portfolio/stories/HB";
import { NHF_DURATION, NHFStory } from "./portfolio/stories/NHF";
import { MASERA_DURATION, MaseraStory } from "./portfolio/stories/Masera";
import { BARON_DURATION, BaronStory } from "./portfolio/stories/Baron";
import {
  DEMO_REEL_DD_DURATION,
  DemoReelDD,
  DemoReelDDThumb,
} from "./portfolio/reels/DemoReelDD";
import {
  SHOWCASE_REEL_DURATION,
  ShowcaseReel,
  ShowcaseReelThumb,
} from "./portfolio/reels/ShowcaseReel";
import {
  ONE_TAKE_MAYA_DURATION,
  OneTakeMaya,
  OneTakeMayaThumb,
} from "./portfolio/reels/OneTakeMaya";
import {
  ONE_TAKE_CALL_DURATION,
  OneTakeCall,
  OneTakeCallThumb,
} from "./portfolio/reels/OneTakeCall";
import {
  ONE_TAKE_BRAND_DURATION,
  OneTakeBrand,
  OneTakeBrandThumb,
} from "./portfolio/reels/OneTakeBrand";
import {
  MIEL_HEALING_DURATION,
  MielHealingReel,
  MielHealingThumb,
} from "./clients/salondemiel/HealingReel";
import {
  DEMO_REEL_PC_DURATION,
  DemoReelPC,
  DemoReelPCThumb,
} from "./portfolio/reels/DemoReelPC";
import {
  DD_BA_DURATION,
  DDBeforeAfter,
  DDBeforeAfterThumb,
} from "./portfolio/stories/DDBeforeAfter";
import {
  INFOTOUCH_DURATION,
  InfotouchStory,
} from "./portfolio/stories/Infotouch";
import { COLDLOOP_DURATION, ColdloopStory } from "./portfolio/stories/Coldloop";
import { VoiceReel } from "./voice/VoiceReel";
import { AppReel } from "./app/AppReel";
import { SeoReel } from "./seo/SeoReel";
import { BotReel } from "./bot/BotReel";
import { AdsReel } from "./ads/AdsReel";
import { SocialReel } from "./social/SocialReel";
import { SolSheet } from "./sol/SolSheet";
import { SolExplainer } from "./sol/SolExplainer";
import {
  RECEPTIONIST_DURATION,
  Receptionist,
} from "./sol/episodes/Receptionist";
import {
  SPEED_TO_LEAD_DURATION,
  SpeedToLead,
} from "./sol/episodes/SpeedToLead";
import { CONTRACTORS_DURATION, Contractors } from "./sol/episodes/Contractors";
import { CHATGPT_DURATION, Chatgpt } from "./sol/episodes/Chatgpt";
import { DENTAL_DURATION, Dental } from "./sol/episodes/Dental";
import { Main } from "./Main";
import { S01Hook } from "./scenes/S01Hook";
import { S02Outcomes } from "./scenes/S02Outcomes";
import { S03Brand } from "./scenes/S03Brand";
import { S04System } from "./scenes/S04System";
import { S05InAction } from "./scenes/S05InAction";
import { S06Services } from "./scenes/S06Services";
import { S07Proof } from "./scenes/S07Proof";
import { S08Portfolio } from "./scenes/S08Portfolio";
import { S09Reach } from "./scenes/S09Reach";
import { S10Cta } from "./scenes/S10Cta";

// Standalone scene previews get the same five-layer stage as the main film.
const staged = (Scene: React.FC): React.FC => {
  const Staged: React.FC = () => (
    <Stage>
      <Scene />
    </Stage>
  );
  return Staged;
};

const Hook = staged(S01Hook);
const Outcomes = staged(S02Outcomes);
const Brand = staged(S03Brand);
const System = staged(S04System);
const InAction = staged(S05InAction);
const Services = staged(S06Services);
const Proof = staged(S07Proof);
const Portfolio = staged(S08Portfolio);
const Reach = staged(S09Reach);
const Cta = staged(S10Cta);

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EsolutifyPromo"
        component={Main}
        durationInFrames={2100}
        fps={30}
        width={1920}
        height={1080}
      />
      <Folder name="MetaAd">
        <Composition
          id="MetaAdFreeDemo"
          component={MetaAd}
          durationInFrames={630}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ variant: "21" as const }}
        />
        <Composition
          id="MetaAdFreeDemo15"
          component={MetaAd}
          durationInFrames={450}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ variant: "15" as const }}
        />
        <Composition
          id="MetaAdFreeDemo-SZ"
          component={MetaAd}
          durationInFrames={630}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ variant: "21" as const, safeZones: true }}
        />
        <Still
          id="StoryImageOffer"
          component={StoryImage}
          width={1080}
          height={1920}
          defaultProps={{ variant: "offer" as const }}
        />
        <Still
          id="OfferImageWide"
          component={OfferImage}
          width={1200}
          height={628}
          defaultProps={{ format: "wide" as const }}
        />
        <Still
          id="OfferImageSquare"
          component={OfferImage}
          width={1080}
          height={1080}
          defaultProps={{ format: "square" as const }}
        />
        <Still
          id="OfferImageTall"
          component={OfferImage}
          width={1080}
          height={1350}
          defaultProps={{ format: "tall" as const }}
        />
        <Still
          id="StoryImageWall"
          component={StoryImage}
          width={1080}
          height={1920}
          defaultProps={{ variant: "wall" as const }}
        />
      </Folder>
      <Folder name="PortfolioStories">
        <Composition
          id="Story-downtowndentists"
          component={DowntownDentistsStory}
          durationInFrames={DD_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-downtowndentists-SZ"
          component={DowntownDentistsStory}
          durationInFrames={DD_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-pedinnails"
          component={PediNNailsStory}
          durationInFrames={PN_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-pedinnails-SZ"
          component={PediNNailsStory}
          durationInFrames={PN_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-samantha"
          component={SamanthaStory}
          durationInFrames={SAM_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-samantha-SZ"
          component={SamanthaStory}
          durationInFrames={SAM_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-crown"
          component={CrownStory}
          durationInFrames={CROWN_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-crown-SZ"
          component={CrownStory}
          durationInFrames={CROWN_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-rielbuild"
          component={RielBuildStory}
          durationInFrames={RIEL_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-rielbuild-SZ"
          component={RielBuildStory}
          durationInFrames={RIEL_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-gincoaluminium"
          component={GincoStory}
          durationInFrames={GINCO_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-gincoaluminium-SZ"
          component={GincoStory}
          durationInFrames={GINCO_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-hb"
          component={HBStory}
          durationInFrames={HB_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-hb-SZ"
          component={HBStory}
          durationInFrames={HB_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-newpc"
          component={ColdloopStory}
          durationInFrames={COLDLOOP_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-newpc-SZ"
          component={ColdloopStory}
          durationInFrames={COLDLOOP_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-nhfclinics"
          component={NHFStory}
          durationInFrames={NHF_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-nhfclinics-SZ"
          component={NHFStory}
          durationInFrames={NHF_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-masera"
          component={MaseraStory}
          durationInFrames={MASERA_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-masera-SZ"
          component={MaseraStory}
          durationInFrames={MASERA_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-baron"
          component={BaronStory}
          durationInFrames={BARON_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-baron-SZ"
          component={BaronStory}
          durationInFrames={BARON_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Story-infotouch"
          component={InfotouchStory}
          durationInFrames={INFOTOUCH_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Story-infotouch-SZ"
          component={InfotouchStory}
          durationInFrames={INFOTOUCH_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="BeforeAfter-dentaldefenders"
          component={DDBeforeAfter}
          durationInFrames={DD_BA_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="BeforeAfter-dentaldefenders-SZ"
          component={DDBeforeAfter}
          durationInFrames={DD_BA_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="Thumb-BeforeAfter-dentaldefenders"
          component={DDBeforeAfterThumb}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="DemoReel-pc"
          component={DemoReelPC}
          durationInFrames={DEMO_REEL_PC_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-DemoReel-pc"
          component={DemoReelPCThumb}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="DemoReel-dd"
          component={DemoReelDD}
          durationInFrames={DEMO_REEL_DD_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-DemoReel-dd"
          component={DemoReelDDThumb}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="ShowcaseReel"
          component={ShowcaseReel}
          durationInFrames={SHOWCASE_REEL_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-ShowcaseReel"
          component={ShowcaseReelThumb}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="OneTake-maya"
          component={OneTakeMaya}
          durationInFrames={ONE_TAKE_MAYA_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-OneTake-maya"
          component={OneTakeMayaThumb}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="OneTake-call"
          component={OneTakeCall}
          durationInFrames={ONE_TAKE_CALL_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-OneTake-call"
          component={OneTakeCallThumb}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="OneTake-brand"
          component={OneTakeBrand}
          durationInFrames={ONE_TAKE_BRAND_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-OneTake-brand"
          component={OneTakeBrandThumb}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Miel-healing-fa"
          component={MielHealingReel}
          defaultProps={{ lang: "fa" as const }}
          durationInFrames={MIEL_HEALING_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-Miel-healing-fa"
          component={MielHealingThumb}
          defaultProps={{ lang: "fa" as const }}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Miel-healing-en"
          component={MielHealingReel}
          defaultProps={{ lang: "en" as const }}
          durationInFrames={MIEL_HEALING_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="Thumb-Miel-healing-en"
          component={MielHealingThumb}
          defaultProps={{ lang: "en" as const }}
          durationInFrames={1}
          fps={30}
          width={1080}
          height={1920}
        />
        {THUMB_ORDER.map((site) => (
          // a 30 fps composition, not a Still (1 fps), so the recordings' frame
          // numbers mean the same thing here as in the Stories
          <Composition
            key={site}
            id={`Thumb-${site}`}
            component={StoryThumb}
            durationInFrames={1}
            fps={30}
            width={1080}
            height={1920}
            defaultProps={{ site }}
          />
        ))}
        {STORY_ORDER.map((site) => (
          <Composition
            key={site}
            id={`StoryBasic-${site}`}
            component={PortfolioStory}
            durationInFrames={STORY_DURATION}
            fps={30}
            width={1080}
            height={1920}
            defaultProps={{ site }}
          />
        ))}
        <Composition
          id="StoryBasic-SZ"
          component={PortfolioStory}
          durationInFrames={STORY_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ site: "downtowndentists" as const, safeZones: true }}
        />
      </Folder>
      <Folder name="VoiceReceptionist">
        <Composition
          id="VoiceReceptionistReel"
          component={VoiceReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="VoiceReceptionistReel-SZ"
          component={VoiceReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
      </Folder>
      <Folder name="MobileApp">
        <Composition
          id="MobileAppReel"
          component={AppReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="MobileAppReel-SZ"
          component={AppReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
      </Folder>
      <Folder name="LocalSeo">
        <Composition
          id="LocalSeoReel"
          component={SeoReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="LocalSeoReel-SZ"
          component={SeoReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
      </Folder>
      <Folder name="AiChatbots">
        <Composition
          id="AiChatbotsReel"
          component={BotReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="AiChatbotsReel-SZ"
          component={BotReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
      </Folder>
      <Folder name="PaidAds">
        <Composition
          id="PaidAdsReel"
          component={AdsReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="PaidAdsReel-SZ"
          component={AdsReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
      </Folder>
      <Folder name="SocialMedia">
        <Composition
          id="SocialMediaReel"
          component={SocialReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SocialMediaReel-SZ"
          component={SocialReel}
          durationInFrames={720}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
      </Folder>
      <Folder name="Sol">
        <Composition
          id="SolReceptionistShowdown"
          component={SolExplainer}
          durationInFrames={1260}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SolReceptionistShowdown-SZ"
          component={SolExplainer}
          durationInFrames={1260}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="SolReceptionistShowdownV2"
          component={Receptionist}
          durationInFrames={RECEPTIONIST_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SolReceptionistShowdownV2-SZ"
          component={Receptionist}
          durationInFrames={RECEPTIONIST_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="SolSpeedToLead"
          component={SpeedToLead}
          durationInFrames={SPEED_TO_LEAD_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SolSpeedToLead-SZ"
          component={SpeedToLead}
          durationInFrames={SPEED_TO_LEAD_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="SolDental"
          component={Dental}
          durationInFrames={DENTAL_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SolDental-SZ"
          component={Dental}
          durationInFrames={DENTAL_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="SolContractors"
          component={Contractors}
          durationInFrames={CONTRACTORS_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SolContractors-SZ"
          component={Contractors}
          durationInFrames={CONTRACTORS_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Composition
          id="SolChatgpt"
          component={Chatgpt}
          durationInFrames={CHATGPT_DURATION}
          fps={30}
          width={1080}
          height={1920}
        />
        <Composition
          id="SolChatgpt-SZ"
          component={Chatgpt}
          durationInFrames={CHATGPT_DURATION}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ safeZones: true }}
        />
        <Still
          id="SolModelSheet"
          component={SolSheet}
          width={1080}
          height={1920}
        />
      </Folder>
      <Folder name="Scenes">
        <Composition
          id="S01-Hook"
          component={Hook}
          durationInFrames={165}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S02-Outcomes"
          component={Outcomes}
          durationInFrames={270}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S03-Brand"
          component={Brand}
          durationInFrames={165}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S04-System"
          component={System}
          durationInFrames={225}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S05-InAction"
          component={InAction}
          durationInFrames={255}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S06-Services"
          component={Services}
          durationInFrames={285}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S07-Proof"
          component={Proof}
          durationInFrames={225}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S08-Portfolio"
          component={Portfolio}
          durationInFrames={165}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S09-Reach"
          component={Reach}
          durationInFrames={225}
          fps={30}
          width={1920}
          height={1080}
        />
        <Composition
          id="S10-Cta"
          component={Cta}
          durationInFrames={240}
          fps={30}
          width={1920}
          height={1080}
        />
      </Folder>
    </>
  );
};
