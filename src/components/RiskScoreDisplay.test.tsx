import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import RiskScoreDisplay from './RiskScoreDisplay';

describe('RiskScoreDisplay', () => {
  it('renders the score number', () => {
    render(<RiskScoreDisplay score={72} level="high" />);
    expect(screen.getByTestId('risk-score-display')).toHaveTextContent('72');
  });

  it('renders "RISK SCORE / 100" label', () => {
    render(<RiskScoreDisplay score={30} level="low" />);
    expect(screen.getByTestId('risk-score-display')).toHaveTextContent('RISK SCORE / 100');
  });

  it('renders SVG arc element', () => {
    render(<RiskScoreDisplay score={50} level="medium" />);
    expect(screen.getByTestId('risk-arc')).toBeInTheDocument();
  });

  it('arc stroke color matches high risk color', () => {
    render(<RiskScoreDisplay score={80} level="high" />);
    const arc = screen.getByTestId('risk-arc');
    expect(arc).toHaveAttribute('stroke', '#f87171');
  });

  it('arc stroke color matches low risk color', () => {
    render(<RiskScoreDisplay score={10} level="low" />);
    const arc = screen.getByTestId('risk-arc');
    expect(arc).toHaveAttribute('stroke', '#4ade80');
  });
});
