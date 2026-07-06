# WB 个人网站

## 项目结构

| 路径 | 类型 | 说明 |
|------|------|------|
| `main` 分支（本分支） | HTML 网站 | 已部署到 Vercel 的个人网站 |
| `lizhixiaoerwang` 分支 | HTML 网站 | 旧版个人网站 |
| `wallpaper engine/` | — | Wallpaper Engine 壁纸项目（本地文件，未提交） |

## Vercel 部署

当前 `main` 分支自动部署到 Vercel。如果需要部署其他版本，在 Vercel 中选择对应分支即可。

## 注意事项（踩坑记录）

### Wallpaper Engine scene 类型 ≠ 网站

Wallpaper Engine 有两种壁纸类型：

| 类型 | 文件 | 本质 | 能部署到网站？ |
|------|------|------|:--:|
| **web** | `index.html` + CSS/JS/图片 | 标准网页技术 | |
| **scene** | `scene.pkg` + `.dxs` shader | **编译后的二进制文件**，只能在 Wallpaper Engine（Windows）中运行 | |

> `scene.pkg` 就像 `.exe`，无法逆向转换。只有 **web** 类型的壁纸项目才能部署为网站。

### 涉及 Vercel 部署的分支操作

- **不要直接删除 main 分支的内容**再 force push —— Vercel 会在每次推送时触发部署，可能部署到中间状态的破坏版本
- **force push 后 Vercel 可能不会自动重新部署** —— 需要手动 Redeploy 或推送一个空 commit 触发
- 正确做法：先在本地分支修改确认无误，再合并到 main

### GitHub 大文件限制

- GitHub 单文件限制 **100MB**
- 超过需使用 **Git LFS**
- `scene.pkg` 通常很大（100MB+），不适合放在 GitHub 上

## 版本控制规范

每次修改代码都要打标签，方便随时回溯到任意版本。

### 每次修改的工作流

```bash
# 1. 修改代码
# 2. 暂存并提交
git add -A
git commit -m "描述这次改了什么"

# 3. 打标签（递增版本号）
git tag -a v1.1 -m "简要说明这个版本的内容"

# 4. 推送代码和标签
git push origin main
git push origin v1.1
```

### 版本号规则

| 类型 | 示例 | 场景 |
|------|------|------|
| 大版本 | `v1.0`, `v2.0` | 整体重构、重大改版 |
| 小迭代 | `v1.1`, `v1.2` | 增删功能、调整样式 |
| 修复 | `v1.1.1` | 修 bug、小调整 |

### 回溯版本

```bash
# 查看所有历史版本
git tag -l

# 回到指定版本
git checkout v1.0

# 把 main 分支永久恢复到某个版本
git checkout main
git reset --hard v1.0
git push --force origin main

# 基于旧版本开新分支（推荐，不影响 main）
git checkout -b 基于v1.0修改 v1.0
```

### 现有版本

| 标签 | 说明 |
|------|------|
| `v1.0-neon-clock` | 7 段数码管 3D 霓虹时钟 + Canvas 粒子连线背景 |

### 常用命令速查

| 操作 | 命令 |
|------|------|
| 查看提交历史 | `git log --oneline` |
| 查看标签列表 | `git tag -l` |
| 查看标签详情 | `git show v1.0` |
| 删除本地标签 | `git tag -d v1.0` |
| 查看当前状态 | `git status` |
