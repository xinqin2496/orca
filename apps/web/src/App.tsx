import { PROJECT_NAME } from '@orca/shared';

/**
 * 骨架阶段的占位页面。
 *
 * 目前只说明「项目已搭好、业务尚未开工」，
 * 后续真正的页面与路由会从这里长出来。
 */
export function App() {
  return (
    <main>
      <h1>{PROJECT_NAME}</h1>
      <p>骨架阶段：项目结构已就绪，尚未实现任何业务功能。</p>
    </main>
  );
}

export default App;
