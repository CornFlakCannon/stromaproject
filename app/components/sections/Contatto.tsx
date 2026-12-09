"use client";

import { SDiv, SNAP, Section } from "@/app/scrollkit";
import { CONTACT, CONTATTO } from "@/app/content";
import { T, TBlock } from "../T";
import { BEAT, PLAY, drawAcross, rise, riseHeavy } from "./motion";

const SPAN = BEAT * 4 + PLAY;
const LANGS = ["it", "en"] as const;

/**
 * The ask, and the end of the organism's growth. One address, no form — there
 * is nothing here a person needs to fill in before speaking.
 */
export default function Contatto({ index }: { index: number }) {
  return (
    <Section index={index} snap end={SNAP.normal + SPAN}>
      <div className="relative z-10 flex min-h-[100dvh] flex-col px-5 pb-8 pt-24 md:px-8 md:pb-10">
        <Section start={SNAP.normal}>
          <div className="flex flex-1 flex-col justify-center gap-[4svh]">
            <SDiv budget={PLAY} anim={rise} className="t-meta text-viola">
              <T c={CONTATTO.eyebrow} />
            </SDiv>

            {/* 9.5vw, not more: "COSTRUIAMO" is one unbreakable word at 125% stretch,
                measured 8.9em wide, and a 320px phone leaves it 87.5vw between the
                gutters. */}
            <h2 className="t-cubital text-[9.5vw] md:text-[8vw]">
              <SDiv start={BEAT} budget={PLAY} anim={riseHeavy}>
                <TBlock c={CONTATTO.headline[0]} />
              </SDiv>
              <SDiv start={BEAT * 2} budget={PLAY} anim={riseHeavy}>
                <TBlock c={CONTATTO.headline[1]} />
              </SDiv>
            </h2>

            <SDiv
              start={BEAT * 3}
              budget={PLAY}
              anim={rise}
              className="t-voice text-[5.4vw] text-bone/75 md:text-[2.4vw]"
            >
              <T c={CONTATTO.lead} />
            </SDiv>

            <SDiv
              start={BEAT * 3}
              budget={PLAY}
              anim={drawAcross}
              anchor={{ x: "start" }}
              className="rule w-full"
            />

            {/* One column, flush left: the two ways to reach us, each under
                its own word and at the same size — Instagram to follow, the
                email to write to. */}
            <SDiv
              start={BEAT * 4}
              budget={PLAY}
              anim={rise}
              className="flex flex-col items-start gap-[3svh]"
            >
              <div className="flex flex-col items-start gap-[0.6svh]">
                <span className="t-meta text-bone/55">
                  <T c={CONTATTO.follow} />
                </span>
                {/* The same tab, on purpose: that is the link a phone hands to
                    the Instagram app (components/Instagram). */}
                <a
                  href={CONTACT.instagramUrl}
                  className="t-condensed inline-block text-[6.2vw] text-bone transition-colors hover:text-flesh md:text-[4vw]"
                >
                  @{CONTACT.instagram}
                </a>
              </div>

              <div className="flex flex-col items-start gap-[0.6svh]">
                <span className="t-meta text-bone/55">
                  <T c={CONTATTO.writeTo} />
                </span>
                {/* One anchor per language so the mail subject arrives in the
                    reader's own — never an inline `display`, which would beat
                    the rule that hides the inactive one. */}
                {LANGS.map((l) => (
                  <a
                    key={l}
                    data-t={l}
                    lang={l}
                    href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTATTO.subject[l])}`}
                    className="t-condensed inline-block break-all text-[6.2vw] text-bone transition-colors hover:text-flesh md:text-[4vw]"
                  >
                    {CONTACT.email}
                  </a>
                ))}
              </div>
            </SDiv>
          </div>
        </Section>
      </div>
    </Section>
  );
}
