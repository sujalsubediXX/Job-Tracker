import { memo, useEffect, useState } from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';

const { width: W, height: H } = Dimensions.get('window');
const make = () => Array.from({ length: 22 }, () => ({ x: Math.random() * W, y: Math.random() * H,
  vx: Math.random() * 2 - 1, vy: Math.random() * 2 - 1 }));

// Grid plus drifting connected dots, as on the portfolio
function Network({ color }) {
  const [dots, setDots] = useState(make);
  useEffect(() => {
    const id = setInterval(() => setDots((list) => list.map((d) => ({
      ...d, x: (d.x + d.vx + W) % W, y: (d.y + d.vy + H) % H }))), 60);
    return () => clearInterval(id);
  }, []);
  const lines = [];
  dots.forEach((a, i) => dots.slice(i + 1).forEach((b, j) => {
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    if (len < 130) lines.push(
      <View key={`${i}-${j}`} style={{ position: 'absolute', height: 1, width: len, backgroundColor: color,
        opacity: (1 - len / 130) * 0.5, left: (a.x + b.x - len) / 2, top: (a.y + b.y) / 2,
        transform: [{ rotate: `${Math.atan2(b.y - a.y, b.x - a.x)}rad` }] }} />);
  }));
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: Math.ceil(W / 42) }, (_, i) => (
        <View key={`v${i}`} style={{ position: 'absolute', left: i * 42, top: 0, bottom: 0, width: 1, backgroundColor: color, opacity: 0.08 }} />))}
      {Array.from({ length: Math.ceil(H / 42) }, (_, i) => (
        <View key={`h${i}`} style={{ position: 'absolute', top: i * 42, left: 0, right: 0, height: 1, backgroundColor: color, opacity: 0.08 }} />))}
      {lines}
      {dots.map((d, i) => (
        <View key={i} style={{ position: 'absolute', left: d.x - 2, top: d.y - 2, width: 4, height: 4, borderRadius: 2, backgroundColor: color, opacity: 0.6 }} />))}
    </View>
  );
}

export default memo(Network);
