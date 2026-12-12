"""运行配置。"""

from __future__ import annotations

import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DB = ROOT / "data" / "mllpbench.sqlite"
DEFAULT_FIXTURES = ROOT / "fixtures"

MLLPBENCH_DB = Path(os.environ.get("MLLPBENCH_DB", str(DEFAULT_DB)))
MLLPBENCH_FIXTURES = Path(os.environ.get("MLLPBENCH_FIXTURES", str(DEFAULT_FIXTURES)))
SESSION_TTL_SECONDS = int(os.environ.get("MLLPBENCH_SESSION_TTL", "28800"))
STATIC_DIR = ROOT / "static"
HOST_PORT = 15426
QUEUE_SOFT_LIMIT = 500
QUEUE_HARD_LIMIT = 800

# ---------------------------------------------------------------------------
# 主链路 mllpbench-04「字段转义半截禁入落地册」——院内账实方案（定死，不准改口）
#
# 甲路径（ESCAPE_POLICY = "hard_reject"，唯一启用）：
#   含未闭合反斜杠转义字节序列的 HL7 帧当场无状态硬拒：
#     1. 正式落地册（messages 表）零增；
#     2. 拒收廊（reject_corridor 表）不存原始载荷，连原因行都不留；
#     3. 仅在转义异常台账（escape_error_metrics）单调递增计数，待上游重发。
#
# 乙路径（拒收廊留证原始 MLLP 字节流 + 值班修复派生修订版本帧 + 坏帧冻结）
# 经院内账实方案评审禁用：本仓不实现留证表、修订重放入册口与冻结版本。
# 任何代码路径不得把未闭合转义帧写进落地册或拒收廊。
# ---------------------------------------------------------------------------
ESCAPE_POLICY = "hard_reject"
ESCAPE_REJECT_REASON = "escape_stall"
# 第二目标性能轴：单次拒升判定预算（毫秒），超出即视为不达标。
ESCAPE_REJECT_BUDGET_MS = float(os.environ.get("MLLPBENCH_ESC_BUDGET_MS", "50"))