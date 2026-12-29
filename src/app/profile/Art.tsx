export const characters = ['Duck', 'Cat', 'Bear', 'Frog'];
export function Avatar({ index }: { index: number }) {
  const ink = '#102942',
    face = ['#fffcde', '#ff915b', '#b77245', '#88d4a2'][index];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 120"
      style={{ background: ['#ffd560', '#b9e5fc', '#ffd4bf', '#f6c5dd'][index], borderRadius: '50%' }}
    >
      <g stroke={ink} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
        <path fill="#147b72" d="M18 126Q18 90 49 84H75Q102 89 105 126Z" />
        <path fill="#fa6944" d="M42 86L24 99L26 89L10 88L36 77Z" />
        <g transform="rotate(-7 60 60)">
          {index === 2 && [33, 90].map((x) => <circle key={x} cx={x} cy="39" r="14" fill={face} />)}
          <path
            fill={face}
            d={
              index === 1
                ? 'M27 57L28 23L48 37Q60 33 76 38L96 23L97 59C112 112 6 108 27 57Z'
                : index === 3
                  ? 'M22 58C18 28 43 20 58 36Q65 35 69 37C89 21 109 40 101 60C115 106 6 105 22 58Z'
                  : 'M28 57C28 15 95 12 96 58Q107 91 65 94Q14 94 28 57Z'
            }
          />
          {index === 0 && (
            <>
              <path fill="#166e68" d="M28 46Q28 8 64 16L76 36Z" />
              <path fill="#166e68" d="M22 48Q34 34 84 30Q100 30 92 36L24 52Z" />
              <path stroke="#fff1c1" strokeWidth="2" d="M44 35Q41 22 53 17" />
            </>
          )}
          {index === 2 && <ellipse cx="69" cy="73" rx="19" ry="14" fill="#f4cc90" stroke="none" />}
          {[53, 83].map((x) => (
            <ellipse key={x} cx={x} cy={index === 3 ? 48 : 56} rx="3" ry="5" stroke="none" fill={ink} />
          ))}
          <path fill="none" d="M60 72Q67 79 77 71" />
          {index === 0 ? (
            <path fill="#ff9e28" d="M56 68Q60 58 73 64Q91 65 92 71Q89 79 61 75Q54 74 56 68Z" />
          ) : (
            index !== 3 && <path fill={ink} d="M64 64L72 64L68 68Z" />
          )}
          <ellipse cx="38" cy="68" rx="7" ry="4" fill="#ff9875" stroke="none" />
          {index === 1 && <path d="M31 67L15 63M32 73L14 76M91 68L106 65M92 73L104 77" />}
          <path fill="#fa6944" d="M27 82Q65 99 94 82L96 94Q62 110 24 92Z" />
        </g>
      </g>
    </svg>
  );
}

export function Journey({ work = false }: { work?: boolean } = {}) {
  return (
    <svg className="wp-journey" aria-hidden="true" viewBox="0 0 760 270" preserveAspectRatio="xMaxYMax meet">
      <defs>
        <g id="wp-pine">
          <path d="M0 0L-8 21H-4L-12 36H-7L-16 55H16L7 36H12L4 21H8Z" />
          <path d="M-2 50H2V65H-2Z" />
        </g>
        <path id="wp-cloud" d="M0 0Q3-13 21-11C22-38 61-39 65-15Q87-17 94 0Z" />
      </defs>
      <circle cx="585" cy="83" r="53" fill="var(--wp-sun, #ffac57)" />
      <g fill="var(--wp-cloud, #fffef0)">
        <use href="#wp-cloud" x="598" y="89" />
        <use href="#wp-cloud" transform="translate(315 76) scale(.68)" />
        <use href="#wp-cloud" transform="translate(91 124) scale(.8)" />
      </g>
      <path
        d="M25 172C137 49 220 166 267 100S177 47 218 93S337 123 433 44"
        stroke="var(--wp-trail, #29685f)"
        fill="none"
        strokeWidth="2"
        strokeDasharray="6 7"
        strokeLinecap="round"
      />
      <g transform="translate(428 43) rotate(-23)" stroke="#12334c" strokeWidth="2.6" strokeLinejoin="round">
        <path fill="#fffdee" d="M-7 0L-14-16L-6-16L6-6H22L8-32H17L41-6Q64-6 64 1Q64 7 42 7L18 27H9L24 7H2Z" />
        <path fill="#ff6045" d="M-7 0L-14-16L-6-16L6-6Z" />
        <path d="M13 0H37" strokeDasharray="3 4" />
      </g>
      {work ? (
        <Skyline />
      ) : (
        <>
          <path fill="#90c9bb" d="M45 232L191 127L224 144L297 98L361 145L524 158L672 98L760 117V227Z" />
          <path
            fill="#528e98"
            d="M280 180L362 123L397 117L470 63L497 88L515 91L592 151L698 100L760 68V206Z"
          />
          <path
            fill="#fffceb"
            d="M390 122L470 63L497 88L515 91L551 120L508 104L513 118L478 98L463 109L467 91L429 121L436 104Z"
          />
          <path
            fill="#327d79"
            d="M470 63L466 90L413 153L367 173L306 169L396 121L429 110L414 133Z"
            opacity=".65"
          />
          <path fill="#2e7775" d="M120 195Q224 117 325 145T519 154L615 120L658 139L760 92V213H125Z" />
          <path fill="#6db295" d="M0 270Q111 148 213 165T381 184Q473 156 602 167L755 119V229Z" />
          <path fill="#2d7971" d="M327 197Q431 162 526 177T760 115V196Z" />
          <path fill="#78d3c7" d="M132 196H760V270H40Z" />
          <path
            stroke="#f8f6d8"
            strokeWidth="2"
            d="M292 205H576M376 215H443M465 231H505M285 235H364M376 250H421M521 209H653M425 260H510M537 237H588"
          />
          <g transform="translate(471 224)">
            <path fill="#fffceb" d="M0-41L-24 0H0Z" />
            <path fill="#ff714b" d="M4-32L18 0H4Z" />
            <path fill="#113d50" d="M-28 3H23L16 10H-19Z" />
          </g>
          <path fill="#185962" d="M512 197Q624 182 674 145L760 122V206Z" />
          <g fill="#164952">
            {[576, 590, 604, 647, 670, 690, 719, 745].map((x, i) => (
              <use
                href="#wp-pine"
                key={x}
                transform={`translate(${x} ${160 - i * 9}) scale(${0.5 + i * 0.09})`}
              />
            ))}
          </g>
          <path fill="#92c077" d="M0 270Q65 240 113 203Q217 171 358 226L183 270Z" />
          <path fill="#136859" d="M12 270Q120 192 271 223L394 270Z" />
          <path fill="#113c48" d="M480 270Q617 206 760 202V270Z" />
          <g fill="#12404b">
            {[128, 145, 178, 206, 229, 618, 673, 710, 748].map((x, i) => (
              <use
                href="#wp-pine"
                key={x}
                transform={`translate(${x} ${i < 5 ? 196 - (i % 3) * 22 : 380 - i * 40}) scale(${i < 5 ? 0.77 + (i % 3) * 0.32 : 1.05 + (i - 5) * 0.6})`}
              />
            ))}
          </g>
          <path d="M19 270Q80 243 115 252T305 270" fill="#102942" />
          <g transform="translate(263 186) rotate(5)" stroke="#133549" strokeWidth="2.5">
            <path fill="#f55e39" d="M0 0H117Q144 0 152 25L153 33H0Z" />
            <path d="M0 24H152" stroke="#fff2ba" strokeWidth="5" />
            {[8, 27, 46, 65, 84, 103].map((x) => (
              <rect key={x} x={x} y="6" width="13" height="11" rx="2" fill="#fff9dd" />
            ))}
            <path fill="#133549" d="M127 6H139L147 17H127Z" />
            <path d="M-17 35H164" strokeWidth="5" />
          </g>
          <path fill="#1d605e" d="M87 270L212 214L430 234L300 270Z" />
          <path fill="#113a49" d="M31 270Q141 210 322 270Z" />
        </>
      )}
    </svg>
  );
}

function Skyline() {
  return (
    <g>
      <path
        fill="#9ecfc6"
        d="M52 270L124 189H176V156H240V204H331V123H414V164H495V97H534V153H615V130H698V74H760V270Z"
      />
      {[
        [168, 192, 45],
        [218, 150, 54],
        [278, 180, 68],
        [355, 113, 49],
        [408, 150, 64],
        [479, 102, 54],
        [537, 162, 50],
        [591, 117, 50],
        [647, 53, 54],
        [702, 92, 64],
      ].map(([x, y, w], i) => (
        <g key={x}>
          <path fill={['#236b70', '#4b9497', '#114454'][i % 3]} d={`M${x} 270V${y}h${w}V270Z`} />
          <path fill="#0d3748" opacity=".45" d={`M${x + w - 12} 270V${y}l12 8V270Z`} />
          {Array.from({ length: Math.floor((252 - y) / 17) }, (_, r) => (
            <path
              key={r}
              stroke={r % 3 ? '#abe0d2' : '#ffda88'}
              strokeWidth="6"
              strokeDasharray="6 5"
              d={`M${x + 7} ${y + 12 + r * 17}h${w - 22}`}
            />
          ))}
        </g>
      ))}
      <path d="M650 53L673 18L700 53ZM367 113V98H393V113Z" fill="#114454" />
      <path fill="#195260" d="M0 270Q120 194 250 220T487 224L760 179V270Z" />
      <path
        stroke="#bfe6cd"
        strokeWidth="4"
        fill="none"
        d="M120 229Q224 233 302 152Q382 232 461 229M302 142V258M251 196V240M357 202V243"
      />
      <path stroke="#102942" strokeWidth="10" d="M116 234H461" />
      <path fill="#102942" d="M15 270Q163 222 316 250T760 202V270Z" />
      <g transform="translate(445 174)" stroke="#102942" strokeWidth="5">
        <path fill="none" d="M28 15V3H57V15" />
        <rect y="14" width="85" height="58" rx="9" fill="#fa794b" />
        <path fill="none" d="M1 31Q43 48 84 31" />
        <rect x="36" y="32" width="13" height="13" rx="3" fill="#ffdc83" />
      </g>
    </g>
  );
}
