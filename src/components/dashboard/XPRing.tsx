"use client"

import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface XPRingProps {
  xpEarned: number;
  levelThreshold: number;
  level: number;
}

export function XPRing({ xpEarned, levelThreshold, level }: XPRingProps) {
  const percentage = Math.min((xpEarned / levelThreshold) * 100, 100);
  
  const data = [
    {
      name: 'XP',
      value: percentage,
      fill: 'hsl(var(--primary))',
    }
  ];

  return (
    <div className="flex flex-col items-center justify-center p-6 border rounded-xl bg-card text-card-foreground shadow-sm">
      <h3 className="text-lg font-semibold mb-4">Level {level} Progress</h3>
      <div className="relative w-48 h-48">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart 
            cx="50%" 
            cy="50%" 
            innerRadius="70%" 
            outerRadius="100%" 
            barSize={15} 
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background={{ fill: 'hsl(var(--muted))' }}
              dataKey="value"
              cornerRadius={10}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-3xl font-bold">{xpEarned}</span>
          <span className="text-sm text-muted-foreground">/ {levelThreshold} XP</span>
        </div>
      </div>
    </div>
  );
}
