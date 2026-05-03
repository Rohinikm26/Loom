import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TermPopover } from '@/components/learn/TermPopover';

// Mock the Popover content since Radix UI Popover requires pointer events which jsdom doesn't fully support
// Or we can just let it render. Since we're using pointer-events for Radix, it's safer to mock ResizeObserver
// which we already did in jest.setup.js.

describe('TermPopover Component', () => {
  const mockTerm = 'Democracy';
  const mockDefinition = 'A system of government by the whole population.';
  const mockWikiUrl = 'https://en.wikipedia.org/wiki/Democracy';

  beforeEach(() => {
    // Reset global fetch before each test
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  it('renders children correctly', () => {
    render(<TermPopover term={mockTerm}>Test Child</TermPopover>);
    expect(screen.getByText('Test Child')).toBeInTheDocument();
  });

  it('fetches and displays definition on interaction', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ definition: mockDefinition, wikiUrl: mockWikiUrl }),
    });

    const user = userEvent.setup();
    render(<TermPopover term={mockTerm}>Hover Me</TermPopover>);

    // Hover or click to trigger popover
    const trigger = screen.getByText('Hover Me');
    await user.hover(trigger);

    // Assert loading state
    // Note: because the popover animates, we might need to wait for it
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/define', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ term: mockTerm }),
      });
    });

    // Wait for definition to appear
    await waitFor(() => {
      expect(screen.getByText(mockDefinition)).toBeInTheDocument();
    });

    // Assert Wikipedia link
    const wikiLink = screen.getByRole('link', { name: /Read more on Wikipedia/i });
    expect(wikiLink).toBeInTheDocument();
    expect(wikiLink).toHaveAttribute('href', mockWikiUrl);
  });

  it('displays error message when fetch fails', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
    });

    const user = userEvent.setup();
    render(<TermPopover term={mockTerm}>Hover Me</TermPopover>);

    const trigger = screen.getByText('Hover Me');
    await user.hover(trigger);

    await waitFor(() => {
      expect(screen.getByText('Could not load definition.')).toBeInTheDocument();
    });
  });
});
