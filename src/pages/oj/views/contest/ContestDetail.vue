<template>
  <div class="flex-container">
    <div id="contest-main">
      <!--children-->
      <transition name="fadeInUp">
        <router-view></router-view>
      </transition>
      <!--children end-->
      <div class="flex-container" v-if="route_name === 'contest-details'">
        <template>
          <div id="contest-desc">
            <Panel v-if="clarificationsOpen" :padding="20" shadow>
              <div slot="title">
                {{$t('m.Clarifications')}}
              </div>
              <div slot="extra">
                <Button size="small" @click="closeClarifications">{{$t('m.Back_to_overview')}}</Button>
              </div>
              <!-- Students: ask here, then see their own questions and their status -->
              <template v-if="!isAdminClarification">
                <div class="clarification-section">
                  <h4>{{$t('m.Ask_a_question')}}</h4>
                  <div class="clarification-form">
                    <Input v-model="clarificationQuestion" type="textarea" :rows="2" :maxlength="1000"
                           :placeholder="$t('m.Clarification_placeholder')"/>
                    <Button type="info" :loading="clarificationSending" :disabled="!clarificationQuestion.trim()"
                            @click="askClarification">{{$t('m.Ask_clarification')}}</Button>
                  </div>
                </div>
                <div class="clarification-section">
                  <h4>{{$t('m.My_questions')}}</h4>
                  <div v-for="item in clarificationItems" :key="item.id" class="clarification-item">
                    <p class="clarification-question">
                      <span v-if="item.answered && !item.read" class="unread-dot"></span>
                      <b>{{$t('m.Your_question')}}</b>
                      <Tag :color="item.answered ? 'blue' : 'default'">{{item.answered ? $t('m.Answered') : $t('m.Pending')}}</Tag>
                    </p>
                    <p class="clarification-text">{{item.question}}</p>
                    <p v-if="item.answered" class="clarification-answer">{{item.answer}}</p>
                    <p v-else class="clarification-meta">{{$t('m.Waiting_answer')}}</p>
                    <Button v-if="item.answered && !item.read" size="small" @click="markRead(item)">
                      {{$t('m.Mark_as_read')}}
                    </Button>
                  </div>
                  <p v-if="!clarificationItems.length" class="clarification-meta">{{$t('m.No_clarifications')}}</p>
                </div>
              </template>
              <!-- Admins and professors: the list of questions received, each with its answer -->
              <template v-else>
                <div class="clarification-section">
                  <h4>{{$t('m.Questions_received')}}</h4>
                  <div v-for="item in clarificationItems" :key="item.id" class="clarification-item">
                    <p class="clarification-question">
                      <span v-if="!item.read" class="unread-dot"></span>
                      <b>{{item.author}}</b>
                      <Tag :color="item.answered ? 'blue' : 'default'">{{item.answered ? $t('m.Answered') : $t('m.Pending')}}</Tag>
                    </p>
                    <p class="clarification-text">{{item.question}}</p>
                    <div class="clarification-form">
                      <Input v-model="item.draft" type="textarea" :rows="2" :maxlength="2000"
                             :placeholder="$t('m.Clarification_answer_placeholder')"/>
                      <Button type="info" size="small" @click="answerClarification(item)">
                        {{item.answered ? $t('m.Update_answer') : $t('m.Send_answer')}}
                      </Button>
                      <Button v-if="!item.read" size="small" @click="markRead(item)">{{$t('m.Mark_as_read')}}</Button>
                    </div>
                  </div>
                  <p v-if="!clarificationItems.length" class="clarification-meta">{{$t('m.No_clarifications')}}</p>
                </div>
              </template>
            </Panel>
            <Panel v-show="!clarificationsOpen" :padding="20" shadow>
              <div slot="title">
                {{contest.title}}
              </div>
              <div slot="extra">
                <Tag type="dot" :color="countdownColor">
                  <span id="countdown">{{countdown}}</span>
                </Tag>
              </div>
              <div v-html="contest.description" class="markdown-body"></div>
              <p v-if="contest.team_mode" class="contest-team">
                <span v-if="myTeam">{{$t('m.Your_team')}}: <b>{{myTeam.name}}</b>
                  ({{myTeam.members.map(m => m.username).join(', ')}})</span>
                <span v-else-if="teamLoaded">{{$t('m.No_team_yet')}}</span>
              </p>
              <div v-if="passwordFormVisible" class="contest-password">
                <Input v-model="contestPassword" type="password"
                       :placeholder="contestNeedsAccessCode ? $t('m.Access_code') : 'contest password'"
                       class="contest-password-input"
                       @on-enter="checkPassword"/>
                <Button type="info" @click="checkPassword">Enter</Button>
              </div>
              <div v-if="examCodeIndex" class="contest-password">
                <span>{{$t('m.Result_code_prompt')}} {{examCodeIndex}}</span>
                <Input v-model="examCode" class="contest-password-input" @on-enter="checkExamCode"/>
                <Button type="info" @click="checkExamCode">Enter</Button>
              </div>
            </Panel>
            <Table v-show="!clarificationsOpen" :columns="columns" :data="contest_table" disabled-hover
                   style="margin-bottom: 40px;"></Table>
          </div>
        </template>
      </div>

    </div>
    <div v-show="showMenu" id="contest-menu">
      <VerticalMenu @on-click="handleRoute">
        <VerticalMenu-item :active="route_name === 'contest-details' && !clarificationsOpen"
                           :route="{name: 'contest-details', params: {contestID: contestID}}">
          <Icon type="home"></Icon>
          {{$t('m.Overview')}}
        </VerticalMenu-item>

        <VerticalMenu-item :disabled="contestMenuDisabled"
                           :active="route_name === 'contest-announcement-list'"
                           :route="{name: 'contest-announcement-list', params: {contestID: contestID}}">
          <Icon type="chatbubble-working"></Icon>
          {{$t('m.Announcements')}}
          <Badge v-if="unreadAnnouncements" dot class="menu-dot"></Badge>
        </VerticalMenu-item>

        <VerticalMenu-item :disabled="contestMenuDisabled"
                           :active="route_name.indexOf('contest-problem') === 0"
                           :route="{name: 'contest-problem-list', params: {contestID: contestID}}">
          <Icon type="ios-photos"></Icon>
          {{$t('m.Problems')}}
        </VerticalMenu-item>

        <VerticalMenu-item :disabled="contestMenuDisabled" :active="clarificationsOpen"
                           route="clarifications">
          <Icon type="chatbubble-working"></Icon>
          {{$t('m.Clarifications')}}
          <Badge v-if="unreadClarifications" dot class="menu-dot"></Badge>
        </VerticalMenu-item>

        <VerticalMenu-item v-if="OIContestRealTimePermission"
                           :disabled="contestMenuDisabled"
                           :active="route_name === 'contest-submission-list'"
                           :route="{name: 'contest-submission-list'}">
          <Icon type="navicon-round"></Icon>
          {{$t('m.Submissions')}}
        </VerticalMenu-item>

        <VerticalMenu-item v-if="showRanking"
                           :disabled="contestMenuDisabled"
                           :active="route_name === 'contest-rank'"
                           :route="{name: 'contest-rank', params: {contestID: contestID}}">
          <Icon type="stats-bars"></Icon>
          {{$t('m.Rankings')}}
        </VerticalMenu-item>

        <VerticalMenu-item v-if="showAdminHelper"
                           :active="route_name === 'acm-helper'"
                           :route="{name: 'acm-helper', params: {contestID: contestID}}">
          <Icon type="ios-paw"></Icon>
          {{$t('m.Admin_Helper')}}
        </VerticalMenu-item>
      </VerticalMenu>
    </div>
    <!-- A student received an answer: it stays until they close it -->
    <Modal :value="!!answerPopup" :closable="false" :mask-closable="false" class-name="answer-popup"
           :title="$t('m.You_received_an_answer')">
      <div v-if="answerPopup">
        <p class="clarification-question"><b>{{$t('m.Your_question')}}</b></p>
        <p class="clarification-text">{{answerPopup.question}}</p>
        <p class="clarification-question"><b>{{$t('m.Answer')}}</b></p>
        <p class="clarification-answer">{{answerPopup.answer}}</p>
      </div>
      <div slot="footer">
        <Button type="primary" @click="closeAnswerPopup">{{$t('m.Close')}}</Button>
      </div>
    </Modal>
  </div>
</template>

<script>
  import moment from 'moment'
  import api from '@oj/api'
  import { mapState, mapGetters, mapActions } from 'vuex'
  import { types } from '@/store'
  import { CONTEST_STATUS_REVERSE, CONTEST_STATUS } from '@/utils/constants'
  import time from '@/utils/time'

  export default {
    name: 'ContestDetail',
    components: {},
    data () {
      return {
        CONTEST_STATUS: CONTEST_STATUS,
        route_name: '',
        btnLoading: false,
        contestID: '',
        contestPassword: '',
        examCodeIndex: 0,
        examCode: '',
        myTeam: null,
        teamLoaded: false,
        clarificationsOpen: false,
        clarificationItems: [],
        clarificationQuestion: '',
        clarificationSending: false,
        isAdminClarification: false,
        clarSince: 0,
        clarTimer: null,
        // Answer the student has not closed yet (popup), and the answers already closed
        answerPopup: null,
        popupSeenIds: [],
        unreadAnnouncements: 0,
        columns: [
          {
            title: this.$i18n.t('m.StartAt'),
            render: (h, params) => {
              return h('span', time.utcToLocal(params.row.start_time))
            }
          },
          {
            title: this.$i18n.t('m.EndAt'),
            render: (h, params) => {
              return h('span', time.utcToLocal(params.row.end_time))
            }
          },
          {
            title: this.$i18n.t('m.ContestType'),
            render: (h, params) => {
              return h('span', this.$i18n.t('m.' + params.row.contest_type ? params.row.contest_type.replace(' ', '_') : ''))
            }
          },
          {
            title: this.$i18n.t('m.Rule'),
            render: (h, params) => {
              return h('span', this.$i18n.t('m.' + params.row.rule_type))
            }
          },
          {
            title: this.$i18n.t('m.Creator'),
            render: (h, data) => {
              return h('span', data.row.created_by.username)
            }
          }
        ]
      }
    },
    mounted () {
      window.addEventListener('exam-code-required', this.onExamCodeRequired)
      this.contestID = this.$route.params.contestID
      this.route_name = this.$route.name
      this.$store.dispatch('getContest').then(res => {
        this.changeDomTitle({title: res.data.data.title})
        let data = res.data.data
        this.loadTeam(data)
        this.startClarifications()
        let endTime = moment(data.end_time)
        if (endTime.isAfter(moment(data.now))) {
          this.timer = setInterval(() => {
            this.$store.commit(types.NOW_ADD_1S)
          }, 1000)
        }
      })
    },
    methods: {
      ...mapActions(['changeDomTitle']),
      loadTeam (data) {
        if (!data.team_mode) {
          return
        }
        api.getMyTeam(this.contestID).then(res => {
          this.myTeam = res.data.data
          this.teamLoaded = true
        }, () => {
          this.teamLoaded = true
        })
      },
      startClarifications () {
        if (!this.$store.getters.isAuthenticated) {
          return
        }
        this.poll()
        this.clarTimer = setInterval(this.poll, 20000)
      },
      poll () {
        this.loadClarifications()
        this.loadAnnouncementUnread()
      },
      loadAnnouncementUnread () {
        api.getAnnouncementUnread(this.contestID).then(res => {
          this.unreadAnnouncements = res.data.data.unread
        }, () => {})
      },
      // Polling (no websockets): only the rows changed since the last answer come back
      loadClarifications () {
        api.getClarifications(this.contestID, this.clarSince).then(res => {
          const data = res.data.data
          this.isAdminClarification = data.is_admin
          this.clarSince = data.server_time
          data.results.forEach(item => this.mergeClarification(item))
          this.checkAnswerPopup()
        }, () => {
          // Not allowed to see this activity any more: stop asking
          clearInterval(this.clarTimer)
        })
      },
      // Keeps what the admin is typing when a polled row comes back
      mergeClarification (item) {
        const index = this.clarificationItems.findIndex(c => c.id === item.id)
        const previous = index >= 0 ? this.clarificationItems[index] : null
        const merged = Object.assign({}, item, {
          draft: previous ? previous.draft : (item.answer || '')
        })
        if (previous) {
          this.clarificationItems.splice(index, 1, merged)
        } else {
          this.clarificationItems.push(merged)
        }
      },
      askClarification () {
        const question = this.clarificationQuestion.trim()
        if (!question) {
          return
        }
        this.clarificationSending = true
        api.askClarification(this.contestID, question).then(res => {
          this.clarificationQuestion = ''
          this.clarificationSending = false
          this.mergeClarification(res.data.data)
        }, () => {
          this.clarificationSending = false
        })
      },
      answerClarification (item) {
        const answer = (item.draft || '').trim()
        if (!answer) {
          return
        }
        api.answerClarification(this.contestID, item.id, answer).then(res => {
          this.mergeClarification(res.data.data)
        }, () => {})
      },
      // Marks a question (admin) or an answer (student) as read; the red dot goes away
      markRead (item) {
        api.markClarificationRead(this.contestID, item.id).then(() => {
          item.read = true
        }, () => {})
      },
      // The popup: the next answer the student has not closed yet
      checkAnswerPopup () {
        if (this.answerPopup || this.isAdminClarification) {
          return
        }
        const next = this.clarificationItems.find(c => c.answered && !c.read && this.popupSeenIds.indexOf(c.id) < 0)
        if (next) {
          this.answerPopup = next
        }
      },
      closeAnswerPopup () {
        const item = this.answerPopup
        this.answerPopup = null
        this.popupSeenIds.push(item.id)
        this.markRead(item)
        this.checkAnswerPopup()
      },
      openClarifications () {
        this.clarificationsOpen = true
      },
      closeClarifications () {
        this.clarificationsOpen = false
      },
      onExamCodeRequired (event) {
        this.examCodeIndex = event.detail.index
      },
      checkExamCode () {
        if (this.examCode === '') {
          return
        }
        // The submission list reloads with the page once the code is accepted
        api.checkExamResultCode(this.contestID, this.examCode).then(() => {
          window.location.reload()
        }, () => {})
      },
      handleRoute (route) {
        if (route === 'clarifications') {
          this.openClarifications()
          if (this.route_name !== 'contest-details') {
            this.$router.push({name: 'contest-details', params: {contestID: this.contestID}})
          }
          return
        }
        this.clarificationsOpen = false
        this.$router.push(route)
      },
      checkPassword () {
        if (this.contestPassword === '') {
          this.$error('Password can\'t be empty')
          return
        }
        this.btnLoading = true
        let request = this.contestNeedsAccessCode
          ? api.checkContestAccessCode(this.contestID, this.contestPassword)
          : api.checkContestPassword(this.contestID, this.contestPassword)
        request.then((res) => {
          this.$success('Succeeded')
          this.$store.commit(types.CONTEST_ACCESS, {access: true})
          this.btnLoading = false
        }, (res) => {
          this.btnLoading = false
        })
      }
    },
    computed: {
      ...mapState({
        showMenu: state => state.contest.itemVisible.menu,
        contest: state => state.contest.contest,
        contest_table: state => [state.contest.contest],
        now: state => state.contest.now
      }),
      ...mapGetters(
        ['contestMenuDisabled', 'contestRuleType', 'contestStatus', 'countdown', 'isContestAdmin',
          'OIContestRealTimePermission', 'passwordFormVisible', 'contestNeedsAccessCode', 'contestHasScoreboard']
      ),
      countdownColor () {
        if (this.contestStatus) {
          return CONTEST_STATUS_REVERSE[this.contestStatus].color
        }
      },
      // Workshops and exams: only the activity's admins see the ranking (ROADMAP ACT-3)
      showRanking () {
        return this.isContestAdmin || (this.OIContestRealTimePermission && this.contestHasScoreboard)
      },
      showAdminHelper () {
        return this.isContestAdmin && this.contestRuleType === 'ACM'
      },
      // Admins: questions not read yet. Students: answers not read yet
      unreadClarifications () {
        if (this.isAdminClarification) {
          return this.clarificationItems.filter(c => !c.read).length
        }
        return this.clarificationItems.filter(c => c.answered && !c.read).length
      }
    },
    watch: {
      '$route' (newVal) {
        this.route_name = newVal.name
        this.contestID = newVal.params.contestID
        this.changeDomTitle({title: this.contest.title})
      }
    },
    beforeDestroy () {
      window.removeEventListener('exam-code-required', this.onExamCodeRequired)
      clearInterval(this.timer)
      clearInterval(this.clarTimer)
      this.$store.commit(types.CLEAR_CONTEST)
    }
  }
</script>

<style scoped lang="less">
  pre {
    display: inline-block;
  }

  #countdown {
    font-size: 16px;
  }

  .answer-popup {
    /deep/ .ivu-modal-header {
      background: var(--blue-primary);
      color: #fff;
      border-radius: 4px 4px 0 0;
    }
    /deep/ .ivu-modal-header-inner {
      color: #fff;
    }
  }

  .flex-container {
    #contest-main {
      flex: 1 1;
      width: 0;
      #contest-desc {
        flex: auto;
      }
    }
    #contest-menu {
      flex: none;
      width: 210px;
      margin-left: 20px;
    }
    .contest-password {
      margin-top: 20px;
      margin-bottom: -10px;
      &-input {
        width: 200px;
        margin-right: 10px;
      }
    }
    .contest-team {
      margin-top: 12px;
    }
    .menu-dot {
      margin-left: 8px;
    }
    .clarification-section {
      margin-bottom: 24px;
      h4 {
        margin-bottom: 10px;
      }
    }
    .unread-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 8px;
      border-radius: 50%;
      background: #ed4014;
      vertical-align: middle;
    }
    .clarification-form {
      margin-bottom: 12px;
      > * {
        margin-bottom: 8px;
      }
    }
    .clarification-item {
      border-top: 1px solid rgba(128, 128, 128, 0.3);
      padding: 12px 0;
    }
    .clarification-text,
    .clarification-answer {
      white-space: pre-wrap;
    }
    .clarification-meta {
      opacity: 0.7;
    }
  }
</style>
