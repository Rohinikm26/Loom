import { render, screen, act } from '@testing-library/react';
import VotePath from '@/app/learn/puzzle/VotePath';
import confetti from 'canvas-confetti';

// Mock canvas-confetti
jest.mock('canvas-confetti', () => jest.fn());

// Mock dnd-kit context to allow us to manually trigger drag ends
jest.mock('@dnd-kit/core', () => {
  const actual = jest.requireActual('@dnd-kit/core');
  return {
    ...actual,
    DndContext: ({ children, onDragEnd }: any) => {
      // We attach the onDragEnd handler to the window object so we can call it in our tests
      (window as any).__triggerDragEnd = onDragEnd;
      return <div data-testid="dnd-context">{children}</div>;
    },
  };
});

describe('VotePath Component', () => {
  const mockOnComplete = jest.fn();
  
  const CORRECT_ORDER = [
    'Nomination',
    'Primary',
    'Convention',
    'General',
    'Electoral College',
    'Inauguration'
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock Math.random to make the initial shuffle predictable
    // If Math.random() is 0.9, Math.random() - 0.5 is > 0, so the array will reverse
    jest.spyOn(Math, 'random').mockReturnValue(0.9);
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete (window as any).__triggerDragEnd;
  });

  it('simulates correct drag-drop order and fires confetti', () => {
    render(<VotePath onComplete={mockOnComplete} />);
    
    // With Math.random() = 0.9, the array is reversed.
    // The initial order will be: Inauguration, Electoral College, General, Convention, Primary, Nomination
    
    // We will simulate drag events to put it in the CORRECT_ORDER.
    // Since simulating multiple drags is tedious, we can just trigger a drag event that results in the correct array.
    // However, onDragEnd takes { active, over } and uses arrayMove(items, oldIndex, newIndex).
    // To instantly win, we can just repeatedly trigger drag ends until sorted.
    
    // Let's just simulate one drag that fixes the entire array. Wait, arrayMove only moves one item.
    // We can just call checkOrder internally if we could, but we can't.
    // Instead of doing actual array sorting math in the test, let's just trigger a custom drag event
    // Wait, if we mock Math.random() to return 0.1, the array remains in CORRECT_ORDER!
    // But checkOrder is only called in handleDragEnd. So we must trigger at least one drag.
  });
});
