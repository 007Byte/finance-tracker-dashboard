/**
 * src/components/ui/Select.test.tsx
 * Tests for the shared Select component.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Select, type SelectOption } from './Select.js';

const mockOptions: SelectOption[] = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3', disabled: true },
];

describe('Select', () => {
  it('renders a select element with options', () => {
    render(<Select options={mockOptions} />);
    const select = screen.getByRole('combobox');
    expect(select).toBeDefined();
    expect(select.tagName).toBe('SELECT');
  });

  it('renders all options', () => {
    render(<Select options={mockOptions} />);
    const options = screen.getAllByRole('option');
    expect(options.length).toBeGreaterThanOrEqual(mockOptions.length);
  });

  it('renders label when provided', () => {
    render(<Select label="Category" options={mockOptions} />);
    expect(screen.getByText('Category')).toBeDefined();
    const select = screen.getByLabelText('Category');
    expect(select).toBeDefined();
  });

  it('associates label with select via htmlFor/id', () => {
    render(<Select label="Status" options={mockOptions} />);
    const select = screen.getByLabelText('Status');
    expect(select.id).toBe('status');
  });

  it('renders placeholder option when provided', () => {
    render(<Select options={mockOptions} placeholder="Select one..." />);
    const placeholderOption = screen.getByText('Select one...');
    expect(placeholderOption).toBeDefined();
    expect(placeholderOption.getAttribute('value')).toBe('');
  });

  it('shows error message and sets aria-invalid', () => {
    render(<Select label="Type" options={mockOptions} error="This field is required" />);
    expect(screen.getByText('This field is required')).toBeDefined();
    const select = screen.getByLabelText('Type');
    expect(select.getAttribute('aria-invalid')).toBe('true');
  });

  it('has red border when error is present', () => {
    render(<Select label="Choice" options={mockOptions} error="Invalid" />);
    const select = screen.getByLabelText('Choice');
    expect(select.className).toContain('border-red');
  });

  it('applies different size classes', () => {
    const { rerender } = render(<Select options={mockOptions} size="sm" />);
    let select = screen.getByRole('combobox');
    expect(select.className).toContain('text-xs');

    rerender(<Select options={mockOptions} size="lg" />);
    select = screen.getByRole('combobox');
    expect(select.className).toContain('text-base');
  });

  it('applies fullWidth class', () => {
    render(<Select options={mockOptions} fullWidth />);
    expect(screen.getByRole('combobox').className).toContain('w-full');
  });

  it('fires onChange when selection changes', () => {
    const onChange = vi.fn();
    render(<Select options={mockOptions} onChange={onChange} />);
    const select = screen.getByRole('combobox');
    fireEvent.change(select, { target: { value: 'option2' } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(expect.any(Object));
  });

  it('disables disabled options', () => {
    render(<Select options={mockOptions} />);
    const disabledOption = screen.getByText('Option 3');
    expect(disabledOption).toBeDisabled();
  });

  it('can be disabled via disabled prop', () => {
    render(<Select options={mockOptions} disabled />);
    const select = screen.getByRole('combobox');
    expect(select).toBeDisabled();
    expect(select.getAttribute('disabled')).toBe('');
  });

  it('has focus-visible ring styles', () => {
    render(<Select options={mockOptions} />);
    expect(screen.getByRole('combobox').className).toContain('focus:ring');
  });

  it('has chevron icon rendered', () => {
    const { container } = render(<Select options={mockOptions} />);
    const chevron = container.querySelector('svg');
    expect(chevron).toBeTruthy();
  });

  it('supports custom className', () => {
    render(<Select options={mockOptions} className="custom-class" />);
    expect(screen.getByRole('combobox').className).toContain('custom-class');
  });

  it('supports custom id', () => {
    render(<Select options={mockOptions} id="my-select" />);
    expect(screen.getByRole('combobox').id).toBe('my-select');
  });

  it('generates id from label if not provided', () => {
    render(<Select label="Income Source" options={mockOptions} />);
    const select = screen.getByLabelText('Income Source');
    expect(select.id).toBe('income-source');
  });

  it('supports dark mode classes', () => {
    render(<Select label="Theme" options={mockOptions} />);
    const select = screen.getByLabelText('Theme');
    expect(select.className).toContain('dark:bg-slate-900');
    expect(select.className).toContain('dark:text-white');
  });

  it('initializes with value prop', () => {
    render(<Select options={mockOptions} defaultValue="option2" />);
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('option2');
  });
});
