import Vue from 'vue'
import router from './router'
import axios from 'axios'
import utils from '@/utils/utils'

Vue.prototype.$http = axios
axios.defaults.baseURL = '/api'
axios.defaults.xsrfHeaderName = 'X-CSRFToken'
axios.defaults.xsrfCookieName = 'csrftoken'

export default {
  // 登录
  resetTFA (id) {
    return ajax('admin/reset_tfa', 'post', {data: {id}})
  },
  getAuditEvents (offset, limit, filters) {
    return ajax('admin/audit_events', 'get', {params: Object.assign({offset, limit}, filters)})
  },
  login (username, password, tfaCode) {
    let data = {username, password}
    if (tfaCode) {
      data.tfa_code = tfaCode
    }
    return ajax('login', 'post', {data})
  },
  logout () {
    return ajax('logout', 'get')
  },
  getProfile () {
    return ajax('profile', 'get')
  },
  // 获取公告列表
  getAnnouncementList (offset, limit) {
    return ajax('admin/announcement', 'get', {
      params: {
        paging: true,
        offset,
        limit
      }
    })
  },
  // 删除公告
  deleteAnnouncement (id) {
    return ajax('admin/announcement', 'delete', {
      params: {
        id
      }
    })
  },
  // 修改公告
  updateAnnouncement (data) {
    return ajax('admin/announcement', 'put', {
      data
    })
  },
  // 添加公告
  createAnnouncement (data) {
    return ajax('admin/announcement', 'post', {
      data
    })
  },
  // 获取用户列表
  getUserList (offset, limit, keyword) {
    let params = {paging: true, offset, limit}
    if (keyword) {
      params.keyword = keyword
    }
    return ajax('admin/user', 'get', {
      params: params
    })
  },
  // 获取单个用户信息
  getUser (id) {
    return ajax('admin/user', 'get', {
      params: {
        id
      }
    })
  },
  // 编辑用户
  editUser (data) {
    return ajax('admin/user', 'put', {
      data
    })
  },
  deleteUsers (id) {
    return ajax('admin/user', 'delete', {
      params: {
        id
      }
    })
  },
  importUsers (users) {
    return ajax('admin/user', 'post', {
      data: {
        users
      }
    })
  },
  createUser (data) {
    return ajax('admin/create_user', 'post', {
      data
    })
  },
  getProfiles () {
    return ajax('admin/profiles', 'get')
  },
  generateUser (data) {
    return ajax('admin/generate_user', 'post', {
      data
    })
  },
  getLanguages () {
    return ajax('languages', 'get')
  },
  getSMTPConfig () {
    return ajax('admin/smtp', 'get')
  },
  createSMTPConfig (data) {
    return ajax('admin/smtp', 'post', {
      data
    })
  },
  editSMTPConfig (data) {
    return ajax('admin/smtp', 'put', {
      data
    })
  },
  testSMTPConfig (email) {
    return ajax('admin/smtp_test', 'post', {
      data: {
        email
      }
    })
  },
  getWebsiteConfig () {
    return ajax('admin/website', 'get')
  },
  editWebsiteConfig (data) {
    return ajax('admin/website', 'post', {
      data
    })
  },
  // Public website settings (name, footer, logos), read by the side menu and the favicon (task 0012)
  getPublicWebsite () {
    return ajax('website', 'get')
  },
  uploadBranding (kind, file) {
    const data = new window.FormData()
    data.append('kind', kind)
    data.append('image', file)
    return ajax('admin/branding', 'post', {data})
  },
  deleteBranding (kind) {
    return ajax('admin/branding', 'delete', {params: {kind}})
  },
  getJudgeServer () {
    return ajax('admin/judge_server', 'get')
  },
  deleteJudgeServer (hostname) {
    return ajax('admin/judge_server', 'delete', {
      params: {
        hostname: hostname
      }
    })
  },
  updateJudgeServer (data) {
    return ajax('admin/judge_server', 'put', {
      data
    })
  },
  getInvalidTestCaseList () {
    return ajax('admin/prune_test_case', 'get')
  },
  pruneTestCase (id) {
    return ajax('admin/prune_test_case', 'delete', {
      params: {
        id
      }
    })
  },
  createContest (data) {
    return ajax('admin/contest', 'post', {
      data
    })
  },
  getContest (id) {
    return ajax('admin/contest', 'get', {
      params: {
        id
      }
    })
  },
  editContest (data) {
    return ajax('admin/contest', 'put', {
      data
    })
  },
  getContestList (offset, limit, keyword) {
    let params = {paging: true, offset, limit}
    if (keyword) {
      params.keyword = keyword
    }
    return ajax('admin/contest', 'get', {
      params: params
    })
  },
  getContestAnnouncementList (contestID) {
    return ajax('admin/contest/announcement', 'get', {
      params: {
        contest_id: contestID
      }
    })
  },
  createContestAnnouncement (data) {
    return ajax('admin/contest/announcement', 'post', {
      data
    })
  },
  deleteContestAnnouncement (id) {
    return ajax('admin/contest/announcement', 'delete', {
      params: {
        id
      }
    })
  },
  updateContestAnnouncement (data) {
    return ajax('admin/contest/announcement', 'put', {
      data
    })
  },
  getProblemTagList (params) {
    return ajax('problem/tags', 'get', {
      params
    })
  },
  // Teams of a team-mode activity (roadmap OPS-2)
  getTeams (contestId) {
    return ajax('admin/team', 'get', {
      params: {
        contest_id: contestId
      }
    })
  },
  createTeam (data) {
    return ajax('admin/team', 'post', {
      data
    })
  },
  editTeam (data) {
    return ajax('admin/team', 'put', {
      data
    })
  },
  deleteTeam (id) {
    return ajax('admin/team', 'delete', {
      params: {
        id
      }
    })
  },
  // Close a student's sessions, e.g. to switch computers or team (roadmap OPS-3)
  resetActivitySession (contestId, username) {
    return ajax('admin/activity/reset_session', 'post', {
      data: {
        contest_id: contestId,
        username
      }
    })
  },
  // Submissions by IP for one activity (roadmap OPS-4)
  getActivityIpReport (contestId) {
    return ajax('admin/activity/ip_report', 'get', {
      params: {
        contest_id: contestId
      }
    })
  },
  printActivitySheets (contestId) {
    return ajax('admin/activity/print_sheets', 'post', {
      data: {
        contest_id: contestId
      }
    })
  },
  getGroupList (params) {
    return ajax('admin/group', 'get', {
      params
    })
  },
  getGroup (id) {
    return ajax('admin/group', 'get', {
      params: {
        id
      }
    })
  },
  createGroup (data) {
    return ajax('admin/group', 'post', {
      data
    })
  },
  editGroup (data) {
    return ajax('admin/group', 'put', {
      data
    })
  },
  addGroupMembers (data) {
    return ajax('admin/group/member', 'post', {
      data
    })
  },
  // Points per group (PTS-1/PTS-2): the professor's table, practice problems, students and redemptions
  getGroupPoints (groupId) {
    return ajax('admin/points/group', 'get', {params: {group_id: groupId}})
  },
  saveGroupPointRules (groupId, rules) {
    return ajax('admin/points/rules', 'post', {data: {group_id: groupId, rules}})
  },
  addGroupPractice (groupId, problemId, pointsOverride) {
    return ajax('admin/points/practice', 'post', {data: {group_id: groupId, problem_id: problemId, points_override: pointsOverride}})
  },
  removeGroupPractice (groupId, problemId) {
    return ajax('admin/points/practice', 'delete', {params: {group_id: groupId, problem_id: problemId}})
  },
  redeemPoints (groupId, username, amount, note) {
    return ajax('admin/points/redeem', 'post', {data: {group_id: groupId, username, amount, note}})
  },
  getPointsLedger (params) {
    return ajax('admin/points/ledger', 'get', {params})
  },
  removeGroupMember (groupId, userId) {
    return ajax('admin/group/member', 'delete', {
      params: {
        group_id: groupId,
        user_id: userId
      }
    })
  },
  getGroupSubmissions (params) {
    params = utils.filterEmptyValue(params)
    return ajax('admin/group/submissions', 'get', {
      params
    })
  },
  copyProblemToBank (data) {
    return ajax('admin/problem/copy_to_bank', 'post', {
      data
    })
  },
  compileSPJ (data) {
    return ajax('admin/compile_spj', 'post', {
      data
    })
  },
  createProblem (data) {
    return ajax('admin/problem', 'post', {
      data
    })
  },
  editProblem (data) {
    return ajax('admin/problem', 'put', {
      data
    })
  },
  deleteProblem (id) {
    return ajax('admin/problem', 'delete', {
      params: {
        id
      }
    })
  },
  getProblem (id) {
    return ajax('admin/problem', 'get', {
      params: {
        id
      }
    })
  },
  getProblemList (params) {
    params = utils.filterEmptyValue(params)
    return ajax('admin/problem', 'get', {
      params
    })
  },
  getContestProblemList (params) {
    params = utils.filterEmptyValue(params)
    return ajax('admin/contest/problem', 'get', {
      params
    })
  },
  getContestProblem (id) {
    return ajax('admin/contest/problem', 'get', {
      params: {
        id
      }
    })
  },
  createContestProblem (data) {
    return ajax('admin/contest/problem', 'post', {
      data
    })
  },
  editContestProblem (data) {
    return ajax('admin/contest/problem', 'put', {
      data
    })
  },
  deleteContestProblem (id) {
    return ajax('admin/contest/problem', 'delete', {
      params: {
        id
      }
    })
  },
  makeContestProblemPublic (data) {
    return ajax('admin/contest_problem/make_public', 'post', {
      data
    })
  },
  addProblemFromPublic (data) {
    return ajax('admin/contest/add_problem_from_public', 'post', {
      data
    })
  },
  getReleaseNotes () {
    return ajax('admin/versions', 'get')
  },
  getDashboardInfo () {
    return ajax('admin/dashboard_info', 'get')
  },
  getSessions () {
    return ajax('sessions', 'get')
  },
  exportProblems (data) {
    return ajax('export_problem', 'post', {
      data
    })
  }
}

/**
 * @param url
 * @param method get|post|put|delete...
 * @param params like queryString. if a url is index?a=1&b=2, params = {a: '1', b: '2'}
 * @param data post data, use for method put|post
 * @returns {Promise}
 */
function ajax (url, method, options) {
  if (options !== undefined) {
    var {params = {}, data = {}} = options
  } else {
    params = data = {}
  }
  return new Promise((resolve, reject) => {
    axios({
      url,
      method,
      params,
      data
    }).then(res => {
      // API正常返回(status=20x), 是否错误通过有无error判断
      if (res.data.error !== null) {
        Vue.prototype.$error(res.data.data)
        reject(res)
        // // 若后端返回为登录，则为session失效，应退出当前登录用户
        if (res.data.error === 'tfa-setup-required') {
          // 2FA is set up from the oj site (Settings > Security), then the admin panel opens
          window.location.href = '/setting/security'
        } else if (res.data.data.startsWith('Please login')) {
          router.push({name: 'login'})
        }
      } else {
        resolve(res)
        if (method !== 'get') {
          Vue.prototype.$success('Succeeded')
        }
      }
    }, res => {
      // API请求异常，一般为Server error 或 network error
      reject(res)
      Vue.prototype.$error(res.data.data)
    })
  })
}
