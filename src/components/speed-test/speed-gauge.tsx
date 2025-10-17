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
    <div style={{ width: '350px', height: '200px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          innerRadius="85%"
          outerRadius="100%"
          data={data}
          startAngle={180}
          endAngle={0}
          barSize={30}
        >
          <PolarAngleAxis
            type="number"
            domain={[0, MAX_SPEED]}
            angleAxisId={0}
            tick={false}
          />
          <RadialBar
            background={{ fill: 'hsl(var(--muted))' }}
            dataKey="value"
            cornerRadius={15}
            className="fill-primary"
          />
        </RadialBarChart>
      </ResponsiveContainer>
    </div>
  );
}
