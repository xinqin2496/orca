import { describe, expect, it } from 'vitest';

import { formatUserName, PROJECT_NAME, type UserView } from './index.ts';

describe('formatUserName', () => {
  it('把昵称与 ID 拼成展示名', () => {
    expect(formatUserName('张三', '1024')).toBe('张三 (#1024)');
  });

  it('对空昵称也能给出稳定结果', () => {
    expect(formatUserName('', '7')).toBe(' (#7)');
  });
});

describe('PROJECT_NAME', () => {
  it('是项目对外展示的名字', () => {
    expect(PROJECT_NAME).toBe('Orca');
  });
});

describe('UserView', () => {
  it('可以承载 id 与 name 两个字段', () => {
    const user: UserView = { id: '1024', name: '张三' };
    expect(formatUserName(user.name, user.id)).toBe('张三 (#1024)');
  });
});
