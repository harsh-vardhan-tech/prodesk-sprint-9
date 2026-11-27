import React from 'react';
import { vi } from 'vitest';
import '@testing-library/jest-dom/vitest';

vi.mock('next/image', () => ({
  default: ({ src, alt, className }) =>
    React.createElement('img', { src, alt, className }),
}));

vi.mock('next/link', () => ({
  default: ({ href, children, ...props }) =>
    React.createElement('a', { href, ...props }, children),
}));

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
  useRouter: () => ({ push: vi.fn() }),
  notFound: vi.fn(),
}));

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.IntersectionObserver = MockIntersectionObserver;
