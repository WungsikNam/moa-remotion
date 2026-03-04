import { Composition, Sequence } from "remotion";
import { Scene0 } from "./Scene0";
import { Scene1 } from "./Scene1";
import { Scene2_5 as Scene2 } from "./Scene2_5";
import { Scene3 } from "./Scene3";
import { Scene4 } from "./Scene4";
import { Scene5 } from "./Scene5";
import { Scene7 } from "./Scene7";
import { Scene8 } from "./Scene8";
import { SceneTransition } from "./Transition";
import { ProgressBar } from "./ProgressBar";

// ─── 씬별 프레임 수 (60fps 기준) ───────────────────────────
const FPS = 60;
const OVERLAP = 12; // 씬 간 오버랩 (크로스페이드용)

export const SCENE_DURATIONS = {
  scene0:  3 * FPS,   // 180f  — 로고 인트로
  scene1:  5 * FPS,   // 300f  — 문제 공감
  scene2:  6 * FPS,   // 360f  — PM의 고민
  scene3:  4 * FPS,   // 240f  — 가치 제안 전환
  scene4:  16 * FPS,  // 960f  — FEATURE 01 아카이빙 + 회고 생성
  scene5:  9 * FPS,   // 540f  — FEATURE 02 회고 어시스턴트 + 리뷰
  scene7:  7 * FPS,   // 420f  — FEATURE 03 회고 인사이트
  scene8:  8 * FPS,   // 480f  — CTA
};

const S = SCENE_DURATIONS;

// ─── 씬 시작 프레임 계산 (오버랩 반영) ─────────────────────
const sceneOrder = [S.scene0, S.scene1, S.scene2, S.scene3, S.scene4, S.scene5, S.scene7, S.scene8];
const starts: number[] = [];
let acc = 0;
sceneOrder.forEach((dur, i) => {
  starts.push(i === 0 ? 0 : acc - OVERLAP * i);
  acc += dur;
});
const [S0, S1, S2, S3, S4, S5, S7, S8] = starts;

const TOTAL_FRAMES = starts[starts.length - 1] + sceneOrder[sceneOrder.length - 1];

// ─── 전환 설정 ─────────────────────────────────────────────
const T = {
  scene0: { enter: "fade"  as const, exit: "zoom"  as const },
  scene1: { enter: "fade"  as const, exit: "left"  as const },
  scene2: { enter: "right" as const, exit: "zoom"  as const },
  scene3: { enter: "zoom"  as const, exit: "fade"  as const },
  scene4: { enter: "left"  as const, exit: "right" as const },
  scene5: { enter: "left"  as const, exit: "right" as const },
  scene7: { enter: "left"  as const, exit: "zoom"  as const },
  scene8: { enter: "zoom"  as const, exit: "fade"  as const },
};

// ─── MoaPromo ────────────────────────────────────────────────
export const MoaPromo = () => {
  return (
    <>
      <Sequence from={S0} durationInFrames={S.scene0}>
        <SceneTransition durationInFrames={S.scene0} enterFrames={0} exitFrames={OVERLAP} enterFrom={T.scene0.enter} exitTo={T.scene0.exit}>
          <Scene0 />
        </SceneTransition>
      </Sequence>

      <Sequence from={S1} durationInFrames={S.scene1}>
        <SceneTransition durationInFrames={S.scene1} enterFrames={OVERLAP} exitFrames={OVERLAP} enterFrom={T.scene1.enter} exitTo={T.scene1.exit}>
          <Scene1 />
        </SceneTransition>
      </Sequence>

      <Sequence from={S2} durationInFrames={S.scene2}>
        <SceneTransition durationInFrames={S.scene2} enterFrames={OVERLAP} exitFrames={OVERLAP} enterFrom={T.scene2.enter} exitTo={T.scene2.exit}>
          <Scene2 />
        </SceneTransition>
      </Sequence>

      <Sequence from={S3} durationInFrames={S.scene3}>
        <SceneTransition durationInFrames={S.scene3} enterFrames={OVERLAP} exitFrames={OVERLAP} enterFrom={T.scene3.enter} exitTo={T.scene3.exit}>
          <Scene3 />
        </SceneTransition>
      </Sequence>

      <Sequence from={S4} durationInFrames={S.scene4}>
        <SceneTransition durationInFrames={S.scene4} enterFrames={OVERLAP} exitFrames={OVERLAP} enterFrom={T.scene4.enter} exitTo={T.scene4.exit}>
          <Scene4 />
        </SceneTransition>
      </Sequence>

      <Sequence from={S5} durationInFrames={S.scene5}>
        <SceneTransition durationInFrames={S.scene5} enterFrames={OVERLAP} exitFrames={OVERLAP} enterFrom={T.scene5.enter} exitTo={T.scene5.exit}>
          <Scene5 />
        </SceneTransition>
      </Sequence>

      <Sequence from={S7} durationInFrames={S.scene7}>
        <SceneTransition durationInFrames={S.scene7} enterFrames={OVERLAP} exitFrames={OVERLAP} enterFrom={T.scene7.enter} exitTo={T.scene7.exit}>
          <Scene7 />
        </SceneTransition>
      </Sequence>

      <Sequence from={S8} durationInFrames={S.scene8}>
        <SceneTransition durationInFrames={S.scene8} enterFrames={OVERLAP} exitFrames={0} enterFrom={T.scene8.enter} exitTo={T.scene8.exit}>
          <Scene8 />
        </SceneTransition>
      </Sequence>

      {/* 글로벌 진행 바 */}
      <Sequence from={0} durationInFrames={TOTAL_FRAMES}>
        <ProgressBar />
      </Sequence>
    </>
  );
};

// ─── RemotionRoot: Composition 등록 ─────────────────────────
export const RemotionRoot = () => (
  <>
    <Composition id="MoaPromo" component={MoaPromo} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1920} height={1080} />

    <Composition id="MoaScene0" component={Scene0} durationInFrames={S.scene0} fps={FPS} width={1920} height={1080} />
    <Composition id="MoaScene1" component={Scene1} durationInFrames={S.scene1} fps={FPS} width={1920} height={1080} />
    <Composition id="MoaScene2" component={Scene2} durationInFrames={S.scene2} fps={FPS} width={1920} height={1080} />
    <Composition id="MoaScene3" component={Scene3} durationInFrames={S.scene3} fps={FPS} width={1920} height={1080} />
    <Composition id="MoaScene4" component={Scene4} durationInFrames={S.scene4} fps={FPS} width={1920} height={1080} />
    <Composition id="MoaScene5" component={Scene5} durationInFrames={S.scene5} fps={FPS} width={1920} height={1080} />
    <Composition id="MoaScene7" component={Scene7} durationInFrames={S.scene7} fps={FPS} width={1920} height={1080} />
    <Composition id="MoaScene8" component={Scene8} durationInFrames={S.scene8} fps={FPS} width={1920} height={1080} />
  </>
);
