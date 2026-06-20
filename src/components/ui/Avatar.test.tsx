/**
 * src/components/ui/Avatar.test.tsx
 * Tests for Avatar component.
 */

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Avatar } from './Avatar';

describe('Avatar Component', () => {
  it('renders with name as aria-label', () => {
    render(<Avatar name="John Doe" />);

    const avatar = screen.getByRole('img', { name: 'John Doe' });
    expect(avatar).toBeInTheDocument();
  });

  it('displays initials for two-word name', () => {
    render(<Avatar name="John Doe" />);

    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('displays single initial for single-word name', () => {
    render(<Avatar name="Alice" />);

    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('handles multiple word names correctly', () => {
    render(<Avatar name="Maria Jose Garcia" />);

    expect(screen.getByText('MG')).toBeInTheDocument();
  });

  it('handles names with whitespace', () => {
    render(<Avatar name="  John    Doe  " />);

    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  it('displays fallback "?" for empty name', () => {
    const { container } = render(<Avatar name="" />);

    // Check if the text contains '?'
    const text = container.textContent;
    expect(text).toContain('?');
  });

  it('displays image when src is provided', () => {
    const { container } = render(<Avatar name="John Doe" src="https://example.com/avatar.jpg" />);

    const img = container.querySelector('img[src="https://example.com/avatar.jpg"]');
    expect(img).toHaveAttribute('src', 'https://example.com/avatar.jpg');
  });

  it('applies correct size classes for sm', () => {
    const { container } = render(<Avatar name="John Doe" size="sm" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('w-8', 'h-8', 'text-xs');
  });

  it('applies correct size classes for md', () => {
    const { container } = render(<Avatar name="John Doe" size="md" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('w-10', 'h-10', 'text-sm');
  });

  it('applies correct size classes for lg', () => {
    const { container } = render(<Avatar name="John Doe" size="lg" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('w-14', 'h-14', 'text-lg');
  });

  it('applies correct size classes for xl', () => {
    const { container } = render(<Avatar name="John Doe" size="xl" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('w-20', 'h-20', 'text-2xl');
  });

  it('applies default size (md) when not specified', () => {
    const { container } = render(<Avatar name="John Doe" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('w-10', 'h-10', 'text-sm');
  });

  it('applies tier ring color for starter tier', () => {
    const { container } = render(<Avatar name="John Doe" tier="starter" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('ring-slate-600');
  });

  it('applies tier ring color for builder tier', () => {
    const { container } = render(<Avatar name="John Doe" tier="builder" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('ring-orange-600');
  });

  it('applies tier ring color for investor tier', () => {
    const { container } = render(<Avatar name="John Doe" tier="investor" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('ring-slate-500');
  });

  it('applies tier ring color for gold tier', () => {
    const { container } = render(<Avatar name="John Doe" tier="gold" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('ring-yellow-500');
  });

  it('applies tier ring color for platinum tier', () => {
    const { container } = render(<Avatar name="John Doe" tier="platinum" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('ring-purple-600');
  });

  it('applies tier ring color for diamond tier', () => {
    const { container } = render(<Avatar name="John Doe" tier="diamond" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('ring-cyan-500');
  });

  it('applies default ring color when no tier specified', () => {
    const { container } = render(<Avatar name="John Doe" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('ring-slate-200');
  });

  it('applies background color based on name hash', () => {
    const { container: container1 } = render(<Avatar name="Alice" />);
    const { container: container2 } = render(<Avatar name="Bob" />);

    const avatar1 = container1.querySelector('[role="img"]');
    const avatar2 = container2.querySelector('[role="img"]');

    // Both should have a background color class
    const bgClasses = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500'];

    const hasColor1 = bgClasses.some(bgClass => avatar1?.classList.contains(bgClass));
    const hasColor2 = bgClasses.some(bgClass => avatar2?.classList.contains(bgClass));

    expect(hasColor1).toBe(true);
    expect(hasColor2).toBe(true);
  });

  it('generates consistent color for same name', () => {
    const { container: container1 } = render(<Avatar name="John Doe" />);
    const { container: container2 } = render(<Avatar name="John Doe" />);

    const avatar1 = container1.querySelector('[role="img"]');
    const avatar2 = container2.querySelector('[role="img"]');

    // Get the background color classes
    const getColorClass = (element: Element | null) => {
      const bgClasses = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500', 'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500'];
      return bgClasses.find(bgClass => element?.classList.contains(bgClass));
    };

    expect(getColorClass(avatar1)).toBe(getColorClass(avatar2));
  });

  it('applies custom className', () => {
    const { container } = render(<Avatar name="John Doe" className="custom-class" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('custom-class');
  });

  it('has correct accessibility attributes with image src', () => {
    const { container } = render(<Avatar name="Alice" src="https://example.com/avatar.jpg" />);

    const avatar = container.querySelector('[role="img"]');
    const img = container.querySelector('img');
    expect(avatar).toHaveAttribute('aria-label', 'Alice');
    expect(img).toHaveAttribute('alt', 'Alice');
  });

  it('applies ring-4 for lg and xl sizes', () => {
    const { container: containerLg } = render(<Avatar name="John" size="lg" />);
    const { container: containerXl } = render(<Avatar name="John" size="xl" />);

    const avatarLg = containerLg.querySelector('[role="img"]');
    const avatarXl = containerXl.querySelector('[role="img"]');

    expect(avatarLg).toHaveClass('ring-4');
    expect(avatarXl).toHaveClass('ring-4');
  });

  it('applies ring-2 for sm and md sizes', () => {
    const { container: containerSm } = render(<Avatar name="John" size="sm" />);
    const { container: containerMd } = render(<Avatar name="John" size="md" />);

    const avatarSm = containerSm.querySelector('[role="img"]');
    const avatarMd = containerMd.querySelector('[role="img"]');

    expect(avatarSm).toHaveClass('ring-2');
    expect(avatarMd).toHaveClass('ring-2');
  });

  it('applies dark mode classes for background', () => {
    const { container } = render(<Avatar name="John Doe" />);

    const avatar = container.querySelector('[role="img"]');
    const darkBgClasses = ['dark:bg-red-600', 'dark:bg-orange-600', 'dark:bg-yellow-600', 'dark:bg-green-600', 'dark:bg-blue-600', 'dark:bg-indigo-600', 'dark:bg-purple-600', 'dark:bg-pink-600'];

    const hasDarkMode = darkBgClasses.some(darkClass => avatar?.classList.contains(darkClass));
    expect(hasDarkMode).toBe(true);
  });

  it('applies dark mode classes for ring when no tier', () => {
    const { container } = render(<Avatar name="John Doe" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('dark:ring-slate-700');
  });

  it('applies dark mode classes for tier ring', () => {
    const { container } = render(<Avatar name="John Doe" tier="builder" />);

    const avatar = container.querySelector('[role="img"]');
    expect(avatar).toHaveClass('dark:ring-orange-400');
  });

  it('rounds image corners when src provided', () => {
    const { container } = render(<Avatar name="John" src="https://example.com/avatar.jpg" />);

    const img = container.querySelector('img[src="https://example.com/avatar.jpg"]');
    expect(img).toHaveClass('rounded-full');
  });

  it('does not apply background color when src provided', () => {
    const { container } = render(
      <Avatar name="John" src="https://example.com/avatar.jpg" />
    );

    const avatar = container.querySelector('[role="img"]');
    const bgClasses = [
      'bg-red-500',
      'bg-orange-500',
      'bg-yellow-500',
      'bg-green-500',
      'bg-blue-500',
      'bg-indigo-500',
      'bg-purple-500',
      'bg-pink-500',
    ];
    const hasBg = bgClasses.some((bgClass) =>
      avatar?.classList.contains(bgClass)
    );

    expect(hasBg).toBe(false);
  });

  it('displays proper role and aria attributes for semantic HTML', () => {
    render(<Avatar name="John Doe" />);

    const avatar = screen.getByRole('img');
    expect(avatar).toHaveAttribute('aria-label', 'John Doe');
  });
});
