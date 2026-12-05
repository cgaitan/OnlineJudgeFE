<template>
  <div class="view">
    <!-- Append-only security log (OnlineJudge/audit), super admin only -->
    <Panel :title="$t('m.Audit_Log')">
      <div slot="header">
        <el-row :gutter="10">
          <el-col :span="12">
            <el-input v-model="username" prefix-icon="el-icon-search" :placeholder="$t('m.username')"
                      @keyup.enter.native="getEvents(1)"></el-input>
          </el-col>
          <el-col :span="12">
            <el-select v-model="kind" clearable :placeholder="$t('m.Audit_Kind')" @change="getEvents(1)">
              <el-option v-for="k in kinds" :key="k" :label="k" :value="k"></el-option>
            </el-select>
          </el-col>
        </el-row>
      </div>
      <el-table v-loading="loading" :data="events" style="width: 100%">
        <el-table-column prop="create_time" :label="$t('m.Audit_Time')" width="180">
          <template slot-scope="{row}">{{ row.create_time | localtime }}</template>
        </el-table-column>
        <el-table-column prop="username" :label="$t('m.username')" width="150"></el-table-column>
        <el-table-column prop="kind" :label="$t('m.Audit_Kind')" width="220"></el-table-column>
        <el-table-column prop="ip" label="IP" width="140"></el-table-column>
        <el-table-column :label="$t('m.Audit_Data')">
          <template slot-scope="{row}"><code>{{ JSON.stringify(row.data) }}</code></template>
        </el-table-column>
      </el-table>
      <div class="panel-options">
        <el-pagination class="page" layout="prev, pager, next" @current-change="getEvents"
                       :page-size="pageSize" :total="total"></el-pagination>
      </div>
    </Panel>
  </div>
</template>

<script>
  import api from '../../api.js'

  // Same values as audit.models.AuditKind
  const KINDS = ['login', 'login_failed', 'logout', 'tfa_enabled', 'tfa_disabled', 'tfa_reset',
    'tfa_recovery_code_used', 'session_deleted', 'submission_viewed', 'test_case_downloaded',
    'problem_exported', 'problem_copied', 'contest_submissions_downloaded']

  export default {
    name: 'AuditLog',
    data () {
      return {
        events: [],
        kinds: KINDS,
        kind: '',
        username: '',
        loading: false,
        total: 0,
        pageSize: 20,
        currentPage: 1
      }
    },
    mounted () {
      this.getEvents(1)
    },
    methods: {
      getEvents (page) {
        this.currentPage = page
        this.loading = true
        let filters = {}
        if (this.kind) filters.kind = this.kind
        if (this.username) filters.username = this.username
        api.getAuditEvents((page - 1) * this.pageSize, this.pageSize, filters).then(res => {
          this.loading = false
          this.events = res.data.data.results
          this.total = res.data.data.total
        }, () => {
          this.loading = false
        })
      }
    }
  }
</script>
