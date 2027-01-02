import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import RiskBadge from './RiskBadge';

describe('RiskBadge', () => {
  it('renders Low label for low risk', () => {
    render(<RiskBadge level="low" />);
    expect(screen.getByTestId('risk-badge')).toHaveTextContent('Low');
  });

  it('renders Medium label for medium risk', () => {
    render(<RiskBadge level="medium" />);
    expect(screen.getByTestId('risk-badge')).toHaveTextContent('Medium');
  });

  it('renders High label for high risk', () => {
    render(<RiskBadge level="high" />);
    expect(screen.getByTestId('risk-badge')).toHaveTextContent('High');
  });

  it('shows the score when provided', () => {
    render(<RiskBadge level="high" score={85} />);
    expect(screen.getByTestId('risk-badge')).toHaveTextContent('85');
  });

  it('applies danger chip class for high risk', () => {
    render(<RiskBadge level="high" />);
    const badge = screen.getByTestId('risk-badge');
    expect(badge.className).toContain('chip--danger');
  });

  it('applies ok chip class for low risk', () => {
    render(<RiskBadge level="low" />);
    const badge = screen.getByTestId('risk-badge');
    expect(badge.className).toContain('chip--ok');
  });

  it('applies warn chip class for medium risk', () => {
    render(<RiskBadge level="medium" />);
    const badge = screen.getByTestId('risk-badge');
    expect(badge.className).toContain('chip--warn');
  });
});
