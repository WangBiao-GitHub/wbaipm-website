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
