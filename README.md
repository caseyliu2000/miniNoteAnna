# Mini Notes App

基于 Anna Platform 架构的最小笔记应用，验证 JSON-RPC over stdio 通信协议。

## 项目结构

```
mini-notes-app/
├── manifest.json              # Anna App 声明文件
├── bundle/
│   └── index.html            # 前端 UI Bundle
├── executas/
│   └── summarize-tool/
│       ├── tool.js           # Executa Tool (Node.js)
│       └── package.json
└── README.md
```

## 快速开始

### 前置条件

- Node.js >= 18

### 安装 Anna CLI（可选）

```bash
npm install -g anna-app
```

> 若 anna-app CLI 无法安装，项目内置 MockAnnaRuntime，前端会自动降级使用本地模拟。

### 启动

```bash
# 方式一：使用 anna-app dev（需要安装 anna-app CLI）
anna-app dev

# 方式二：直接用浏览器打开 bundle（会使用 MockAnnaRuntime）
open bundle/index.html
# 或
start bundle/index.html  # Windows
```

## 手动测试 Executa Tool

```bash
# 测试 describe
echo '{"jsonrpc":"2.0","id":1,"method":"describe","params":{}}' \
  | node executas/summarize-tool/tool.js

# 测试 invoke
echo '{"jsonrpc":"2.0","id":2,"method":"invoke","params":{"notes":["修登录bug","对齐需求","准备workshop"]}}' \
  | node executas/summarize-tool/tool.js
```

## 功能说明

| 功能 | 说明 |
|------|------|
| 创建笔记 | 输入文字后点击"保存"，支持 Ctrl+Enter 快捷键 |
| 查看列表 | 显示笔记内容、序号（#1, #2...）、创建时间 |
| 删除笔记 | 点击"删除"按钮移除笔记，序号自动更新 |
| Summarize | 调用本地 Executa Tool 生成规则分类总结 |

## Architecture

```
Anna App (manifest.json)
    ├── bundle → index.html        前端 UI，通过 AnnaAppRuntime 与 host 交互
    └── executas
         └── summarize-notes       Executa (type: tool)
              process + JSON-RPC    可执行进程，stdin/stdout 通信
```

### 关键概念

- **manifest.json**: Anna App 的"身份证 + 目录"，声明 app 元信息、bundle 入口、以及所有 Executa 的注册信息
- **bundle**: 前端 UI 代码，通过 `AnnaAppRuntime.connect()` 接入 Anna host，调用 `anna.tools.invoke` 触发 Executa
- **Executa (type: tool)**: 本地可执行进程，通过 JSON-RPC over stdio 接收 `describe` / `invoke` 请求

### Summarize 规则

Tool 内置规则分类逻辑：

| 类别 | 关键词 |
|------|--------|
| 开发 | bug, fix, 修, 代码, deploy, 接口, API |
| 协作 | 沟通, 会议, follow up, 客户, 设计, 对齐, 需求 |
| 内容 | workshop, 文档, 提纲, 想法, 写, 准备 |

## Runtime 降级说明

当 `anna-app` CLI 不可用时，前端会自动使用内置的 `MockAnnaRuntime`：

```
前端调用 anna.tools.invoke()
    ↓
MockAnnaRuntime 拦截
    ↓
child_process.spawn 启动 tool.js 进程
    ↓
返回相同格式的结果
```

## 验证

1. `anna-app validate --strict` 通过（需要 anna-app CLI）
2. 添加笔记后列表正确显示
3. 点击 Summarize 后 RPC 调用成功