(function () {
  window.RejectGalleryView = {
    props: ["refreshTick"],
    data: function () {
      return { rows: [], archive: [], metrics: null, verdict: null };
    },
    watch: {
      refreshTick: function () {
        this.load();
      },
    },
    mounted: function () {
      this.load();
    },
    methods: {
      load: async function () {
        const rej = await window.MllpApi.rejects();
        if (rej.status === 200) {
          this.rows = rej.data.rows || [];
        }
        const arc = await window.MllpApi.archive();
        if (arc.status === 200) {
          this.archive = arc.data.rows || [];
        }
        const met = await window.MllpApi.escapeMetrics();
        if (met.status === 200) {
          this.metrics = met.data.metrics;
        }
        const ver = await window.MllpApi.escapeVerdict();
        if (ver.status === 200) {
          this.verdict = ver.data.verdict;
        }
      },
    },
    template: `
    <section class="panel reject-gallery">
      <header>
        <h2>拒收廊与归档旁路</h2>
        <p class="muted">在途与归档分栏展示，避免 archive_mix 混读。</p>
      </header>

      <div class="esc-metrics-box">
        <h3>转义异常台账（mllpbench-04）</h3>
        <p v-if="metrics">
          半截转义硬拒计数：<strong>{{ metrics.stall_rejects }}</strong>
          <span class="muted">· 末次原因：{{ metrics.last_reason || '（暂无）' }}</span>
        </p>
        <p class="muted">
          甲路径：未闭合转义帧不进落地册，拒收廊也不留原始载荷与原因行，仅递增本计数待上游重发。
        </p>
        <p v-if="verdict" :class="verdict.corridor_escape_rows === 0 ? 'ok-line' : 'danger-line'">
          拒收廊 escape_stall 原因行：{{ verdict.corridor_escape_rows }}
          （须为 0；留载荷={{ verdict.corridor_payload_retained ? '是（违规）' : '否' }}）
        </p>
      </div>

      <div class="split">
        <div>
          <h3>拒收廊</h3>
          <ul class="timeline">
            <li v-for="row in rows" :key="row.id">
              <strong>{{ row.control_id || '（无控制号）' }}</strong>
              <span>{{ row.reason }}</span>
              <small>{{ row.created_at }}</small>
            </li>
            <li v-if="!rows.length" class="muted">（暂无拒收记录）</li>
          </ul>
        </div>
        <div>
          <h3>只读归档</h3>
          <ul class="timeline muted-archive">
            <li v-for="row in archive" :key="row.id">
              {{ row.control_id }} · {{ row.message_type }}
              <small>{{ row.archived_at }}</small>
            </li>
          </ul>
        </div>
      </div>
    </section>
    `,
  };
})();
