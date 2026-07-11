# WB 个人网站

> 域名：[wbaipm.com](https://www.wbaipm.com) · 托管于 [Vercel](https://vercel.com)

## 项目结构

网站通过 Git 分支管理多个主题版本，切换 Vercel 生产分支即可更换主题。

| 分支 | 主题风格 | 说明 |
|------|---------|------|
| `main` | 霓虹时钟 | 7 段数码管 3D 霓虹时钟 + Canvas 粒子连线背景 |
| `版本1` | 毛玻璃 | 简约时钟 + Apple 风格玻璃模糊效果 |

## 切换主题

1. 推送修改到对应分支：
   ```bash
   git checkout <分支名>
   git add . && git commit -m "更新"
   git push origin <分支名>
   ```
2. 打开 [Vercel Deployments](https://vercel.com/3307354127-6291s-projects/wbaipm-com/deployments)
3. 找到目标分支最新部署 → 点击 `···` → **Promote to Production**

## 本地预览

```bash
npx serve .
```
