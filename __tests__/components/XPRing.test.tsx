import { render, screen } from '@testing-library/react';
import { XPRing } from '@/components/dashboard/XPRing';

// Mock Recharts since it relies on browser-specific APIs (ResizeObserver, etc.)
// We just want to assert that the values are passed correctly to the mock
jest.mock('recharts', () => {
  const OriginalRecharts = jest.requireActual('recharts');
  
  return {
    ...OriginalRecharts,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
    RadialBarChart: ({ children, data }: any) => (
      <div data-testid="radial-bar-chart" data-value={data[0].value}>
        {children}
      </div>
    ),
    RadialBar: () => <div data-testid="radial-bar" />,
    PolarAngleAxis: () => <div data-testid="polar-angle-axis" />
  };
});

describe('XPRing Component', () => {
  it('renders correctly with given props and calculates percentage', () => {
    const xpEarned = 350;
    const levelThreshold = 500;
    const level = 2;

    render(
      <XPRing 
        xpEarned={xpEarned} 
        levelThreshold={levelThreshold} 
        level={level} 
      />
    );

    // Check texts
    expect(screen.getByText(`Level ${level} Progress`)).toBeInTheDocument();
    expect(screen.getByText('350')).toBeInTheDocument();
    expect(screen.getByText('/ 500 XP')).toBeInTheDocument();

    // Check calculated percentage
    // (350 / 500) * 100 = 70
    const chart = screen.getByTestId('radial-bar-chart');
    expect(chart).toHaveAttribute('data-value', '70');
  });

  it('caps percentage at 100', () => {
    render(
      <XPRing 
        xpEarned={600} 
        levelThreshold={500} 
        level={2} 
      />
    );

    const chart = screen.getByTestId('radial-bar-chart');
    expect(chart).toHaveAttribute('data-value', '100');
  });
});
