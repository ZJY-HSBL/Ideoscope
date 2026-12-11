# 综合参考模型结构审查 v0.29.0

24 个八议题编辑模型，共 276 个不重复模型对。逐对统计共享同向、共享反向和独有议题；不是人群分布、分类准确率或效度验证。

- 完全相同的八议题方向模型：0 对。
- 至少一个共同议题方向相反：89 对。
- 共享至少5个同向议题且无共享反向议题：14 对。以下为筛查阈值，不代表实际思想流派相同。

| 模型A | 模型B | 同向 | 反向 |
|---|---|---:|---:|
| classical-liberalism | libertarianism | 6 | 0 |
| market-socialism | democratic-socialism | 6 | 0 |
| market-socialism | socialism | 6 | 0 |
| market-socialism | worker-self-management | 6 | 0 |
| democratic-socialism | democratic-planning | 6 | 0 |
| liberal-nationalism | civic-nationalism | 6 | 0 |
| republicanism | civic-nationalism | 5 | 0 |
| market-socialism | social-democracy | 5 | 0 |
| democratic-socialism | socialism | 5 | 0 |
| democratic-socialism | worker-self-management | 5 | 0 |
| socialism | worker-self-management | 5 | 0 |
| socialism | democratic-planning | 5 | 0 |
| conservatism | traditionalist-conservatism | 5 | 0 |
| communitarianism | traditionalist-conservatism | 5 | 0 |

本版将结构差异显示给主动完成测评的用户：同向、反向、仅一方设定；缺失答案保持缺失，未设定模型议题不是反向。保留既有核心门槛、覆盖门槛、方向一致度和并列规则，不把重叠模型机械拆开，不声称新增准确率。

后续应逐一核对来源、模型端点定义及构念缺陷（BANK_AUDIT.md），在有独立同意的试测数据及版本迁移方案后再调整权重或分类门槛。模型的限定议题不代表整个流派。