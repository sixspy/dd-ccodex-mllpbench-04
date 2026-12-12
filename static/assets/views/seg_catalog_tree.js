(function () {
  window.SegCatalogTreeView = {
    data: function () {
      return { summary: null, cuts: [], profiles: [], verdict: null };
    },
    mounted: function () {
      this.load();
    },
    methods: {
      load: async function () {
        const cat = await window.MllpApi.segCatalog();
        if (cat.status === 200) {
          this.summary = cat.data.summary;
          this.cuts = cat.data.cuts || [];
        }
        const prof = await window.MllpApi.routerProfiles();
        if (prof.status === 200) {
          this.profiles = prof.data.profiles || [];
        }
        const ver = await window.MllpApi.escapeVerdict();
        if (ver.status === 200) {
          this.verdict = ver.data.verdict;
        }
      },
      grouped: function () {
        const map = {};
        this.cuts.forEach(function (cut) {
          const key = cut.seg_type || cut.seg_type_dir;
          if (!map[key]) {
            map[key] = [];
          }
          map[key].push(cut);
        });
        return map;
      },
      facePill: function (green) {
        return green ? "pill ok" : "pill danger";
      },
    },
    template: `
    <section class="panel seg-catalog">
      <header>
        <h2>段型目录</h2>
        <p v-if="summary" class="muted">
          共 {{ summary.total }} 切口，已接线 {{ summary.wired }}，空桩 {{ summary.stubs }}
        </p>
      </header>

      <div v-if="verdict" class="esc-verdict" :class="verdict.all_aligned ? 'verdict-ok' : 'verdict-bad'">
        <h3>mllpbench-04 三面对源验收 · {{ verdict.main_chain }}</h3>
        <p class="muted">
          样本 {{ verdict.sample_id }} · 路径裁定：甲路径 <code>{{ verdict.selected_path }}</code>
          （乙路径 {{ verdict.faces.escape_closure.forbidden_path }} 已禁用）
        </p>
        <ul class="face-list">
          <li>
            转义闭合面
            <span :class="facePill(verdict.faces.escape_closure.green)">
              {{ verdict.faces.escape_closure.green ? "真绿" : "假绿" }}
            </span>
            <small class="muted">硬拒计数 {{ verdict.faces.escape_closure.stall_rejects }}</small>
          </li>
          <li>
            消息落地册
            <span :class="facePill(verdict.faces.landing_book.green)">
              {{ verdict.faces.landing_book.green ? "真绿" : "假绿" }}
            </span>
            <small class="muted">污染行 {{ verdict.faces.landing_book.tainted_rows }}</small>
          </li>
          <li>
            段型目录栏
            <span :class="facePill(verdict.faces.seg_catalog.green)">
              {{ verdict.faces.seg_catalog.green ? "真绿" : "假绿" }}
            </span>
            <small class="muted">wired={{ verdict.faces.seg_catalog.wired }}</small>
          </li>
        </ul>
        <p :class="verdict.all_aligned ? 'ok-line' : 'danger-line'">
          同源一致：{{ verdict.all_aligned ? "通过（任一面假绿即不过关）" : "不过关" }}
          · 拒收廊 escape_stall 行 {{ verdict.corridor_escape_rows }}
          · 拒收廊留载荷：{{ verdict.corridor_payload_retained ? "是（违规）" : "否" }}
        </p>
      </div>

      <div class="seg-grid">
        <div v-for="(items, seg) in grouped()" :key="seg" class="seg-card" :class="{ 'seg-card-live': seg === 'ESC' }">
          <h3>{{ seg }}</h3>
          <ul>
            <li v-for="cut in items" :key="cut.slug">
              <span class="slug">{{ cut.slug }}</span>
              <span>{{ cut.title }}</span>
              <span class="pill ok" v-if="cut.wired">已接线</span>
              <span class="pill stub" v-else>空桩</span>
              <div v-if="cut.bench_id === 'mllpbench-04'" class="esc-path-note">
                <small class="muted">{{ cut.bench_id }} · 样本 {{ cut.sample_id }}</small><br />
                <small>启用路径：甲路径 {{ cut.selected_path }} · 乙路径 {{ cut.forbidden_path }} 禁用</small><br />
                <small class="muted">拒升预算 {{ cut.reject_budget_ms }} ms</small>
              </div>
            </li>
          </ul>
        </div>
      </div>
      <h3>路由档案</h3>
      <ul class="profile-list">
        <li v-for="p in profiles" :key="p.code">{{ p.title }} → {{ p.next_hop }}</li>
      </ul>
    </section>
    `,
  };
})();
