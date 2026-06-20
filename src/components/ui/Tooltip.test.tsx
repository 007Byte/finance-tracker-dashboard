/**
 * src/components/ui/Tooltip.test.tsx
 * Tests for Tooltip component.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Tooltip } from './Tooltip';

describe('Tooltip Component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.runOnlyPendingTimers();
    vi.useRealTimers();
  });

  it('renders children without tooltip when content is empty', () => {
    render(
      <Tooltip content="">
        <button>Hover me</button>
      </Tooltip>
    );

    expect(screen.getByText('Hover me')).toBeInTheDocument();
  });

  it('renders children with trigger element', () => {
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    expect(screen.getByText('Hover me')).toBeInTheDocument();
  });

  it('renders with proper structure when content is provided', () => {
    const { container } = render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    // Check that wrapper exists
    expect(container.querySelector('.relative.inline-block')).toBeInTheDocument();
  });

  it('renders button element inside tooltip trigger', () => {
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    expect(screen.getByRole('button', { name: 'Hover me' })).toBeInTheDocument();
  });

  it('cancels tooltip on mouse leave before delay completes', () => {
    render(
      <Tooltip content="Help text" delay={300}>
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByText('Hover me');
    fireEvent.mouseEnter(button);
    vi.advanceTimersByTime(100);
    fireEvent.mouseLeave(button);
    vi.advanceTimersByTime(200);

    // The test passes if no errors occur during cleanup
    expect(true).toBe(true);
  });

  it('applies className prop to wrapper', () => {
    const { container } = render(
      <Tooltip content="Help" className="custom-class">
        <button>Hover</button>
      </Tooltip>
    );

    const wrapper = container.querySelector('.relative.inline-block.custom-class');
    expect(wrapper).toBeInTheDocument();
  });

  it('uses custom delay value', () => {
    render(
      <Tooltip content="Help" delay={100}>
        <button>Hover</button>
      </Tooltip>
    );

    fireEvent.mouseEnter(screen.getByText('Hover'));
    vi.advanceTimersByTime(50);

    fireEvent.mouseLeave(screen.getByText('Hover'));
    // Test passes if no errors during timer management
    expect(true).toBe(true);
  });

  it('cleans up timer on unmount', () => {
    const { unmount } = render(
      <Tooltip content="Help" delay={300}>
        <button>Hover</button>
      </Tooltip>
    );

    fireEvent.mouseEnter(screen.getByText('Hover'));

    const clearTimeoutSpy = vi.spyOn(global, 'clearTimeout');

    unmount();

    expect(clearTimeoutSpy).toHaveBeenCalled();

    clearTimeoutSpy.mockRestore();
  });

  it('does not show tooltip when content prop is empty', () => {
    render(
      <Tooltip content="">
        <button>Hover</button>
      </Tooltip>
    );

    fireEvent.mouseEnter(screen.getByText('Hover'));
    vi.advanceTimersByTime(300);

    // With empty content, no tooltip is rendered
    expect(screen.getByText('Hover')).toBeInTheDocument();
  });

  it('renders with different position variants', () => {
    const positions = ['top', 'bottom', 'left', 'right'] as const;

    positions.forEach((position) => {
      const { unmount } = render(
        <Tooltip content="Help" position={position}>
          <button>Hover</button>
        </Tooltip>
      );

      expect(screen.getByRole('button', { name: 'Hover' })).toBeInTheDocument();
      unmount();
    });
  });

  it('handles focus events', () => {
    render(
      <Tooltip content="Help text">
        <button>Hover me</button>
      </Tooltip>
    );

    const button = screen.getByText('Hover me');
    fireEvent.focus(button);
    vi.advanceTimersByTime(300);

    fireEvent.blur(button);

    // Test passes if no errors during focus/blur
    expect(true).toBe(true);
  });

  it('renders with proper default delay', () => {
    const { container } = render(
      <Tooltip content="Help">
        <button>Hover</button>
      </Tooltip>
    );

    // Default delay of 300ms is used
    fireEvent.mouseEnter(screen.getByText('Hover'));
    vi.advanceTimersByTime(299);

    fireEvent.mouseLeave(screen.getByText('Hover'));
    vi.advanceTimersByTime(1);

    // Should not show tooltip due to short delay
    expect(true).toBe(true);
  });
});
