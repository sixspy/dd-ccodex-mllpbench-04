"""切口 04 · 段型 ESC · field_escape_stall（mllpbench-04 已接线）。

主链路「字段转义半截禁入落地册」院内账实方案定死为**甲路径硬拒**：
含未闭合反斜杠转义字节序列的 HL7 帧当场无状态硬拒，落地册零增、拒收廊不存
原始载荷，仅递增转义错误计数待上游重发。乙路径（拒收廊留证 + 修订版本帧 +
坏帧冻结）已禁用且不实现。

三张面（转义闭合面 / 消息落地册 / 段型目录栏）的真绿口径统一由
:func:`mllpbench.ledger.escape_policy.build_escape_verdict` 单点产出。
"""
from __future__ import annotations

from mllpbench.settings import ESCAPE_POLICY, ESCAPE_REJECT_BUDGET_MS

CUT_ID = 4
SEG_TYPE = "ESC"
SLUG = "field_escape_stall"
TITLE = "转义半截"
SYMPTOM = "反斜杠后无闭合仍升册"
H3_AXIS = "拒字段 vs 半截廊"
BENCH_ID = "mllpbench-04"
SAMPLE_ID = "ML-ESC-04"
SELECTED_PATH = ESCAPE_POLICY
FORBIDDEN_PATH = "corridor_evidence"


def wired() -> bool:
    # 甲路径硬拒已在接收管线 IngestPipeline.ingest_text 闸门生效。
    return True


def fault_card() -> dict:
    return {
        "cut_id": CUT_ID,
        "seg_type": SEG_TYPE,
        "slug": SLUG,
        "title": TITLE,
        "symptom": SYMPTOM,
        "h3_axis": H3_AXIS,
        "wired": wired(),
        "bench_id": BENCH_ID,
        "sample_id": SAMPLE_ID,
        "selected_path": SELECTED_PATH,
        "forbidden_path": FORBIDDEN_PATH,
        "forbidden_path_enabled": False,
        "reject_budget_ms": ESCAPE_REJECT_BUDGET_MS,
    }
