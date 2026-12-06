<template>
  <div class="view">
    <Panel :title="title">
      <el-table :data="rows" style="width: 100%">
        <el-table-column prop="ip" label="IP" width="180"></el-table-column>
        <el-table-column prop="submissions" :label="$t('m.IP_submissions')" width="140"></el-table-column>
        <el-table-column prop="user_count" :label="$t('m.IP_students')" width="140"></el-table-column>
        <el-table-column :label="$t('m.IP_flagged')" width="140">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.flagged" type="danger">{{$t('m.IP_flagged')}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('m.IP_usernames')">
          <template slot-scope="scope">
            {{scope.row.users.join(', ')}}
          </template>
        </el-table-column>
      </el-table>
      <p class="ip-hint">{{$t('m.IP_flagged_hint')}}</p>
      <el-button type="primary" @click="downloadCsv">{{$t('m.Download_CSV')}}</el-button>
      <div class="session-reset">
        <h3>{{$t('m.Reset_sessions')}}</h3>
        <p class="ip-hint">{{$t('m.Reset_sessions_hint')}}</p>
        <el-input v-model="resetUsername" :placeholder="$t('m.Reset_sessions_username')"
                  style="width: 300px; margin-right: 10px"></el-input>
        <el-button type="warning" :disabled="!resetUsername.trim()" @click="resetSessions">
          {{$t('m.Reset_sessions_button')}}
        </el-button>
      </div>
    </Panel>
  </div>
</template>

<script>
  import api from '../../api.js'
  import utils from '@/utils/utils'

  export default {
    name: 'ContestIpReport',
    data () {
      return {
        title: 'IP report',
        rows: [],
        resetUsername: ''
      }
    },
    methods: {
      resetSessions () {
        const username = this.resetUsername.trim()
        api.resetActivitySession(this.$route.params.contestId, username).then(res => {
          this.$success(this.$t('m.Reset_sessions_done', {count: res.data.data.closed}))
          this.resetUsername = ''
        }, () => {})
      },
      downloadCsv () {
        utils.downloadFile(`/admin/activity/ip_report?contest_id=${this.$route.params.contestId}&download_csv=1`)
      }
    },
    mounted () {
      api.getActivityIpReport(this.$route.params.contestId).then(res => {
        this.rows = res.data.data
      }, () => {})
    }
  }
</script>

<style scoped>
  .ip-hint {
    margin: 12px 0 16px;
    opacity: 0.7;
  }
</style>
