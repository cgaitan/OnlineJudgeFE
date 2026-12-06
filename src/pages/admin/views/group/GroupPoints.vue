<template>
  <div class="group-points">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>{{$t('m.Points_Page_Title')}}</span>
        <el-select v-model="groupId" size="small" class="group-select" :placeholder="$t('m.Points_Group')"
                   @change="load">
          <el-option v-for="group in groups" :key="group.id" :label="group.name" :value="group.id"></el-option>
        </el-select>
      </div>

      <h4>{{$t('m.Points_Rules')}}</h4>
      <el-form :inline="true" size="small">
        <el-form-item v-for="difficulty in difficulties" :key="difficulty" :label="difficultyLabel(difficulty)">
          <el-input-number v-model="rules[difficulty]" :min="0" :max="1000"></el-input-number>
        </el-form-item>
        <el-button type="primary" size="small" @click="saveRules">{{$t('m.Points_Rules_Save')}}</el-button>
      </el-form>

      <h4>{{$t('m.Points_Practice')}}</h4>
      <el-table :data="practice" size="small" style="width: 100%">
        <el-table-column prop="_id" :label="$t('m.Display_ID')" width="140"></el-table-column>
        <el-table-column prop="title" :label="$t('m.Title')"></el-table-column>
        <el-table-column prop="difficulty" :label="$t('m.Difficulty')" width="110"></el-table-column>
        <el-table-column :label="$t('m.Points_Amount')" width="110">
          <template slot-scope="{row}">{{ row.points }}</template>
        </el-table-column>
        <el-table-column width="90">
          <template slot-scope="{row}">
            <el-button size="mini" type="danger" plain @click="removePractice(row)">{{$t('m.Points_Delete')}}</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-form :inline="true" size="small" class="add-practice">
        <el-form-item :label="$t('m.Points_Problem_Id')">
          <el-input-number v-model="newProblemId" :min="1" controls-position="right"></el-input-number>
        </el-form-item>
        <el-form-item :label="$t('m.Points_Override')">
          <el-input-number v-model="newOverride" :min="0" :max="1000" controls-position="right"></el-input-number>
        </el-form-item>
        <el-button type="primary" size="small" @click="addPractice">{{$t('m.Points_Practice_Add')}}</el-button>
      </el-form>

      <h4>{{$t('m.Points_Students')}}</h4>
      <el-table :data="students" size="small" style="width: 100%">
        <el-table-column prop="username" :label="$t('m.Username')"></el-table-column>
        <el-table-column prop="balance" :label="$t('m.Points_Balance')" width="110"></el-table-column>
        <el-table-column prop="earned" :label="$t('m.Points_Earned')" width="110"></el-table-column>
        <el-table-column prop="spent" :label="$t('m.Points_Spent')" width="110"></el-table-column>
        <el-table-column width="150">
          <template slot-scope="{row}">
            <el-button v-if="row.is_active" size="mini" @click="openRedeem(row)">{{$t('m.Points_Redeem')}}</el-button>
            <span v-else class="muted">{{$t('m.Points_Inactive')}}</span>
          </template>
        </el-table-column>
      </el-table>

      <h4>{{$t('m.Points_Redemptions')}}</h4>
      <el-input v-model="ledgerUser" size="small" class="filter-user" clearable
                :placeholder="$t('m.Points_Filter_User')" @change="loadLedger"></el-input>
      <el-table :data="ledger" size="small" style="width: 100%">
        <el-table-column :label="$t('m.Points_Date')" width="180">
          <template slot-scope="{row}">{{ utcToLocal(row.create_time) }}</template>
        </el-table-column>
        <el-table-column prop="username" :label="$t('m.Username')" width="160"></el-table-column>
        <el-table-column prop="amount" :label="$t('m.Points_Amount')" width="110"></el-table-column>
        <el-table-column prop="note" :label="$t('m.Points_Note')"></el-table-column>
        <el-table-column prop="actor" :label="$t('m.Points_By')" width="160"></el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="redeemTitle" :visible.sync="redeemVisible" width="420px">
      <el-form size="small" label-position="top">
        <el-form-item :label="$t('m.Points_Redeem_Amount')">
          <el-input-number v-model="redeemAmount" :min="1" :max="100000"></el-input-number>
        </el-form-item>
        <el-form-item :label="$t('m.Points_Redeem_Note')">
          <el-input v-model="redeemNote" maxlength="200" show-word-limit></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button size="small" @click="redeemVisible = false">{{$t('m.Cancel')}}</el-button>
        <el-button size="small" type="primary" @click="redeem">{{$t('m.Save')}}</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
  import api from '@/pages/admin/api'
  import time from '@/utils/time'

  const DIFFICULTIES = ['Low', 'Mid', 'High']

  export default {
    name: 'group-points',
    data () {
      return {
        difficulties: DIFFICULTIES,
        groups: [],
        groupId: null,
        rules: {Low: 5, Mid: 10, High: 20},
        practice: [],
        students: [],
        ledger: [],
        ledgerUser: '',
        newProblemId: null,
        newOverride: null,
        redeemVisible: false,
        redeemStudent: '',
        redeemAmount: 1,
        redeemNote: ''
      }
    },
    computed: {
      redeemTitle () {
        return this.$t('m.Points_Redeem_Title', {username: this.redeemStudent})
      }
    },
    mounted () {
      api.getGroupList({limit: 500}).then(res => {
        this.groups = res.data.data.results
        let requested = parseInt(this.$route.query.group_id, 10)
        this.groupId = requested || (this.groups.length ? this.groups[0].id : null)
        if (this.groupId) this.load()
      })
    },
    methods: {
      utcToLocal (value) {
        return time.utcToLocal(value)
      },
      difficultyLabel (difficulty) {
        return difficulty
      },
      load () {
        if (!this.groupId) return
        api.getGroupPoints(this.groupId).then(res => {
          let data = res.data.data
          this.rules = Object.assign({}, data.rules)
          this.practice = data.practice
          this.students = data.students
          this.loadLedger()
        }).catch(() => {})
      },
      loadLedger () {
        if (!this.groupId) return
        let params = {group_id: this.groupId, reason: 'redemption', limit: 100}
        if (this.ledgerUser) params.username = this.ledgerUser
        api.getPointsLedger(params).then(res => {
          this.ledger = res.data.data.results
        }).catch(() => {})
      },
      saveRules () {
        api.saveGroupPointRules(this.groupId, this.rules).then(() => {
          this.$success(this.$t('m.Points_Rules_Saved'))
          this.load()
        }).catch(() => {})
      },
      addPractice () {
        if (!this.newProblemId) return
        api.addGroupPractice(this.groupId, this.newProblemId, this.newOverride).then(() => {
          this.newProblemId = null
          this.newOverride = null
          this.load()
        }).catch(() => {})
      },
      removePractice (row) {
        api.removeGroupPractice(this.groupId, row.problem_id).then(() => {
          this.load()
        }).catch(() => {})
      },
      openRedeem (row) {
        this.redeemStudent = row.username
        this.redeemAmount = 1
        this.redeemNote = ''
        this.redeemVisible = true
      },
      redeem () {
        api.redeemPoints(this.groupId, this.redeemStudent, this.redeemAmount, this.redeemNote).then(() => {
          this.redeemVisible = false
          this.load()
        }).catch(() => {})
      }
    }
  }
</script>

<style scoped lang="less">
  .group-select {
    float: right;
    width: 260px;
  }
  h4 {
    margin: 18px 0 8px;
  }
  .add-practice {
    margin-top: 8px;
  }
  .filter-user {
    width: 260px;
    margin-bottom: 8px;
  }
  .muted {
    color: #909399;
  }
</style>
