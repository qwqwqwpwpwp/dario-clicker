# Dario Clicker

在 [fuckdarioamodei.com](https://fuckdarioamodei.com/) 首页定次点击 **Fuck Dario** 按钮。无需构建，无第三方脚本依赖。

## 安装

1. 在浏览器中安装并启用 [Tampermonkey](https://www.tampermonkey.net/)，按扩展提示允许用户脚本运行。
2. [点击安装 Dario Clicker](https://raw.githubusercontent.com/qwqwqwpwpwp/dario-clicker/main/dario-clicker.user.js)，在扩展中确认安装。
3. 刷新网站首页，在右下角设置次数和间隔，点「开始」。如果只看到源码，可复制到扩展的新建脚本中并保存。

## 使用

默认立即点击一次，之后每秒一次，共 10 次。每轮可设 1–100 次，间隔为 1–60 秒的整数。点「停止」可提前结束。切到其他标签页、离开页面或找不到唯一可用的目标按钮时停止，返回后需手动重新开始。

面板显示本轮触发的点击次数，网站是否计入由站点决定。脚本只调用页面按钮的 click()，不直接请求计数接口。请遵守网站规则。

## 离线测试

安装 Python 和 Edge 后运行以下命令。测试拦截浏览器请求，用模拟页面检查定次结束、手动停止和按钮禁用。

```sh
python -m pip install playwright
python test.py
```

[MIT License](LICENSE)
