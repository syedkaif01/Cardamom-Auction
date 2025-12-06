// components/PriceChart.tsx
import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Rect, Polyline, G, Text as SvgText } from "react-native-svg";
import { useAuctionStore } from "../store/auctionStore"; // adjust path if needed

type PriceChartProps = {
  lotId: string;
  height?: number;
  padding?: number;
  bgColor?: string;
  lineColor?: string;
};

export default function PriceChart({
  lotId,
  height = 140,
  padding = 12,
  bgColor = "#071127",
  lineColor = "#0ea5ff",
}: PriceChartProps) {
  // get all bids from store and filter for this lot
  const bids = useAuctionStore((s) => s.bids);
  const data = bids.filter((b) => b.lotId === lotId).map((b) => b.amount);

  // If no bids, show demo/mock baseline (so graph still shows)
  const values = data.length > 0 ? data : [920, 950]; // demo fallback

  // chart width will be 100% of container; we use viewBox with fixed width to make layout easier
  const viewWidth = 320; // svg view width
  const viewHeight = height;

  // compute x coordinates spread evenly
  const n = values.length;
  const xStep = n > 1 ? (viewWidth - padding * 2) / (n - 1) : 0;
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const range = maxVal - minVal || 1;

  const points = values.map((v, i) => {
    const x = padding + i * xStep;
    // flip y so larger price is higher on chart
    const y = padding + (1 - (v - minVal) / range) * (viewHeight - padding * 2);
    return `${x},${y}`;
  });

  // labels on left and right
  const leftLabel = String(minVal);
  const rightLabel = String(maxVal);

  return (
    <View style={styles.container}>
      <Svg width="100%" height={viewHeight} viewBox={`0 0 ${viewWidth} ${viewHeight}`}>
        {/* background rect */}
        <Rect x="0" y="0" width={viewWidth} height={viewHeight} rx="8" fill={bgColor} />
        {/* faint grid band (optional) */}
        <G opacity={0.14}>
          <Rect x={padding} y={padding} width={viewWidth - padding * 2} height={viewHeight - padding * 2} fill="#031426" />
        </G>

        {/* polyline (the price line) */}
        <Polyline
          points={points.join(" ")}
          fill="none"
          stroke={lineColor}
          strokeWidth={3}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* small circles at data points (optional) */}
        {points.map((pt, idx) => {
          const [cx, cy] = pt.split(",").map(Number);
          return (
            <G key={`p${idx}`}>
              <Rect
                x={cx - 1.5}
                y={cy - 1.5}
                width={3}
                height={3}
                rx={1.5}
                fill={lineColor}
                opacity={0.95}
              />
            </G>
          );
        })}

        {/* left & right labels */}
        <SvgText
          x={8}
          y={12}
          fill="#9aa6b6"
          fontSize="10"
          fontWeight="500"
        >
          {leftLabel}
        </SvgText>
        <SvgText
          x={viewWidth - 18}
          y={12}
          fill="#ffffff"
          fontSize="12"
          fontWeight="700"
          textAnchor="end"
        >
          {rightLabel}
        </SvgText>
      </Svg>

      {/* small caption */}
      <Text style={styles.caption}>Price trend (demo)</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  caption: {
    textAlign: "center",
    fontSize: 12,
    color: "#9aa6b6",
    marginTop: 6,
  },
});
