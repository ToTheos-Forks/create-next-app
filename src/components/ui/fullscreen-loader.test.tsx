import { render, screen } from '@testing-library/react';
import { FullScreenLoader } from './fullscreen-loader';

describe('FullScreenLoader', () => {
  it('renders without crashing', () => {
    render(<FullScreenLoader />);
  });

  it('renders the loader-overlay container', () => {
    const { container } = render(<FullScreenLoader />);
    const overlay = container.querySelector('.loader-overlay');
    expect(overlay).toBeInTheDocument();
  });

  it('renders the SVG element with correct attributes', () => {
    const { container } = render(<FullScreenLoader />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute('xmlns', 'http://www.w3.org/2000/svg');
    expect(svg).toHaveAttribute('width', '72px');
    expect(svg).toHaveAttribute('height', '72px');
    expect(svg).toHaveAttribute('viewBox', '0 0 59 59');
    expect(svg).toHaveClass('overflow-visible');
  });

  it('renders two path elements', () => {
    const { container } = render(<FullScreenLoader />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(2);
  });

  it('renders first path with animate-bounce class', () => {
    const { container } = render(<FullScreenLoader />);
    const firstPath = container.querySelectorAll('path')[0];
    expect(firstPath).toHaveClass('animate-bounce');
    expect(firstPath).toHaveAttribute('fill', '#E1E4FF');
    expect(firstPath).toHaveAttribute('fill-rule', 'nonzero');
  });

  it('renders second path with animate-blobby-pulse class', () => {
    const { container } = render(<FullScreenLoader />);
    const secondPath = container.querySelectorAll('path')[1];
    expect(secondPath).toHaveClass('animate-blobby-pulse');
    expect(secondPath).toHaveAttribute('fill', '#E1E4FF');
    expect(secondPath).toHaveAttribute('fill-rule', 'nonzero');
  });
});
