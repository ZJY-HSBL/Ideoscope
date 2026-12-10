# Ideoscope

多维政治价值观测试。基于具体政策陈述观察观点分布，不将个人简化为单一左右翼标签。

网站：https://ideoscope.haishengbulang.cn/ 

## 当前版本 · v0.15.0

- 8 个主题，48 个轴，480 道原创试测题；48 / 96 / 192 / 288 / 480 题模式；八种24题专项测试及可选规则式补测。
- 七级同意量表，独立的无法判断选项，随机抽题和题序、返回上一题、本地续答。
- 八主题回答覆盖总览、逐轴方向、回答离散度、逐题回顾、PNG 长图 / JSON 导出和打印报告。
- 支持系统、浅色、深色主题；八主题维度索引、题号导航、档案索引与阅读区、长图导出。发布流程包含 Chromium 浏览器验收。
- 无后端、账号、第三方依赖或分析追踪。

此版本只包含探索性自我报告，不是经过验证的心理测量工具。收录 48 条政治思想资料、来源链接、关键词、类别和测试议题检索，并可并列查看相关议题的个人答题结果。收录 30 位历史思想人物的 60 条议题观点、相关著作、研究来源及历史限制。支持简体中文与繁体中文（字形转换，尚未完成地区用语人工校订），以及英文界面预览；英文题干、著作和文献正文仍为中文原文。外部题库尚未导入。

## 本地运行

需要 Python 3；测试需要 Node.js 22。

```sh
npm test
python3 -m http.server 8080
```

浏览 http://localhost:8080 。无需 npm install。

## 数据和方法

`data.js` 中的题目为原创首版试测陈述，每轴十题（正反向各五题），方向由人工预设。计分取有效答题方向的均值，映射为 -100 至 100。无回答和中立分开。不声称精确识别个人政治身份。不同轴可能相关，未来需要验证题目区分度、反向题和跨文化等价性。补测优先选择有效回答不足4题或离散度至少50的未穷尽维度，每轮最多6轴；不使用IRT或声称测量置信度。

## 参考资料（尚未直接导入题目）

- [8values](https://github.com/8values/8values.github.io)
- [9Axes](https://9axes.github.io/)
- [PolitiScales](https://github.com/usatsuki/PolitiscalesR)
- [World Values Survey](https://www.worldvaluessurvey.org/)
- [Stanford Encyclopedia of Philosophy](https://plato.stanford.edu/)

逐项核查再分发许可、来源、翻译和权重，避免把未经证实的人物观点当作事实。详见 [SOURCES.md](SOURCES.md)。

## 部署

每次推送 main 后，Actions 自动测试并发布静态站点 Release。首次安装见 [部署说明](deploy/README.md)，支持手动更新及可选 systemd 自动拉取（每两分钟检查一次，使用本机 Mihomo 代理）。服务器需一次性启用定时器，见部署说明。

## License

MIT (software and original pilot content). External materials are not included.

结果页参考 8values、9Axes、CNValues 的双端色带信息表达；显示归一化端点分值而非概率或人群支持率。48轴原始分数、缺失状态和逐题记录均保留。PNG改为紧凑双列排版。

综合测试结果显示最接近的意识形态参考模型及另外两个候选；18个人工方向模型，各8项议题，按有效轴方向一致度排序。未经过人群验证，不是政治身份判定。专项测试、缺失或弱一致回答不强行归类。

历史人物对照：首批11位、每人三个文献议题，要求三个有效轴且至少两项同向；显示吻合/分歧、原著语境与研究来源，近似并列保留，不生成整体人物相似度。人物档案仍有30位。

界面规范及公开设计参考见 [DESIGN.md](DESIGN.md)。
