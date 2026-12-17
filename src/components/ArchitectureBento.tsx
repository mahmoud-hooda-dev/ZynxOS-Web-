import React, { useState } from 'react';
import { Mic, Send, Volume2 } from 'lucide-react';
import { CategoryFilter, NEURAL_VOICES } from '../data/ecosystem';
import { LiquidGlassCard } from './LiquidGlassCard';
import { ScrollReveal } from './ScrollReveal';

interface ArchitectureBentoProps {
  activeCategory: CategoryFilter;
}

export const ArchitectureBento: React.FC<ArchitectureBentoProps> = ({ activeCategory }) => {
  const [selectedVoice, setSelectedVoice] = useState<(typeof NEURAL_VOICES)[number]>(
    NEURAL_VOICES[0]
  );
  const [promptText, setPromptText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [speakingVoice, setSpeakingVoice] = useState<string | null>(null);
  const [assistantReply, setAssistantReply] = useState<string>(
    'Ask Rabbit AI anything — voice read-aloud, keyless 3D routes, or instant OLED visual synthesis.'
  );

  if (
    activeCategory !== 'All' &&
    activeCategory !== 'Apps' &&
    activeCategory !== 'ZynxOS 3'
  ) {
    return null;
  }

  const speakWithVoice = (voiceObj: (typeof NEURAL_VOICES)[number], textToRead: string) => {
    setSelectedVoice(voiceObj);
    setSpeakingVoice(voiceObj.name);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.pitch = voiceObj.pitch;
      utterance.rate = voiceObj.rate;
      utterance.onend = () => setSpeakingVoice(null);
      utterance.onerror = () => setSpeakingVoice(null);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setSpeakingVoice(null), 1600);
    }
  };

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = promptText.trim();
    if (!trimmed) return;

    const lower = trimmed.toLowerCase();
    let response = `Rabbit AI (${selectedVoice.name}): Processed "${trimmed}" on ZynxOS Liquid Glass with zero background telemetry.`;
    if (lower.includes('route') || lower.includes('map')) {
      response = `Smart Route locked via keyless 3D Satellite engine. Fastest coastal path ready in 140ms.`;
    } else if (lower.includes('image') || lower.includes('draw') || lower.includes('generate')) {
      response = `Unlimited $0 image synthesis queued for "${trimmed}" in neutral OLED framing.`;
    } else if (lower.includes('hey rabbit')) {
      response = `Hey Rabbit wake engine active. Listening with ${selectedVoice.name} neural cadence.`;
    }

    setAssistantReply(response);
    setPromptText('');
    setIsExpanded(true);
  };

  return (
    <section id="architecture" className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-10 sm:py-14">
      <ScrollReveal>
        <div className="border-b border-black/8 dark:border-white/9 pb-6 sm:pb-8">
          <p className="text-xs font-medium text-[#667085] dark:text-[#8E8E98]">
            ZynxOS 3.0 Architecture · Engineered by Mahmoud
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7] [text-wrap:balance]">
            Liquid Glass Optics &amp; Rabbit AI Surface
          </h2>
        </div>
      </ScrollReveal>

      <div className="mt-7 sm:mt-8 grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
        <ScrollReveal delayMs={0} className="md:col-span-2">
          <LiquidGlassCard className="rounded-[24px] sm:rounded-[26px] p-5 sm:p-8 h-full flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#667085] dark:text-[#8E8E98]">
                <span>01. Morphing Rabbit AI Surface</span>
                <span className="font-mono-tabular">Aoede · Zephyr · Puck · Charon</span>
              </div>

              <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                Zero-Surroundings Morphing Pill &amp; Gemini Neural Voices
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-[#475467] dark:text-[#B4B4BC] max-w-2xl">
                Test the signature Rabbit AI V3.0 input surface and tap any neural voice below for live inline Speaker read-aloud.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              <form
                onSubmit={handleAskSubmit}
                className={`mx-auto transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isExpanded ? 'max-w-full' : 'max-w-[440px]'
                }`}
              >
                <div className="flex items-center gap-2 rounded-full border border-black/12 dark:border-white/15 bg-white/70 dark:bg-[#09090A]/90 px-4 py-2.5 backdrop-blur-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setIsExpanded(true);
                      setAssistantReply(
                        `Hey Rabbit wake phrase simulated — ready for voice input in ${selectedVoice.name}.`
                      );
                    }}
                    aria-label="Trigger Hey Rabbit voice input"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#475467] hover:text-[#0E1116] hover:bg-black/5 dark:text-[#B4B4BC] dark:hover:text-white dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                  >
                    <Mic className="h-4 w-4" />
                  </button>

                  <input
                    type="text"
                    value={promptText}
                    onFocus={() => setIsExpanded(true)}
                    onChange={(e) => setPromptText(e.target.value)}
                    placeholder="Ask Rabbit AI..."
                    aria-label="Ask Rabbit AI interactive preview input"
                    className="w-full bg-transparent text-sm text-[#0E1116] placeholder:text-[#667085] dark:text-[#F5F5F7] dark:placeholder:text-[#7C7C85] focus:outline-none"
                  />

                  <button
                    type="submit"
                    aria-label="Send query to Rabbit AI preview"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0E1116] text-white hover:bg-[#1F242D] dark:bg-[#F5F5F7] dark:text-black dark:hover:bg-white transition-colors shrink-0 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </div>
              </form>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-t border-black/8 dark:border-white/9 pt-4">
                <p className="text-xs sm:text-sm text-[#0E1116] dark:text-[#E5E5EA] leading-relaxed">
                  {assistantReply}
                </p>
                <button
                  type="button"
                  onClick={() => speakWithVoice(selectedVoice, assistantReply)}
                  aria-label={`Read response aloud with ${selectedVoice.name}`}
                  className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full border border-black/15 dark:border-white/15 px-3 py-1.5 text-xs font-medium text-[#0E1116] dark:text-[#F5F5F7] hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>{speakingVoice ? 'Speaking...' : 'Read Aloud'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {NEURAL_VOICES.map((voice) => {
                  const active = selectedVoice.name === voice.name;
                  return (
                    <button
                      key={voice.name}
                      type="button"
                      onClick={() => speakWithVoice(voice, voice.sample)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#0E1116] text-white dark:bg-white/16 dark:text-[#F5F5F7]'
                          : 'border border-black/12 dark:border-white/12 text-[#475467] hover:text-[#0E1116] dark:text-[#B4B4BC] dark:hover:text-white'
                      }`}
                    >
                      <Volume2 className="h-3 w-3" />
                      <span>{voice.name}</span>
                      <span className="hidden sm:inline opacity-65">· {voice.tone}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </LiquidGlassCard>
        </ScrollReveal>

        <ScrollReveal delayMs={60}>
          <LiquidGlassCard className="rounded-[24px] sm:rounded-[26px] p-5 sm:p-8 h-full flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#667085] dark:text-[#8E8E98]">
                02. True OLED &amp; Light Mist Calibration
              </p>
              <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                Zero Blue-Tinted Dark Surfaces
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#475467] dark:text-[#B4B4BC]">
                Dark mode locks the canvas to pure #000000 while frosted cards float in neutral #131314 charcoal at 72% opacity with 22px backdrop blur and 150% saturation.
              </p>
            </div>

            <div className="mt-6 space-y-2 border-t border-black/8 dark:border-white/9 pt-4 font-mono-tabular text-xs">
              <div className="flex items-center justify-between text-[#475467] dark:text-[#B4B4BC]">
                <span>OLED Canvas</span>
                <span className="text-[#0E1116] dark:text-[#F5F5F7]">#000000</span>
              </div>
              <div className="flex items-center justify-between text-[#475467] dark:text-[#B4B4BC]">
                <span>Liquid Glass</span>
                <span className="text-[#0E1116] dark:text-[#F5F5F7]">blur(22px) sat(150%)</span>
              </div>
              <div className="flex items-center justify-between text-[#475467] dark:text-[#B4B4BC]">
                <span>Light Mist</span>
                <span className="text-[#0E1116] dark:text-[#F5F5F7]">#ECEEF2 / #E4E7EC</span>
              </div>
            </div>
          </LiquidGlassCard>
        </ScrollReveal>

        <ScrollReveal delayMs={120}>
          <LiquidGlassCard className="rounded-[24px] sm:rounded-[26px] p-5 sm:p-8 h-full flex flex-col justify-between">
            <div>
              <p className="text-xs text-[#667085] dark:text-[#8E8E98]">
                03. Prismatic Edge Optics
              </p>
              <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                Pointer-Reactive Glass Rim
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#475467] dark:text-[#B4B4BC]">
                Move across any Liquid Glass surface to bend subtle iridescent light along its 1px hairline border—keeping interior typography crisp and unobstructed.
              </p>
            </div>

            <div className="mt-6 border-t border-black/8 dark:border-white/9 pt-4 text-xs text-[#667085] dark:text-[#8E8E98] font-mono-tabular">
              1px solid rgba(255, 255, 255, 0.09)
            </div>
          </LiquidGlassCard>
        </ScrollReveal>

        <ScrollReveal delayMs={180} className="md:col-span-2">
          <LiquidGlassCard className="rounded-[24px] sm:rounded-[26px] p-5 sm:p-8 h-full flex flex-col justify-between">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div>
                <p className="text-xs text-[#667085] dark:text-[#8E8E98]">
                  04. Spring Motion &amp; Keyless Navigation
                </p>
                <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-tight text-[#0E1116] dark:text-[#F5F5F7]">
                  Built for Fluid 120Hz Displays &amp; Legacy Devices Alike
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#475467] dark:text-[#B4B4BC]">
                  From Android 6.0 handsets to flagship Android 17 hardware and desktop browsers, ZynxOS coordinates blur-to-sharp reveals using GPU-composited transforms and opacity.
                </p>
              </div>

              <div className="space-y-3 border-t md:border-t-0 md:border-l border-black/8 dark:border-white/9 pt-4 md:pt-0 md:pl-6">
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs text-[#667085] dark:text-[#8E8E98]">Android Floor</span>
                  <span className="font-mono-tabular text-sm font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                    6.0 – 17 Supported
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs text-[#667085] dark:text-[#8E8E98]">Motion Curve</span>
                  <span className="font-mono-tabular text-sm font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                    (0.22, 1, 0.36, 1)
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs text-[#667085] dark:text-[#8E8E98]">Smart Route + 3D Maps</span>
                  <span className="font-mono-tabular text-sm font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                    Keyless Built-in
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-xs text-[#667085] dark:text-[#8E8E98]">AI Image Generation</span>
                  <span className="font-mono-tabular text-sm font-semibold text-[#0E1116] dark:text-[#F5F5F7]">
                    Unlimited · $0
                  </span>
                </div>
              </div>
            </div>
          </LiquidGlassCard>
        </ScrollReveal>
      </div>
    </section>
  );
};
