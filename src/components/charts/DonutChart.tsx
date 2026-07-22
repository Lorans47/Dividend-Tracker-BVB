import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { G, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '../../context/ThemeContext';
import { spacing } from '../../theme';
import { fs } from '../../responsive';

type Segment = { name: string; amount: number; color: string };

type Props = {
  data: Segment[];
  size: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
};

export const DonutChart: React.FC<Props> = ({
  data,
  size,
  thickness = 28,
  centerLabel,
  centerValue,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const total = data.reduce((a, b) => a + b.amount, 0);
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;

  let offset = 0;
  const gap = 1.5;

  return (
    <View style={styles.wrap}>
      <View style={{ width: size, height: size }}>
        <Svg width={size} height={size}>
          <Defs>
            <LinearGradient id="donutBg" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.donutTrackA} />
              <Stop offset="1" stopColor={colors.donutTrackB} />
            </LinearGradient>
          </Defs>
          <G rotation={-90} originX={cx} originY={cy}>
            <Circle
              cx={cx}
              cy={cy}
              r={r}
              stroke="url(#donutBg)"
              strokeWidth={thickness}
              fill="transparent"
            />
            {total > 0 &&
              data.map((seg, i) => {
                const portion = seg.amount / total;
                const len = Math.max(portion * C - gap, 0);
                const dash = `${len} ${C - len}`;
                const circle = (
                  <Circle
                    key={i}
                    cx={cx}
                    cy={cy}
                    r={r}
                    stroke={seg.color}
                    strokeWidth={thickness}
                    strokeDasharray={dash}
                    strokeDashoffset={-offset}
                    strokeLinecap="butt"
                    fill="transparent"
                  />
                );
                offset += portion * C;
                return circle;
              })}
          </G>
        </Svg>
        <View style={[styles.center, { width: size, height: size }]} pointerEvents="none">
          <View style={{ width: size - thickness * 2 + 8, alignItems: 'center' }}>
            {centerLabel && (
              <Text style={styles.centerLabel} numberOfLines={1} adjustsFontSizeToFit>
                {centerLabel}
              </Text>
            )}
            {centerValue && (
              <Text style={styles.centerValue} numberOfLines={1} adjustsFontSizeToFit>
                {centerValue}
              </Text>
            )}
          </View>
        </View>
      </View>

      <View style={styles.legend}>
        {data.map((seg) => {
          const pct = total > 0 ? Math.round((seg.amount / total) * 100) : 0;
          return (
            <View key={seg.name} style={styles.legendRow}>
              <View style={[styles.dot, { backgroundColor: seg.color }]} />
              <Text style={styles.legendName}>{seg.name}</Text>
              <Text style={styles.legendPct}>{pct}%</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const makeStyles = (colors: any) =>
  StyleSheet.create({
    wrap: {
      flexDirection: 'column',
      alignItems: 'center',
      gap: spacing.lg,
    },
    center: {
      position: 'absolute',
      top: 0,
      left: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerLabel: {
      fontSize: fs(10),
      color: colors.textMuted,
      letterSpacing: 1.4,
      textTransform: 'uppercase',
      fontWeight: '700',
      textAlign: 'center',
    },
    centerValue: {
      fontSize: fs(17),
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.3,
      marginTop: 6,
      textAlign: 'center',
    },
    legend: {
      width: '100%',
      gap: spacing.sm,
    },
    legendRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    legendName: {
      flex: 1,
      fontSize: fs(13),
      fontWeight: '600',
      color: colors.text,
    },
    legendPct: {
      fontSize: fs(13),
      fontWeight: '600',
      color: colors.textMuted,
    },
  });
