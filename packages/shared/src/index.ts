/**
 * 跨包共享的类型与纯函数。
 *
 * 这里是全仓库唯一的「共享契约」入口：前端与后端都从这里取类型，
 * 避免同一份定义在两边各写一遍而产生漂移。
 */

/** 用户唯一标识符。骨架阶段先用字符串占位，后续可换成更严格的品牌类型。 */
export type UserId = string;

/** 用户展示对象。 */
export interface UserView {
  id: UserId;
  name: string;
}

/**
 * 生成用户的展示名，形如 `张三 (#1024)`。
 *
 * @param name 用户昵称
 * @param id 用户唯一标识
 * @returns 拼接好的展示名
 */
export function formatUserName(name: string, id: UserId): string {
  return `${name} (#${id})`;
}

/** 项目名称，前后端共用，避免各处硬编码字符串。 */
export const PROJECT_NAME = 'Orca';
