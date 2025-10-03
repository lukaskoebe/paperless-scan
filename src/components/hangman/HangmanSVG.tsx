// Hangman SVG components for different states

export const HangmanStart = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="512"
    height="512"
    viewBox="0 0 512 512"
    className="w-full h-full"
  >
    <circle
      cx="32"
      cy="32"
      r="32"
      transform="translate(0 448)"
      fill="currentColor"
    />
  </svg>
);

// Base hangman component that shows different parts based on the number of tries
export const HangmanBase = ({ tries }: { tries: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="512"
    height="512"
    viewBox="0 0 512 512"
    className="w-full h-full"
  >
    {/* Base platform - always faded outline */}
    <g opacity="0.5" stroke="currentColor" strokeWidth="2" fill="none">
      <rect width="512" height="26" transform="translate(0 484)" />
      <rect width="10" height="54" transform="translate(64 458)" />
    </g>

    {/* Vertical post */}
    <g opacity={tries <= 7 ? 1 : 0.3} fill="currentColor">
      <rect width="28" height="512" transform="translate(54 0)" />
      <rect width="54" height="8" transform="translate(54 14)" />
    </g>

    {/* Top beam */}
    <g opacity={tries <= 6 ? 1 : 0.3} fill="currentColor">
      <rect width="394" height="28" transform="translate(82 0)" />
    </g>

    {/* Support beam */}
    <g opacity={tries <= 6 ? 1 : 0.3} fill="currentColor">
      <path
        d="M5342,119.424l59.526-59.393H5440.1L5342,159.262Z"
        transform="translate(-5260 -28)"
      />
    </g>

    {/* Noose */}
    <g opacity={tries <= 5 ? 1 : 0.3} fill="currentColor">
      <rect width="10" height="76" transform="translate(356 28)" />
    </g>

    {/* Head */}
    <g opacity={tries <= 4 ? 1 : 0.3} transform="translate(324 100)">
      <circle
        cx="37"
        cy="37"
        r="37"
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
      />
      <circle
        cx="5"
        cy="5"
        r="5"
        transform="translate(22 22)"
        fill="currentColor"
      />
      <ellipse
        cx="4"
        cy="5"
        rx="4"
        ry="5"
        transform="translate(42 22)"
        fill="currentColor"
      />
      <path
        d="M27.429,14.856H0a15.4,15.4,0,0,1,4.017-10.5,12.981,12.981,0,0,1,19.395,0,15.41,15.41,0,0,1,4.017,10.5Z"
        transform="translate(22.857 40.001)"
        fill="currentColor"
      />
    </g>

    {/* Body */}
    <g opacity={tries <= 3 ? 1 : 0.3} fill="currentColor">
      <rect width="10" height="106" transform="translate(356 182)" />
    </g>

    {/* Arms */}
    <g opacity={tries <= 2 ? 1 : 0.3} fill="currentColor">
      <g transform="translate(291.429 104.191)">
        <rect
          width="9.143"
          height="105.143"
          transform="translate(60.489 91.238) rotate(150)"
        />
        <rect
          width="9.143"
          height="105.143"
          transform="translate(132.124 0) rotate(30)"
        />
      </g>
    </g>

    {/* Legs */}
    <g opacity={tries <= 1 ? 1 : 0.3} fill="currentColor">
      <g transform="translate(291.429 240)">
        <rect
          width="9.143"
          height="105.143"
          transform="translate(20 140) rotate(-150)"
        />
        <rect
          width="9.143"
          height="105.143"
          transform="translate(70.124 50) rotate(-30)"
        />
      </g>
    </g>

    {/* Base platform - active when tries <= 8 */}
    <g opacity={tries <= 8 ? 1 : 0.3} fill="currentColor">
      <rect width="512" height="26" transform="translate(0 484)" />
      <rect width="10" height="54" transform="translate(64 458)" />
    </g>
  </svg>
);

export const HangmanDead = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="512"
    height="512"
    viewBox="0 0 512 512"
    className="w-full h-full"
  >
    <g transform="translate(128 128)">
      <circle
        cx="128"
        cy="128"
        r="128"
        fill="none"
        stroke="currentColor"
        strokeWidth="32"
      />
      <rect
        width="96"
        height="16"
        transform="translate(80 160)"
        fill="currentColor"
      />
      <path
        d="M42,54H90V70H42Z"
        transform="translate(91.8 4.118) rotate(45)"
        fill="currentColor"
      />
      <path
        d="M42,54H90V70H42Z"
        transform="translate(158.545 4.118) rotate(45)"
        fill="currentColor"
      />
      <path
        d="M0,0H48V16H0Z"
        transform="translate(117.256 83.314) rotate(135)"
        fill="currentColor"
      />
      <path
        d="M0,0H48V16H0Z"
        transform="translate(184 83.314) rotate(135)"
        fill="currentColor"
      />
      <rect
        width="16"
        height="32"
        transform="translate(158 160)"
        fill="currentColor"
      />
    </g>
    <g transform="translate(240)" fill="currentColor">
      <rect width="32" height="136" />
    </g>
    <g transform="translate(240 400)" fill="currentColor">
      <rect width="32" height="112" />
    </g>
    <g transform="translate(149.146 400)" fill="currentColor">
      <path
        d="M.082.007,30.77-.006l-.155,352.051-30.687.013Z"
        transform="matrix(-0.985, -0.174, 0.174, -0.985, 30.303, 352.013)"
      />
      <path
        d="M0,0,30.687.013l.155,352.051L.155,352.051Z"
        transform="matrix(0.985, -0.174, 0.174, 0.985, 122.199, 5.316)"
      />
    </g>
  </svg>
);

export const HangmanWon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="512"
    height="512"
    viewBox="0 0 512 512"
    className="w-full h-full"
  >
    <g transform="translate(240 404)" fill="currentColor">
      <rect width="32" height="108" />
    </g>
    <g transform="translate(188.934 132)" fill="currentColor">
      <path
        d="M31.61,6.1V119.512H0V11.806Z"
        transform="matrix(-0.985, -0.174, 0.174, -0.985, 30.07, 391.722)"
      />
      <rect
        width="32"
        height="180"
        transform="translate(212.439 158.093) rotate(45)"
      />
      <rect width="32" height="180" transform="translate(203.066)" />
    </g>
    <g transform="translate(128 120)">
      <circle
        cx="128"
        cy="128"
        r="128"
        fill="none"
        stroke="currentColor"
        strokeWidth="32"
      />
      <ellipse
        cx="16"
        cy="15.938"
        rx="16"
        ry="15.938"
        transform="translate(80 80.125)"
        fill="currentColor"
      />
      <ellipse
        cx="16"
        cy="15.938"
        rx="16"
        ry="15.938"
        transform="translate(144 80.125)"
        fill="currentColor"
      />
      <path
        d="M47.977,51.975A44.53,44.53,0,0,1,29.3,47.89a47.8,47.8,0,0,1-15.25-11.139A52.239,52.239,0,0,1,3.77,20.231,55.39,55.39,0,0,1,0,0H95.954a55.389,55.389,0,0,1-3.77,20.231A52.239,52.239,0,0,1,81.9,36.752,47.8,47.8,0,0,1,66.652,47.89,44.53,44.53,0,0,1,47.977,51.975Z"
        transform="translate(79.963 139.932)"
        fill="currentColor"
      />
    </g>
  </svg>
);
