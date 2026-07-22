import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect, Line, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { fs, isSmall, isXSmall } from '../../responsive';

type Props = {
  labels: string[];
  data: number[];
  width: number;
  height?: number;
  highlightIndex?: number;
};

// Paddings scale down on small phones so the bars keep breathing room
// on ecrane de 320–360 px lățime.
const PADDING_LEFT = isXSmall ? 32 : isSmall ? 38 : 44;
const PADDING_RIGHT = isSmall ? 8 : 12;
const PADDING_TOP = 14;
const PADDING_BOTTOM = isSmall ? 24 : 28;
const AXIS_FS = fs(isSmall ? 9 : 10);
const LABEL_FS = fs(isSmall ? 9 : 10);

const niceMax = (max: number): number => {
  if (max <= 0) return 10;
  const exp = Math.pow(10, Math.floor(Math.log10(max)));
  const rel = max / exp;
  let nice;
  if (rel <= 1) nice = 1;
  else if (rel <= 2) nice = 2;
  else if (rel <= 5) nice = 5;
  else nice = 10;
  return nice * exp;
};

const fmt = (n: number): string => {
  if (n >= 1000) return `${Math.round(n / 100) / 10}k`;
  return String(Math.round(n));
};

export const BarChart: React.FC<Props> = ({
  labels,
  data,
  width,
  height = 220,
  highlightIndex,
}) => {
  const { colors } = useTheme();
  const chartW = width - PADDING_LEFT - PADDING_RIGHT;
  const chartH = height - PADDING_TOP - PADDING_BOTTOM;
  const max = niceMax(Math.max(...data, 1));
  const slot = chartW / data.length;
  const barW = Math.min(slot * 0.55, 22);

  const gridSteps = 4;
  const gridValues = Array.from({ length: gridSteps + 1 }, (_, i) => (max / gridSteps) * i);

  return (
    <View>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#60a5fa" stopOpacity={1} />
            <Stop offset="1" stopColor="#2563eb" stopOpacity={1} />
          </LinearGradient>
          <LinearGradient id="barGradMuted" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.barMutedA} stopOpacity={1} />
            <Stop offset="1" stopColor={colors.barMutedB} stopOpacity={1} />
          </LinearGradient>
        </Defs>

        {gridValues.map((v, i) => {
          const y = PADDING_TOP + chartH - (v / max) * chartH;
          return (
            <React.Fragment key={i}>
              <Line
                x1={PADDING_LEFT}
                y1={y}
                x2={width - PADDING_RIGHT}
                y2={y}
                stroke={colors.border}
                strokeWidth={1}
                strokeDasharray={i === 0 ? undefined : '3 4'}
              />
              <SvgText
                x={PADDING_LEFT - 6}
                y={y + 4}
                fontSize={AXIS_FS}
                fill={colors.textFaint}
                textAnchor="end"
              >
                {fmt(v)}
              </SvgText>
            </React.Fragment>
          );
        })}

        {data.map((v, i) => {
          const barH = (v / max) * chartH;
          const x = PADDING_LEFT + slot * i + (slot - barW) / 2;
          const y = PADDING_TOP + chartH - barH;
          const isActive = v > 0;
          const isHi = highlightIndex === i;
          const fill = !isActive
            ? 'url(#barGradMuted)'
            : isHi
            ? '#1d4ed8'
            : 'url(#barGrad)';
          return (
            <React.Fragment key={i}>
              <Rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(barH, 2)}
                rx={4}
                ry={4}
                fill={fill}
              />
              <SvgText
                x={x + barW / 2}
                y={height - PADDING_BOTTOM + (isSmall ? 14 : 16)}
                fontSize={LABEL_FS}
                fill={colors.textMuted}
                textAnchor="middle"
                fontWeight="600"
              >
                {labels[i]}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>
    </View>
  );
};

export const legendStyles = StyleSheet.create({});
