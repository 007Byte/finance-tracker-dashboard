/**
 * src/components/ui/Input.test.tsx
 * Tests for the shared Input component.
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Input } from './Input.js';

describe('Input', () => {
  it('renders a text input by default', () => {
    render(<Input placeholder="Enter text" />);
    const input = screen.getByPlaceholderText('Enter text');
    expect(input.tagName).toBe('INPUT');
  });

  it('renders label when provided', () => {
    render(<Input label="Email" />);
    expect(screen.getByText('Email')).toBeDefined();
    // label should be associated with input
    const input = screen.getByLabelText('Email');
    expect(input).toBeDefined();
  });

  it('shows error message and sets aria-invalid', () => {
    render(<Input label="Name" error="Required field" />);
    expect(screen.getByText('Required field')).toBeDefined();
    const input = screen.getByLabelText('Name');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('shows hint when provided and no error', () => {
    render(<Input label="Age" hint="Must be 18 or older" />);
    expect(screen.getByText('Must be 18 or older')).toBeDefined();
  });

  it('hides hint when error is present', () => {
    render(<Input label="Age" hint="Must be 18+" error="Invalid" />);
    expect(screen.getByText('Invalid')).toBeDefined();
    expect(screen.queryByText('Must be 18+')).toBeNull();
  });

  it('renders icon', () => {
    render(<Input icon={<span data-testid="input-icon">🔍</span>} placeholder="Search" />);
    expect(screen.getByTestId('input-icon')).toBeDefined();
  });

  it('fires onChange', () => {
    const onChange = vi.fn();
    render(<Input placeholder="Type" onChange={onChange} />);
    fireEvent.change(screen.getByPlaceholderText('Type'), { target: { value: 'hello' } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('has red border when error is present', () => {
    render(<Input label="Name" error="Bad" />);
    const input = screen.getByLabelText('Name');
    expect(input.className).toContain('border-red');
  });

  it('generates id from label for association', () => {
    render(<Input label="Full Name" />);
    const input = screen.getByLabelText('Full Name');
    expect(input.id).toBe('full-name');
  });
});
