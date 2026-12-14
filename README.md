# 素雅海派 · 住宅空间导览

UNICO STUDIO 住宅室内设计展示。包含三维户型、昼夜光照、机位切换、全景漫游和选材清单。建议使用支持 WebGL 2 的新版浏览器。

## 预览

在仓库根目录用 Python 3 运行以下命令。构建仅使用标准库。

```sh
python build.py
python -m http.server 8000 --bind 127.0.0.1 --directory _site
```

打开 http://127.0.0.1:8000/ 查看。浏览器需要通过 HTTP 加载模型文件。

## 更新

1. 修改首页、样式或 JavaScript。调整三维照明用 lighting.js，调整机位用 angles.js。
2. 图片分别存放于 interiors.zip、panoramas.zip 和 samples.zip。替换同名资源时保留压缩包内的相对路径。新增资源还需调整 build.py 的文件清单。
3. 确认所有内容适合公开，运行本地预览。不要提交原始方案包、地址、带尺寸的图纸、凭证或未经检查的图片。模型和全景可由浏览者下载。
4. 将修改提交到 main 分支。GitHub Actions 会检查脚本、生成 _site、发布到 GitHub Pages，再校验线上首页和关键资源。第一次启用时在 Settings → Pages 选择 GitHub Actions。部署结果见 Actions → Residence Pages。

仅提交源文件和经审阅的资源。无需提交 _site。
