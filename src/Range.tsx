// The landscape stays sharp at any size and uses no external assets.
export function Range() {
  const birds = [
    [510, 86, 1],
    [546, 70, 0.68],
    [563, 95, 0.57],
    [793, 49, 0.83],
    [816, 39, 0.56],
  ];
  let n = 74;
  const random = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  const pines = (
    start: number,
    end: number,
    base: number,
    slope: number,
    size: number,
  ) => {
    const trees = [];
    for (let x = start; x < end; x += 2 + random() * 7) {
      const h = size * (0.25 + random());
      trees.push(
        <use
          href="#pine"
          key={x}
          transform={
            "translate(" +
            x +
            " " +
            (base + slope * (x - start) + 5) +
            ") scale(" +
            h / 50 +
            ")"
          }
        />,
      );
    }
    return trees;
  };
  return (
    <svg
      viewBox="0 0 1000 240"
      preserveAspectRatio="none"
      className="range"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#ffdfba" />
          <stop offset="1" stopColor="#fff1d5" />
        </linearGradient>
        <linearGradient id="veil">
          <stop stopColor="#fff0dc" />
          <stop offset=".28" stopColor="#fff0dc" stopOpacity=".95" />
          <stop offset=".66" stopColor="#ffe7c7" stopOpacity="0" />
        </linearGradient>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".56"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <path
          id="pine"
          d="M0 0V-9L-9 -7L-5 -13L-8 -12L-4 -20L-7 -19L-3 -26L-5 -25L-2 -34L-4 -33L0 -50L4 -32L2 -33L6 -24L4 -25L7 -18L4 -19L9 -11L5 -12L10 -7L1 -9V0Z"
        />
      </defs>
      <path fill="url(#sky)" d="M0 0H1000V240H0Z" />
      <circle cx="657" cy="95" r="59" fill="#fff9db" />
      <g fill="#fff8df" opacity=".75">
        <path d="M331 122q11 -6 44 -6q18 -15 29 -8q27 -33 51 -3q21 -1 28 8l51 8Z" />
        <path d="M807 78l56 -6q11 -19 30 -14q22 -29 48 -1q19 -3 30 11l29 8Z" />
        <path d="M520 106l42 -3 11 -4 22 2 29 5Z" />
      </g>
      <path
        fill="#ffc38d"
        d="M163 211L344 156L378 159L440 134L460 140L498 115L533 132L581 104L623 125L649 118L682 135L781 106L802 113L882 89L902 103L944 80L1000 95V240H163Z"
      />
      <path
        fill="#ffa66e"
        d="M195 222L376 184L464 154L473 155L524 133L552 148L607 121L658 146L689 125L749 150L836 98L884 120L928 104L1000 82V240H195Z"
      />
      <path
        fill="#ed8455"
        d="M330 211L455 181L511 158L549 171L568 164L596 175L638 154L676 120L698 116L731 84L748 92L790 123L845 101L904 130L933 124L1000 93V240H330Z"
      />
      <path
        fill="#f8985b"
        d="M415 240L555 199L651 168L687 147L715 128L741 97L754 93L778 57L794 66L824 99L837 103L876 144L945 181L1000 183V240Z"
      />
      <path
        fill="#db6542"
        d="M778 57L794 66L824 99L837 103L879 141L960 182L958 217L874 190L841 151L813 139L795 102L786 108L769 95L780 79Z"
      />
      <path
        fill="#ffcd8f"
        d="M778 57L758 99L748 102L729 132L733 111L715 128L741 97L754 93ZM764 119L753 151L695 180L736 148Z"
      />
      <path
        fill="#bd523b"
        d="M547 240L699 200L758 164L782 142L798 145L833 119L863 141L890 133L910 140L955 122L1000 119V240Z"
      />
      <path
        fill="#dd6d45"
        d="M340 239L442 202L514 193L565 181L628 197L668 207L715 219L757 223V240Z"
      />
      <g fill="#994339">
        <path d="M581 240L652 208L732 188L776 168L823 175L913 208L1000 217V240Z" />
        {pines(660, 776, 208, -0.31, 13)}
        {pines(779, 867, 170, 0.22, 10)}
      </g>
      <g fill="#763836">
        <path d="M338 240L485 211L534 207L625 224L700 240Z" />
        {pines(450, 534, 219, -0.15, 20)}
        {pines(534, 669, 208, 0.2, 18)}
      </g>
      <g fill="#552f33">
        <path d="M640 240Q772 225 864 189L937 161L1000 150V240Z" />
        {pines(700, 862, 235, -0.26, 20)}
        {pines(862, 1000, 190, -0.29, 41)}
      </g>
      <g fill="#362931">
        {pines(920, 1000, 218, -0.6, 74)}
        <path d="M787 240L943 198L1000 174V240Z" />
      </g>
      <path d="M778 58V26" stroke="#64332b" strokeWidth="2" />
      <path
        fill="#ef4e22"
        d="M779 26Q790 22 799 28L809 29Q799 36 790 34L779 37Z"
      />
      {birds.map(([x, y, s]) => (
        <path
          key={x}
          d="M-10 -4Q-4 -5 0 1Q3 -5 11 -6Q3 -3 0 4Q-4 -2 -10 -4"
          fill="#8c513e"
          transform={"translate(" + x + " " + y + ") scale(" + s + ")"}
        />
      ))}
      <path filter="url(#grain)" opacity=".19" d="M0 0H1000V240H0Z" />
      <path fill="url(#veil)" d="M0 0H1000V240H0Z" />
    </svg>
  );
}
