<template>
  <div class="view">
    <Panel :title="$t(title)">
      <el-form label-position="top">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item :label="$t('m.ContestTitle')" required>
              <el-input v-model="contest.title" :placeholder="$t('m.ContestTitle')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('m.ContestDescription')" required>
              <Simditor v-model="contest.description"></Simditor>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Contest_Start_Time')" required>
              <el-date-picker
                v-model="contest.start_time"
                type="datetime"
                :placeholder="$t('m.Contest_Start_Time')">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Contest_End_Time')" required>
              <el-date-picker
                v-model="contest.end_time"
                type="datetime"
                :placeholder="$t('m.Contest_End_Time')">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Contest_Password')">
              <el-input v-model="contest.password" :placeholder="$t('m.Contest_Password')"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Contest_Rule_Type')">
              <el-radio class="radio" v-model="contest.rule_type" label="ACM" :disabled="disableRuleType">ACM</el-radio>
              <el-radio class="radio" v-model="contest.rule_type" label="OI" :disabled="disableRuleType">OI</el-radio>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Real_Time_Rank')">
              <el-switch
                v-model="contest.real_time_rank"
                active-color="#13ce66"
                inactive-color="#ff4949">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Contest_Status')">
              <el-switch
                v-model="contest.visible"
                active-text=""
                inactive-text="">
              </el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Activity_type')" required>
              <el-select v-model="contest.kind" style="width: 100%">
                <el-option :label="$t('m.Activity_contest')" value="contest"></el-option>
                <el-option :label="$t('m.Activity_workshop')" value="workshop"></el-option>
                <el-option :label="$t('m.Activity_exam')" value="exam"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item :label="$t('m.Participant_groups')">
              <el-select v-model="contest.participant_group_ids" multiple style="width: 100%">
                <el-option v-for="group in groupOptions" :key="group.id" :label="group.name" :value="group.id">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Shuffle_problems')">
              <el-switch v-model="contest.shuffle_problems"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8" v-if="contest.kind === 'contest'">
            <el-form-item :label="$t('m.Team_mode')">
              <el-switch v-model="contest.team_mode"></el-switch>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Show_failed_case')">
              <el-switch v-model="contest.show_failed_case"></el-switch>
              <div class="form-hint">{{$t('m.Show_failed_case_hint')}}</div>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Freeze_minutes')">
              <el-input-number v-model="contest.freeze_minutes" :min="0" :max="10080"></el-input-number>
              <div class="form-hint">{{$t('m.Freeze_minutes_hint')}}</div>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('m.Allowed_IP_Ranges')">
              <div class="form-hint">{{$t('m.Allowed_IP_Ranges_hint')}}</div>
              <div v-for="(range, index) in contest.allowed_ip_ranges" :key="index">
                <el-row :gutter="20" style="margin-bottom: 15px">
                  <el-col :span="8">
                    <el-input v-model="range.value" :placeholder="$t('m.CIDR_Network')"></el-input>
                  </el-col>
                  <el-col :span="10">
                    <el-button plain icon="el-icon-fa-plus" @click="addIPRange"></el-button>
                    <el-button plain icon="el-icon-fa-trash" @click="removeIPRange(range)"></el-button>
                  </el-col>
                </el-row>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div v-if="contest.id && contest.team_mode && contest.kind === 'contest'" class="teams-block">
        <h3>{{$t('m.Teams')}}</h3>
        <p v-if="!teams.length">{{$t('m.No_teams')}}</p>
        <div v-for="team in teams" :key="team.id" class="team-row">
          <b>{{team.name}}</b>: {{team.members.map(m => m.username).join(', ')}}
          <el-button size="mini" plain @click="editTeamForm(team)">{{$t('m.Edit_team')}}</el-button>
          <el-button size="mini" plain @click="removeTeam(team)">{{$t('m.Delete_team')}}</el-button>
        </div>
        <el-form label-position="top" style="margin-top: 16px">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item :label="$t('m.Team_name')">
                <el-input v-model="teamForm.name"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item :label="$t('m.Team_usernames')">
                <el-input v-model="teamForm.usernames" :placeholder="$t('m.Team_usernames_hint')"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <el-button type="primary" @click="saveTeam">
          {{teamForm.id ? $t('m.Save_team') : $t('m.Add_team')}}
        </el-button>
        <el-button v-if="teamForm.id" @click="resetTeamForm">{{$t('m.Cancel')}}</el-button>
      </div>
      <save @click.native="saveContest"></save>
    </Panel>
  </div>
</template>

<script>
  import api from '../../api.js'
  import Simditor from '../../components/Simditor.vue'

  export default {
    name: 'CreateContest',
    components: {
      Simditor
    },
    data () {
      return {
        title: 'm.Create_Activity',
        groupOptions: [],
        teams: [],
        teamForm: {id: null, name: '', usernames: ''},
        disableRuleType: false,
        contest: {
          title: '',
          description: '',
          start_time: '',
          end_time: '',
          rule_type: 'ACM',
          password: '',
          real_time_rank: true,
          visible: true,
          kind: 'contest',
          participant_group_ids: [],
          shuffle_problems: false,
          team_mode: false,
          show_failed_case: false,
          freeze_minutes: 0,
          allowed_ip_ranges: [{
            value: ''
          }]
        }
      }
    },
    methods: {
      saveContest () {
        let funcName = this.$route.name === 'edit-contest' ? 'editContest' : 'createContest'
        let data = Object.assign({}, this.contest)
        let ranges = []
        for (let v of data.allowed_ip_ranges) {
          if (v.value !== '') {
            ranges.push(v.value)
          }
        }
        data.allowed_ip_ranges = ranges
        delete data.participant_groups
        api[funcName](data).then(res => {
          this.$router.push({name: 'contest-list', query: {refresh: 'true'}})
        }).catch(() => {
        })
      },
      loadTeams () {
        if (!this.contest.id) {
          return
        }
        api.getTeams(this.contest.id).then(res => {
          this.teams = res.data.data
        }, () => {})
      },
      editTeamForm (team) {
        this.teamForm = {
          id: team.id,
          name: team.name,
          usernames: team.members.map(m => m.username).join(', ')
        }
      },
      resetTeamForm () {
        this.teamForm = {id: null, name: '', usernames: ''}
      },
      saveTeam () {
        const payload = {
          name: this.teamForm.name.trim(),
          usernames: this.teamForm.usernames.split(',').map(s => s.trim()).filter(s => s !== '')
        }
        const request = this.teamForm.id
          ? api.editTeam(Object.assign({id: this.teamForm.id}, payload))
          : api.createTeam(Object.assign({contest_id: this.contest.id}, payload))
        request.then(() => {
          this.resetTeamForm()
          this.loadTeams()
        }, () => {})
      },
      removeTeam (team) {
        if (!window.confirm(this.$t('m.Confirm_delete_team'))) {
          return
        }
        api.deleteTeam(team.id).then(() => {
          this.loadTeams()
        }, () => {})
      },
      addIPRange () {
        this.contest.allowed_ip_ranges.push({value: ''})
      },
      removeIPRange (range) {
        let index = this.contest.allowed_ip_ranges.indexOf(range)
        if (index !== -1) {
          this.contest.allowed_ip_ranges.splice(index, 1)
        }
      }
    },
    mounted () {
      api.getGroupList({offset: 0, limit: 500}).then(res => {
        this.groupOptions = res.data.data.results
      }).catch(() => {})
      if (this.$route.name === 'edit-contest') {
        this.title = 'm.Edit_Activity'
        this.disableRuleType = true
        api.getContest(this.$route.params.contestId).then(res => {
          let data = res.data.data
          let ranges = []
          for (let v of data.allowed_ip_ranges) {
            ranges.push({value: v})
          }
          if (ranges.length === 0) {
            ranges.push({value: ''})
          }
          data.allowed_ip_ranges = ranges
          data.participant_group_ids = data.participant_groups || []
          delete data.participant_groups
          this.contest = data
          this.loadTeams()
        }).catch(() => {
        })
      }
    }
  }
</script>
