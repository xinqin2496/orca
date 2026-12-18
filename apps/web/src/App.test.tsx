import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from './App.tsx';

describe('App', () => {
  it('渲染出项目名', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Orca' })).toBeDefined();
  });

  it('说明当前处于骨架阶段', () => {
    render(<App />);

    expect(screen.getByText(/骨架阶段/).textContent).toContain('尚未实现任何业务功能');
  });
});
