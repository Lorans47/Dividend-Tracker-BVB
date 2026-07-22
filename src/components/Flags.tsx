import React from 'react';
import Svg, { Rect, G, ClipPath, Defs, Path } from 'react-native-svg';

type Props = { width?: number; height?: number };

const VB_W = 60;
const VB_H = 40;

export const FlagRO: React.FC<Props> = ({ width = 30, height = 20 }) => (
  <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
    <Rect x="0" y="0" width={VB_W / 3} height={VB_H} fill="#002B7F" />
    <Rect x={VB_W / 3} y="0" width={VB_W / 3} height={VB_H} fill="#FCD116" />
    <Rect x={(VB_W / 3) * 2} y="0" width={VB_W / 3} height={VB_H} fill="#CE1126" />
  </Svg>
);

export const FlagGB: React.FC<Props> = ({ width = 30, height = 20 }) => (
  <Svg width={width} height={height} viewBox={`0 0 ${VB_W} ${VB_H}`}>
    <Defs>
      <ClipPath id="gb-clip">
        <Rect x="0" y="0" width={VB_W} height={VB_H} />
      </ClipPath>
    </Defs>
    <G clipPath="url(#gb-clip)">
      <Rect width={VB_W} height={VB_H} fill="#012169" />
      <Path
        d={`M0,0 L${VB_W},${VB_H} M${VB_W},0 L0,${VB_H}`}
        stroke="#FFFFFF"
        strokeWidth="8"
      />
      <Path
        d={`M0,0 L${VB_W},${VB_H} M${VB_W},0 L0,${VB_H}`}
        stroke="#C8102E"
        strokeWidth="4"
      />
      <Path
        d={`M${VB_W / 2},0 V${VB_H} M0,${VB_H / 2} H${VB_W}`}
        stroke="#FFFFFF"
        strokeWidth="10"
      />
      <Path
        d={`M${VB_W / 2},0 V${VB_H} M0,${VB_H / 2} H${VB_W}`}
        stroke="#C8102E"
        strokeWidth="6"
      />
    </G>
  </Svg>
);
