<template>
  <div>
    <Panel :title="$t('m.Groups')">
      <div slot="header" class="header-actions">
        <el-button type="primary" size="small" icon="el-icon-plus" @click="openCreate">
          {{$t('m.Group_Create')}}
        </el-button>
      </div>
      <el-table :data="groups" v-loading="loading" highlight-current-row
                @row-click="select" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80"></el-table-column>
        <el-table-column prop="name" :label="$t('m.Group_Name')"></el-table-column>
        <el-table-column prop="term" :label="$t('m.Group_Term')" width="120"></el-table-column>
        <el-table-column prop="created_by_username" :label="$t('m.Group_Created_By')" width="160"></el-table-column>
        <el-table-column :label="$t('m.Group_Active')" width="100" align="center">
          <template slot-scope="{row}">
            <el-switch v-model="row.is_active" @click.native.stop @change="toggleActive(row)"></el-switch>
          </template>
        </el-table-column>
        <el-table-column width="170" align="center">
          <template slot-scope="{row}">
            <el-button size="mini" @click.stop="select(row)">{{$t('m.Group_Manage')}}</el-button>
            <el-button size="mini" @click.stop="$router.push({name: 'group-points', query: {group_id: row.id}})">{{$t('m.Group_Points')}}</el-button>
            <el-button size="mini" icon="el-icon-edit" @click.stop="openEdit(row)"></el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="panel-options">
        <el-pagination class="page" layout="prev, pager, next" @current-change="getGroups"
                       :page-size="limit" :total="total"></el-pagination>
      </div>
    </Panel>

    <Panel v-if="current" :title="current.name">
      <el-tabs v-model="tab">
        <el-tab-pane :label="$t('m.Group_Members')" name="members">
          <el-table :data="members" style="width: 100%">
            <el-table-column prop="username" label="Username" width="200"></el-table-column>
            <el-table-column prop="real_name" :label="$t('m.Group_Real_Name')"></el-table-column>
            <el-table-column :label="$t('m.Group_Role')" width="160">
              <template slot-scope="{row}">
                <el-tag size="small" :type="row.role === 'professor' ? 'success' : 'info'">
                  {{ row.role === 'professor' ? $t('m.Group_Role_Professor') : $t('m.Group_Role_Student') }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column :label="$t('m.Group_Status')" width="120">
              <template slot-scope="{row}">
                <el-tag size="small" :type="row.is_active ? 'success' : 'danger'">
                  {{ row.is_active ? $t('m.Group_Member_Active') : $t('m.Group_Member_Removed') }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column width="120" align="center">
              <template slot-scope="{row}">
                <el-button v-if="row.is_active" size="mini" type="danger" plain
                           @click="removeMember(row)">{{$t('m.Group_Remove_Member')}}</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="add-members">
            <el-select v-model="addRole" size="small" style="width: 160px">
              <el-option value="student" :label="$t('m.Group_Role_Student')"></el-option>
              <el-option value="professor" :label="$t('m.Group_Role_Professor')"></el-option>
            </el-select>
            <el-input type="textarea" :rows="3" v-model="addUsernames"
                      :placeholder="$t('m.Group_Usernames_Hint')"></el-input>
            <el-button type="primary" size="small" @click="addMembers">{{$t('m.Group_Add_Members')}}</el-button>
            <p v-if="addResult" class="add-result">{{addResult}}</p>
          </div>
        </el-tab-pane>

        <el-tab-pane :label="$t('m.Group_Submissions')" name="submissions">
          <el-input v-model="subUsername" size="small" style="width: 240px; margin-bottom: 10px"
                    prefix-icon="el-icon-search" :placeholder="$t('m.Group_Filter_Username')"
                    @keyup.enter.native="getSubmissions(1)"></el-input>
          <el-table :data="submissions" v-loading="loadingSubmissions" style="width: 100%">
            <el-table-column :label="$t('m.Group_Time')" width="180">
              <template slot-scope="{row}">{{row.create_time | localtime}}</template>
            </el-table-column>
            <el-table-column prop="username" label="Username" width="180"></el-table-column>
            <el-table-column prop="problem_display_id" label="Problem" width="160"></el-table-column>
            <el-table-column :label="$t('m.Group_Verdict')" width="180">
              <template slot-scope="{row}">{{verdictLabel(row.result)}}</template>
            </el-table-column>
            <el-table-column prop="language" :label="$t('m.Group_Language')" width="140"></el-table-column>
            <el-table-column width="100" align="center">
              <template slot-scope="{row}">
                <a :href="'/status/' + row.id + '/'" target="_blank">{{$t('m.Group_Open')}}</a>
              </template>
            </el-table-column>
          </el-table>
          <div class="panel-options">
            <el-pagination class="page" layout="prev, pager, next" @current-change="getSubmissions"
                           :page-size="subLimit" :total="subTotal"></el-pagination>
          </div>
        </el-tab-pane>
      </el-tabs>
    </Panel>

    <el-dialog :title="form.id ? $t('m.Group_Edit') : $t('m.Group_Create')" width="420px"
               :visible.sync="dialogVisible">
      <el-form label-position="top">
        <el-form-item :label="$t('m.Group_Name')">
          <el-input v-model="form.name" maxlength="128"></el-input>
        </el-form-item>
        <el-form-item :label="$t('m.Group_Term')">
          <el-input v-model="form.term" maxlength="32" placeholder="2026-2"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button size="small" @click="dialogVisible = false">{{$t('m.Cancel')}}</el-button>
        <el-button size="small" type="primary" @click="saveGroup">{{$t('m.Save')}}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import api from '@admin/api'

  // Judge verdict codes (judge/languages.py and submission/models.py JudgeStatus)
  const VERDICT_KEYS = {
    '-2': 'Verdict_Compile_Error',
    '-1': 'Verdict_Wrong_Answer',
    '0': 'Verdict_Accepted',
    '1': 'Verdict_CPU_Time_Limit',
    '2': 'Verdict_Real_Time_Limit',
    '3': 'Verdict_Memory_Limit',
    '4': 'Verdict_Runtime_Error',
    '5': 'Verdict_System_Error',
    '6': 'Verdict_Pending',
    '7': 'Verdict_Judging',
    '8': 'Verdict_Partially_Accepted'
  }

  export default {
    name: 'group',
    data () {
      return {
        groups: [],
        page: 1,
        limit: 10,
        total: 0,
        loading: false,
        current: null,
        tab: 'members',
        members: [],
        addRole: 'student',
        addUsernames: '',
        addResult: '',
        submissions: [],
        subPage: 1,
        subLimit: 20,
        subTotal: 0,
        subUsername: '',
        loadingSubmissions: false,
        dialogVisible: false,
        form: {id: null, name: '', term: ''}
      }
    },
    mounted () {
      this.getGroups(1)
    },
    methods: {
      verdictLabel (code) {
        return this.$t('m.' + (VERDICT_KEYS[String(code)] || 'Verdict_System_Error'))
      },
      getGroups (page = 1) {
        this.page = page
        this.loading = true
        api.getGroupList({offset: (page - 1) * this.limit, limit: this.limit}).then(res => {
          this.loading = false
          this.groups = res.data.data.results
          this.total = res.data.data.total
        }, () => {
          this.loading = false
        })
      },
      select (row) {
        this.current = row
        this.tab = 'members'
        this.addResult = ''
        this.loadDetail()
        this.getSubmissions(1)
      },
      loadDetail () {
        api.getGroup(this.current.id).then(res => {
          this.current = res.data.data
          this.members = res.data.data.members
        }, () => {})
      },
      openCreate () {
        this.form = {id: null, name: '', term: ''}
        this.dialogVisible = true
      },
      openEdit (row) {
        this.form = {id: row.id, name: row.name, term: row.term}
        this.dialogVisible = true
      },
      saveGroup () {
        let request = this.form.id ? api.editGroup(this.form) : api.createGroup(this.form)
        request.then(() => {
          this.dialogVisible = false
          this.getGroups(this.page)
        }, () => {})
      },
      toggleActive (row) {
        api.editGroup({id: row.id, name: row.name, term: row.term, is_active: row.is_active}).then(() => {}, () => {
          row.is_active = !row.is_active
        })
      },
      addMembers () {
        let usernames = this.addUsernames.split(/[\s,;]+/).filter(name => name)
        if (!usernames.length) {
          return
        }
        api.addGroupMembers({group_id: this.current.id, role: this.addRole, usernames}).then(res => {
          let data = res.data.data
          this.addResult = [
            this.$t('m.Group_Added') + ': ' + data.added.length,
            data.not_found.length ? this.$t('m.Group_Not_Found') + ': ' + data.not_found.join(', ') : '',
            data.rejected.length ? this.$t('m.Group_Rejected') + ': ' + data.rejected.join(', ') : ''
          ].filter(line => line).join(' · ')
          this.addUsernames = ''
          this.loadDetail()
        }, () => {})
      },
      removeMember (row) {
        this.$confirm(this.$t('m.Group_Remove_Confirm'), this.$t('m.Group_Remove_Member'), {type: 'warning'}).then(() => {
          api.removeGroupMember(this.current.id, row.user_id).then(() => {
            this.loadDetail()
          }, () => {})
        }, () => {})
      },
      getSubmissions (page = 1) {
        this.subPage = page
        this.loadingSubmissions = true
        api.getGroupSubmissions({
          group_id: this.current.id,
          username: this.subUsername,
          offset: (page - 1) * this.subLimit,
          limit: this.subLimit
        }).then(res => {
          this.loadingSubmissions = false
          this.submissions = res.data.data.results
          this.subTotal = res.data.data.total
        }, () => {
          this.loadingSubmissions = false
        })
      }
    }
  }
</script>

<style scoped lang="less">
  .header-actions {
    text-align: right;
  }

  .add-members {
    margin-top: 16px;
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: flex-start;
    .el-textarea {
      width: 420px;
    }
  }

  .add-result {
    width: 100%;
    margin: 0;
  }

  .panel-options {
    margin-top: 10px;
  }
</style>
