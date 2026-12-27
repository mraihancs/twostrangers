import { Lock, Video } from 'lucide-react';
import type { Translations } from '../lib/i18n';

interface WorldMapVisualProps {
  t: Translations;
}

// Compact dot-grid world silhouette coordinates (x, y) on a 440x240 viewBox
const MAP_DOTS: [number, number][] = [
  // North America
  [44, 64],[56, 60],[68, 58],[80, 56],[92, 58],[104, 62],[116, 66],
  [50, 72],[62, 70],[74, 70],[86, 70],[98, 72],[110, 74],[122, 76],
  [56, 84],[68, 84],[80, 84],[92, 84],[104, 84],[116, 86],
  [66, 96],[78, 96],[90, 96],[102, 96],
  [78, 108],[90, 108],
  [88, 120],
  // South America
  [114, 134],[126, 136],[136, 142],
  [116, 148],[128, 150],[140, 152],
  [120, 162],[132, 164],[142, 166],
  [124, 176],[134, 178],
  [126, 190],[132, 200],
  // Europe
  [200, 56],[212, 54],[224, 54],[236, 56],
  [196, 68],[208, 66],[220, 66],[232, 66],[244, 68],
  [194, 80],[206, 78],[218, 78],[230, 80],[242, 80],
  [202, 90],[214, 90],[226, 90],
  // Africa
  [200, 108],[212, 106],[224, 108],[236, 110],[248, 112],
  [196, 120],[208, 120],[220, 120],[232, 120],[244, 122],
  [204, 132],[216, 132],[228, 132],[240, 134],
  [216, 144],[228, 144],[238, 146],
  [218, 158],[230, 158],
  [222, 170],[232, 170],
  [226, 182],
  // Middle East & Asia
  [256, 58],[268, 56],[280, 54],[292, 54],[304, 56],[316, 58],[328, 60],[340, 64],[352, 68],
  [256, 70],[268, 68],[280, 68],[292, 68],[304, 68],[316, 70],[328, 72],[340, 76],[352, 78],
  [256, 82],[268, 82],[280, 82],[292, 82],[304, 82],[316, 84],[328, 84],[340, 88],[352, 90],[364, 92],
  [254, 94],[266, 94],[278, 94],[290, 96],[302, 96],[314, 96],[326, 98],[338, 100],[350, 100],[362, 102],
  [258, 106],[270, 108],[284, 108],[296, 108],[308, 110],[320, 110],[332, 112],[344, 112],[356, 114],
  [288, 120],[300, 122],[312, 122],[324, 124],[336, 124],[348, 126],
  [308, 134],[320, 136],[334, 138],[346, 140],
  [324, 150],[338, 150],[352, 150],
  // Japan / East rim
  [376, 88],[378, 100],[374, 112],
  // Australia
  [346, 174],[358, 174],[370, 176],[382, 178],
  [344, 186],[356, 186],[368, 188],[380, 190],
  [352, 198],[364, 198],[376, 198],
];

// Anchor points
const DHAKA = { x: 312, y: 120 };
const TORONTO = { x: 96, y: 74 };
const LONDON = { x: 204, y: 70 };
const TOKYO = { x: 374, y: 100 };
const SYDNEY = { x: 368, y: 190 };

export function WorldMapVisual({ t }: WorldMapVisualProps) {
  return (
    <div className="relative w-full h-full min-h-[260px] sm:min-h-[340px] flex items-center justify-center select-none">
      <div className="relative w-full max-w-[520px] py-8">
        <svg
          viewBox="0 0 440 235"
          className="w-full h-auto"
          role="img"
          aria-label="Global connection map linking Bangladesh with cities worldwide"
        >
          {/* Subtle world dots */}
          <g className="fill-[#006a4e]/25 dark:fill-emerald-300/22">
            {MAP_DOTS.map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r="2.4" />
            ))}
          </g>

          {/* Animated dashed connection arcs */}
          <path
            d={`M ${TORONTO.x} ${TORONTO.y} Q 204 26 ${DHAKA.x} ${DHAKA.y}`}
            fill="none"
            stroke="#006A4E"
            strokeWidth="1.7"
            strokeDasharray="4 4"
            className="animate-arc-flow dark:stroke-emerald-400"
          />
          <path
            d={`M ${LONDON.x} ${LONDON.y} Q 260 52 ${DHAKA.x} ${DHAKA.y}`}
            fill="none"
            stroke="#D93848"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="animate-arc-flow"
          />
          <path
            d={`M ${DHAKA.x} ${DHAKA.y} Q 348 92 ${TOKYO.x} ${TOKYO.y}`}
            fill="none"
            stroke="#006A4E"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="animate-arc-flow dark:stroke-emerald-400"
          />
          <path
            d={`M ${DHAKA.x} ${DHAKA.y} Q 354 148 ${SYDNEY.x} ${SYDNEY.y}`}
            fill="none"
            stroke="#D93848"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            className="animate-arc-flow"
          />

          {/* Outer halo ring around Dhaka */}
          <circle
            cx={DHAKA.x}
            cy={DHAKA.y}
            r="11"
            className="fill-[#006a4e]/14 dark:fill-emerald-400/20"
          />
          <circle
            cx={DHAKA.x}
            cy={DHAKA.y}
            r="5.2"
            fill="#006A4E"
            className="stroke-white dark:stroke-[#111f1b]"
            strokeWidth="2"
          />

          {/* Partner city dots */}
          {[TORONTO, LONDON, TOKYO, SYDNEY].map((pt, i) => (
            <circle
              key={i}
              cx={pt.x}
              cy={pt.y}
              r="4"
              fill="#D93848"
              className="stroke-white dark:stroke-[#111f1b]"
              strokeWidth="1.6"
            />
          ))}
        </svg>

        {/* Top-right floating connection caption */}
        <div className="animate-gentle-float absolute top-2 right-2 sm:top-3 sm:right-4 bg-white dark:bg-[#162823] rounded-xl px-3.5 py-2 shadow-[0_10px_28px_-12px_rgba(15,42,34,0.22)] dark:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)] border border-[#0f2a22]/8 dark:border-emerald-200/12">
          <div className="text-[11px] font-semibold text-[#006a4e] dark:text-emerald-400 leading-tight">
            {t.mapConnected}
          </div>
          <div className="text-xs font-medium text-[#0d261f] dark:text-emerald-50 whitespace-nowrap mt-0.5">
            Dhaka ↔ London
          </div>
        </div>

        {/* Bottom-left greeting preview */}
        <div className="animate-gentle-float-delayed absolute bottom-6 left-0 sm:bottom-8 sm:left-2 bg-white dark:bg-[#162823] rounded-xl px-3.5 py-2 shadow-[0_10px_28px_-12px_rgba(15,42,34,0.22)] dark:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)] border border-[#0f2a22]/8 dark:border-emerald-200/12">
          <span className="text-xs font-medium text-[#0d261f] dark:text-emerald-50 whitespace-nowrap">
            {t.mapGreeting}
          </span>
        </div>

        {/* Bottom-right mode tag */}
        <div className="absolute bottom-1 right-2 sm:bottom-2 sm:right-4 inline-flex items-center gap-1.5 bg-white dark:bg-[#162823] rounded-lg px-2.5 py-1.5 shadow-[0_10px_24px_-12px_rgba(15,42,34,0.18)] dark:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.65)] border border-[#0f2a22]/8 dark:border-emerald-200/12 text-[11px] font-medium text-[#486158] dark:text-emerald-200/85 whitespace-nowrap">
          <Lock className="w-3 h-3 text-[#006a4e] dark:text-emerald-400" aria-hidden="true" />
          <Video className="w-3 h-3 text-[#d93848]" aria-hidden="true" />
          <span>{t.mapBadge}</span>
        </div>
      </div>
    </div>
  );
}
