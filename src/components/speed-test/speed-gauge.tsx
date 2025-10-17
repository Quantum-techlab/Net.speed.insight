'use client';

import {
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
} from 'recharts';

const MAX_SPEED = 1000; // Max speed in Mbps for the gauge

export default function SpeedGauge({ speed }: { speed: number }) {
  const data = [{ name: 'speed', value: speed }];

  return (
    <div style={{ width: '300px', height: '170px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="90%"
          outerRadius="100%"
          data={data}
          startAngle={180}
          endAngle={0}
          barSize={20}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, MAX_SPEED]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background
            dataKey="value"
            cornerRadius={10}
            className="fill-primary"
          />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
}
