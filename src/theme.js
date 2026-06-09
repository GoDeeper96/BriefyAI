import { createDarkTheme } from '@fluentui/react-components'

// Teal/turquoise brand — distinctly different from the indigo used in MayiHear
const briefyBrand = {
  10: '#011210',
  20: '#022622',
  30: '#033a33',
  40: '#055045',
  50: '#076759',
  60: '#0a806e',
  70: '#0d9982',
  80: '#10b398',  // primary
  90: '#28ccb0',
  100: '#44e2c8',
  110: '#62f5de',
  120: '#80fced',
  130: '#9bfff3',
  140: '#b8fff8',
  150: '#d5fffb',
  160: '#f0fffd',
}

export const briefyTheme = {
  ...createDarkTheme(briefyBrand),
  // Slightly blue-tinted dark backgrounds for depth
  colorNeutralBackground1: '#0f1117',
  colorNeutralBackground2: '#14171f',
  colorNeutralBackground3: '#191d27',
  colorNeutralBackground4: '#1e2230',
  colorNeutralBackground5: '#23273a',
  colorNeutralBackground6: '#282d42',
  colorNeutralBackgroundInverted: '#f3f6f8',
}
