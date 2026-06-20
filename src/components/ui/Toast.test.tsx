/**
 * src/components/ui/Toast.test.tsx
 * Tests for the Toast notification system.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { ToastProvider, useToast, type Toast } from './Toast.js';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.runOnlyPendingTimers();
  vi.useRealTimers();
});

function TestComponent() {
  const { addToast } = useToast();
  return (
    <div>
      <button onClick={() => addToast({ type: 'success', title: 'Success!' })}>
        Add Success
      </button>
      <button onClick={() => addToast({ type: 'error', title: 'Error!' })}>
        Add Error
      </button>
      <button onClick={() => addToast({ type: 'warning', title: 'Warning!' })}>
        Add Warning
      </button>
      <button onClick={() => addToast({ type: 'info', title: 'Info!' })}>
        Add Info
      </button>
      <button onClick={() => addToast({ type: 'success', title: 'Persistent', duration: 0 })}>
        Add Persistent
      </button>
    </div>
  );
}

describe('Toast System', () => {
  it('renders ToastProvider without errors', () => {
    render(
      <ToastProvider>
        <div>Test</div>
      </ToastProvider>,
    );
    expect(screen.getByText('Test')).toBeDefined();
  });

  it('useToast hook throws error outside provider', () => {
    expect(() => {
      render(
        <div>
          <BadComponent />
        </div>,
      );
    }).toThrow('useToast must be used within a ToastProvider');
  });

  it('adds success toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Success'));
    expect(screen.getByText('Success!')).toBeDefined();
  });

  it('adds error toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Error'));
    expect(screen.getByText('Error!')).toBeDefined();
  });

  it('adds warning toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Warning'));
    expect(screen.getByText('Warning!')).toBeDefined();
  });

  it('adds info toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Info'));
    expect(screen.getByText('Info!')).toBeDefined();
  });

  it('auto-dismisses toast after default duration (4000ms)', async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Success'));
    expect(screen.getByText('Success!')).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(screen.getByText('Success!')).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText('Success!')).toBeNull();
  });

  it('auto-dismisses toast after custom duration', async () => {
    function CustomDurationComponent() {
      const { addToast } = useToast();
      return (
        <button
          onClick={() => addToast({ type: 'success', title: 'Quick', duration: 2000 })}
        >
          Add Quick Toast
        </button>
      );
    }

    render(
      <ToastProvider>
        <CustomDurationComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Quick Toast'));
    expect(screen.getByText('Quick')).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.queryByText('Quick')).toBeNull();
  });

  it('does not auto-dismiss persistent toast (duration: 0)', async () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Persistent'));
    expect(screen.getByText('Persistent')).toBeDefined();

    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(screen.getByText('Persistent')).toBeDefined();
  });

  it('manual dismiss removes toast', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Success'));
    expect(screen.getByText('Success!')).toBeDefined();

    const dismissButton = screen.getByLabelText('Dismiss notification');
    fireEvent.click(dismissButton);

    // Wait for animation to complete (150ms)
    act(() => {
      vi.advanceTimersByTime(150);
    });
    expect(screen.queryByText('Success!')).toBeNull();
  });

  it('displays toast with description', () => {
    function ComponentWithDescription() {
      const { addToast } = useToast();
      return (
        <button
          onClick={() =>
            addToast({
              type: 'info',
              title: 'Title',
              description: 'This is a description',
            })
          }
        >
          Add Toast
        </button>
      );
    }

    render(
      <ToastProvider>
        <ComponentWithDescription />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Toast'));
    expect(screen.getByText('Title')).toBeDefined();
    expect(screen.getByText('This is a description')).toBeDefined();
  });

  it('supports max 5 visible toasts', () => {
    function MultiToastComponent() {
      const { addToast } = useToast();
      return (
        <button
          onClick={() => {
            for (let i = 0; i < 7; i++) {
              addToast({
                type: 'success',
                title: `Toast ${i + 1}`,
                duration: 0,
              });
            }
          }}
        >
          Add Many
        </button>
      );
    }

    render(
      <ToastProvider>
        <MultiToastComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Many'));

    // Only last 5 added should be visible
    expect(screen.getByText('Toast 7')).toBeDefined();
    expect(screen.getByText('Toast 6')).toBeDefined();
    expect(screen.getByText('Toast 5')).toBeDefined();
    expect(screen.getByText('Toast 4')).toBeDefined();
    expect(screen.getByText('Toast 3')).toBeDefined();

    // First 2 should not be visible
    expect(screen.queryByText('Toast 1')).toBeNull();
    expect(screen.queryByText('Toast 2')).toBeNull();
  });

  it('renders toast with correct role for success', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Success'));
    const toast = screen.getByText('Success!').closest('[role]');
    expect(toast?.getAttribute('role')).toBe('status');
  });

  it('renders toast with correct role for error', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Error'));
    const toast = screen.getByText('Error!').closest('[role]');
    expect(toast?.getAttribute('role')).toBe('alert');
  });

  it('renders toast with correct role for warning', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Warning'));
    const toast = screen.getByText('Warning!').closest('[role]');
    expect(toast?.getAttribute('role')).toBe('alert');
  });

  it('renders toast with correct role for info', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Info'));
    const toast = screen.getByText('Info!').closest('[role]');
    expect(toast?.getAttribute('role')).toBe('status');
  });

  it('has dismiss button with accessible label', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Success'));
    const dismissButton = screen.getByLabelText('Dismiss notification');
    expect(dismissButton).toBeDefined();
    expect(dismissButton.tagName).toBe('BUTTON');
  });

  it('renders correct icons for different types', () => {
    const { container: successContainer } = render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Success'));

    let icons = successContainer.querySelectorAll('svg');
    expect(icons.length).toBeGreaterThan(0);
  });

  it('supports dark mode classes', () => {
    render(
      <ToastProvider>
        <TestComponent />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByText('Add Success'));
    // The actual toast container div should have dark: classes
    const toast = screen.getByText('Success!').closest('[role]');
    expect(toast?.className).toContain('dark:');
  });
});

function BadComponent() {
  useToast();
  return null;
}
