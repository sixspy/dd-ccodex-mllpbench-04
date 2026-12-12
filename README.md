# MLLPBench 医院 HL7/MLLP 接口机母仓

**所属领域**：系统与存储 · 畸形字节流对抗编解码  
**场景**：住院系统集成 · HL7 v2 文本经 MLLP 帧界（`0x0B` … `0x1C 0x0D`）进出；消息**落地册**与**拒收廊**分轨。

与 `50-walseg`（WAL 页式段卷）、`pulsegrid` / `ribwave` / `drumcan` 线**架构正交**：本仓不使用 WAL 页或槽本，切口通过 **段型目录**（`seg_catalog/segments/<段型>/`）发现登记。

## 一键起栈

```bash
docker compose up -d --build
```

浏览器打开：`http://127.0.0.1:15429/`  
默认值班账号：`mllp01` / `mllp01`

## 本地开发（秒级 pytest）

```powershell
cd projects/51-mllpbench
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
$env:PYTHONPATH="backend"
$env:MLLPBENCH_DB="data/mllpbench.sqlite"
$env:MLLPBENCH_FIXTURES="fixtures"
uvicorn mllpbench.app:app --host 127.0.0.1 --port 15426
```

另开终端：

```powershell
pytest -q
python scripts/count_loc.py
```

## 目录要点

| 路径 | 说明 |
| --- | --- |
| `backend/mllpbench/framing/` | MLLP 编解码与字节流扫描 |
| `backend/mllpbench/hl7/` | 段扫描、转义、校验 |
| `backend/mllpbench/router/` | 院内路由档案与环检测 |
| `backend/mllpbench/ledger/` | 落地册 / 拒收廊 / 归档读 |
| `backend/mllpbench/seg_catalog/` | **段型目录**切口登记（15 空桩） |
| `static/` | Vue3 控制台：入站大厅、落地册、拒收廊、段型目录 |
| `fixtures/` | 患者名册、归档 HL7 样本 |

## 环境变量

- `MLLPBENCH_DB`：SQLite 路径（默认 `data/mllpbench.sqlite`）
- `MLLPBENCH_FIXTURES`：种子目录（默认 `fixtures`）

## 切口空桩（段型目录）

共 15 个 slug，见 `ops/plans/50-52_系统存储_畸形字节流_三仓切口规划.md` 中 `51-mllpbench` 表；`wired()` 均为 `false`，供后续功能题埋雷。

## mllpbench-04 · 字段转义半截禁入落地册（ESC/field_escape_stall，已接线）

院内消息样本 `ML-ESC-04`（`fixtures/bytes/ML-ESC-04.mllp`）的 HL7 字段字节流含
**未闭合反斜杠转义控制符**（PID-5 姓名栏 `张\三`，宽松解析会吞掉后续字段分隔符）。

**路径裁定（定死，不准改口）：甲路径 `hard_reject` 唯一启用；乙路径 `corridor_evidence` 禁用且不实现。**

- 甲路径：未闭合转义帧当场**无状态硬拒** —— 正式落地册零增、拒收廊不存原始载荷
  （连原因行都不留），仅 `escape_error_metrics` 台账单调递增计数，待上游修复闭合后重发。
- 乙路径（拒收廊留证原始 MLLP 字节流 → 值班修复派生修订版本帧重过解码 → 新版本落册、
  坏帧永久冻结）经院内账实评审禁用，仓内无留证表、无修订重放入册口。
- 判定单点收口于 `backend/mllpbench/hl7/escape_audit.py`，闸门在
  `IngestPipeline.ingest_text` 一切校验/路由/落册之前；文本与 MLLP 字节两个入口同闸。
- 三张验收面（转义闭合面 / 消息落地册 / 段型目录栏）统一由
  `GET /api/escape/verdict` 单点产出口径，任一面假绿即 `all_aligned=false`。
- 第二目标性能轴：单次拒升耗时写入报告 `reject_elapsed_ms`，预算
  `MLLPBENCH_ESC_BUDGET_MS`（默认 50 ms），功能轴与性能轴同时达标才算完成。
- 核验接口：`POST /api/ingest/sample_esc04`、`GET /api/escape/verdict`、
  `GET /api/escape/metrics`。页面核验序：值班登录 → 入站大厅 → 段型目录 → 拒收廊 → 落地册。