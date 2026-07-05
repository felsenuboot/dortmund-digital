import { ImageResponse } from 'next/og';
import { city } from '@/config/city';

// Generates the browser-tab favicon as a PNG (broadly supported, unlike an
// SVG favicon which some browsers — e.g. Safari — refuse to show in the tab):
// a rounded square with the city letter. Dortmund uses black-on-gold, echoing
// its arms (black eagle on a golden field); falls back to the flag's first
// colour on white for cities without an explicit favicon palette.
export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  const bg = city.favicon?.bg ?? city.flag.stripes[0];
  const fg = city.favicon?.fg ?? '#ffffff';
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: bg,
          color: fg,
          fontSize: 23,
          fontWeight: 700,
          borderRadius: 7,
        }}
      >
        {city.faviconLetter}
      </div>
    ),
    size,
  );
}
