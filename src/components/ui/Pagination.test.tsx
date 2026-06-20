/**
 * src/components/ui/Pagination.test.tsx
 * Tests for the Pagination component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Pagination } from './Pagination';

describe('Pagination', () => {
  it('renders with correct current page highlighted', () => {
    render(
      <Pagination
        currentPage={2}
        totalPages={5}
        onPageChange={vi.fn()}
      />
    );

    const page2Button = screen.getByRole('button', { name: 'Go to page 2' });
    expect(page2Button).toHaveAttribute('aria-current', 'page');
  });

  it('disables previous button on first page', () => {
    render(
      <Pagination
        currentPage={1}
        totalPages={5}
        onPageChange={vi.fn()}
      />
    );

    const prevButton = screen.getByRole('button', { name: 'Previous page' });
    expect(prevButton).toBeDisabled();
  });

  it('disables next button on last page', () => {
    render(
      <Pagination
        currentPage={5}
        totalPages={5}
        onPageChange={vi.fn()}
      />
    );

    const nextButton = screen.getByRole('button', { name: 'Next page' });
    expect(nextButton).toBeDisabled();
  });

  it('enables navigation buttons when not on edge pages', () => {
    render(
      <Pagination
        currentPage={3}
        totalPages={5}
        onPageChange={vi.fn()}
      />
    );

    const prevButton = screen.getByRole('button', { name: 'Previous page' });
    const nextButton = screen.getByRole('button', { name: 'Next page' });
    expect(prevButton).not.toBeDisabled();
    expect(nextButton).not.toBeDisabled();
  });

  it('calls onPageChange with correct page number when clicking next', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        currentPage={2}
        totalPages={5}
        onPageChange={onPageChange}
      />
    );

    const nextButton = screen.getByRole('button', { name: 'Next page' });
    await user.click(nextButton);

    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it('calls onPageChange with correct page number when clicking previous', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        currentPage={3}
        totalPages={5}
        onPageChange={onPageChange}
      />
    );

    const prevButton = screen.getByRole('button', { name: 'Previous page' });
    await user.click(prevButton);

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('calls onPageChange when clicking on a page number', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Pagination
        currentPage={1}
        totalPages={5}
        onPageChange={onPageChange}
      />
    );

    const page4Button = screen.getByRole('button', { name: 'Go to page 4' });
    await user.click(page4Button);

    expect(onPageChange).toHaveBeenCalledWith(4);
  });

  it('displays item count when totalItems and pageSize provided', () => {
    const { container } = render(
      <Pagination
        currentPage={1}
        totalPages={5}
        onPageChange={vi.fn()}
        pageSize={10}
        totalItems={45}
      />
    );

    // Text is split across multiple elements, so check for individual parts
    expect(container.textContent).toMatch(/Showing.*1.*10.*45.*items/);
  });

  it('updates item count correctly for different pages', () => {
    const { container } = render(
      <Pagination
        currentPage={3}
        totalPages={5}
        onPageChange={vi.fn()}
        pageSize={10}
        totalItems={45}
      />
    );

    // Text is split across multiple elements, check for the range
    expect(container.textContent).toMatch(/Showing.*21.*30.*45.*items/);
  });

  it('shows correct item count on last page', () => {
    const { container } = render(
      <Pagination
        currentPage={5}
        totalPages={5}
        onPageChange={vi.fn()}
        pageSize={10}
        totalItems={45}
      />
    );

    // Text is split across multiple elements, check for the range
    expect(container.textContent).toMatch(/Showing.*41.*45.*45.*items/);
  });

  it('shows all page numbers when total pages is 5 or less', () => {
    render(
      <Pagination
        currentPage={1}
        totalPages={5}
        onPageChange={vi.fn()}
      />
    );

    for (let i = 1; i <= 5; i++) {
      expect(screen.getByRole('button', { name: `Go to page ${i}` })).toBeInTheDocument();
    }
  });

  it('shows ellipsis when there are many pages', () => {
    const { container } = render(
      <Pagination
        currentPage={1}
        totalPages={20}
        onPageChange={vi.fn()}
      />
    );

    // Should have ellipsis somewhere
    const ellipsis = container.textContent?.includes('…');
    expect(ellipsis).toBe(true);
  });

  it('always shows first and last page buttons with many pages', () => {
    render(
      <Pagination
        currentPage={10}
        totalPages={20}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Go to page 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Go to page 20' })).toBeInTheDocument();
  });

  it('has proper accessibility attributes', () => {
    const { container } = render(
      <Pagination
        currentPage={2}
        totalPages={5}
        onPageChange={vi.fn()}
      />
    );

    const nav = container.querySelector('nav');
    expect(nav).toHaveAttribute('aria-label', 'Pagination navigation');
  });

  it('applies custom className', () => {
    const { container } = render(
      <Pagination
        currentPage={1}
        totalPages={5}
        onPageChange={vi.fn()}
        className="custom-pagination"
      />
    );

    expect(container.querySelector('.custom-pagination')).toBeInTheDocument();
  });

  it('handles single page gracefully', () => {
    render(
      <Pagination
        currentPage={1}
        totalPages={1}
        onPageChange={vi.fn()}
      />
    );

    const prevButton = screen.getByRole('button', { name: 'Previous page' });
    const nextButton = screen.getByRole('button', { name: 'Next page' });

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeDisabled();
  });
});
