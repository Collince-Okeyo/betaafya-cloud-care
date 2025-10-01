
import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

export default function SplashIcon() {
  return (
    <Svg width="200" height="200" viewBox="0 0 200 200">
      {/* Hospital Building Base */}
      <Path
        d="M40 160 H160 V80 H120 V40 H80 V80 H40 V160"
        fill="#0EA5E9"
        stroke="#FFFFFF"
        strokeWidth="4"
      />
      
      {/* Cross Symbol */}
      <Path
        d="M90 100 H110 V120 H130 V140 H110 V160 H90 V140 H70 V120 H90 V100"
        fill="#FFFFFF"
      />
      
      {/* Windows */}
      <Circle cx="60" cy="100" r="8" fill="#FFFFFF" />
      <Circle cx="140" cy="100" r="8" fill="#FFFFFF" />
      <Circle cx="60" cy="140" r="8" fill="#FFFFFF" />
      <Circle cx="140" cy="140" r="8" fill="#FFFFFF" />
      
      {/* Building Top */}
      <Path
        d="M70 40 H130 V20 H70 V40"
        fill="#0EA5E9"
        stroke="#FFFFFF"
        strokeWidth="4"
      />
    </Svg>
  );
}
