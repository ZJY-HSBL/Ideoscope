# 题库版本与计分版本 / Bank versioning

| 标识 | 当前值 |
|---|---|
| 中文原题及维度定义 | pilot-480-v1 |
| 计分规则 | signed-mean-v1 |
| 题库变更检测指纹 | 2f4b1143 |
| 网站版本 | 独立于题库版本 |

本轮只建立版本标识及保护机制，原题、维度、计分不变。指纹基于48轴的ID、主题、名称、端点和480题的ID、题干、计分方向；采用非密码学哈希，用于开发测试而非安全认证。英文译文、抽题策略、文献参考模型不包含在该指纹中；不能据此证明跨语言或跨轮次测量等价。

- 新会话写入 bank/scoring，历史档案和JSON报告记录对应版本。
- 无版本旧会话仍按现有严格题目ID、题干、方向、范围及答案校验接受；不推断当时的语言或译文版本。
- 显式未知版本拒绝读取；本地不兼容原始答题记录保持原样，可导出，只有明确确认替换后才会覆盖。原始档案亦可在读取失败时导出。原始导出不是通用迁移格式，包含敏感数据，请妥善保管。
- 现有存储键、备份schema 1、档案schema 1不变。旧版档案无scoring时仅按既有规则兼容。
- 后续实质改题前必须保留原版题库快照、定义新版本和题目ID规则、实现旧版本读取和明确的迁移/并存策略、验证各版本评分并限制跨版本对比。不得把旧答案默认当作修改后题目的答案。
- 当前没有跨题库版本执行器，也未实现未来版本迁移，尚不能安全上线实质性改题。未取得真实试测样本，软件回归测试不代表心理测量效度。

## v0.52
The canonical Chinese item/axis snapshot is retained at `research/banks/pilot-480-v1.json`. It is not a complete runnable bank: translations, provenance, redundancy clusters and reference profiles are not included. `research/banks/candidate-v2.json` is an offline editorial draft with new axis/item IDs. Neither file is shipped in static site assets. Do not simply substitute these axes into existing ideology/thinker anchor models: the constructs changed. Full multi-bank execution and explicit reference remapping are still required.

## v0.57 — version registry

`research/banks/pilot-480-v1/data.js` and `engine.js` preserve the exact v0.56.0 production modules (including translations, reference profiles and selection rules). They supplement the earlier canonical JSON snapshot. `createMeasurementEdition` and `createMeasurementRegistry` in the active engine dispatch session validation, scoring, archive creation/read and pairwise comparison by exact bank/scoring identifiers. Missing identifiers are accepted only under the designated legacy rules; unknown identifiers never fall back. Current website registers only v1 and uses the registry for session restore, report scoring and archive reads/saves. Offline tests register v1 and a full 48-axis candidate edition, with independent item IDs and unchanged signed-mean scoring. No candidate files are imported by the browser. Registry does not itself solve UI label, question selection, supplement, export, archive-upsert or reference-model routing for a future active edition; those still require integration before deployment of a second edition. Do not interpret synthetic checks as empirical validity.

## v0.58
`candidate-v2-r2` is a separate offline editorial revision. Original draft remains unchanged; changed items get new IDs. The candidate reference review manifest explicitly blocks affected models and leaves unaffected models pending approval. Cross-direction overlap annotations are not implemented in production sampling. The production registry remains v1-only.
