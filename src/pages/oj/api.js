import Vue from 'vue'
import store from '@/store'
import axios from 'axios'

Vue.prototype.$http = axios
axios.defaults.baseURL = '/api'
axios.defaults.xsrfHeaderName = 'X-CSRFToken'
axios.defaults.xsrfCookieName = 'csrftoken'

export default {
  getWebsiteConf (params) {
    return ajax('website', 'get', {
      params
    })
  },
  getAnnouncementList (offset, limit) {
    let params = {
      offset: offset,
      limit: limit
    }
    return ajax('announcement', 'get', {
      params
    })
  },
  login (data) {
    return ajax('login', 'post', {
      data
    })
  },
  checkUsernameOrEmail (username, email) {
    return ajax('check_username_or_email', 'post', {
      data: {
        username,
        email
      }
    })
  },
  // 注册
  register (data) {
    return ajax('register', 'post', {
      data
    })
  },
  logout () {
    return ajax('logout', 'get')
  },
  getCaptcha () {
    return ajax('captcha', 'get')
  },
  getUserInfo (username = undefined) {
    return ajax('profile', 'get', {
      params: {
        username
      }
    })
  },
  updateProfile (profile) {
    return ajax('profile', 'put', {
      data: profile
    })
  },
  freshDisplayID (userID) {
    return ajax('profile/fresh_display_id', 'get', {
      params: {
        user_id: userID
      }
    })
  },
  twoFactorAuth (method, data) {
    return ajax('two_factor_auth', method, {
      data
    })
  },
  tfaRequiredCheck (username) {
    return ajax('tfa_required', 'post', {
      data: {
        username
      }
    })
  },
  getSessions () {
    return ajax('sessions', 'get')
  },
  deleteSession (sessionKey) {
    return ajax('sessions', 'delete', {
      params: {
        session_key: sessionKey
      }
    })
  },
  applyResetPassword (data) {
    return ajax('apply_reset_password', 'post', {
      data
    })
  },
  resetPassword (data) {
    return ajax('reset_password', 'post', {
      data
    })
  },
  changePassword (data) {
    return ajax('change_password', 'post', {
      data
    })
  },
  changeEmail (data) {
    return ajax('change_email', 'post', {
      data
    })
  },
  getLanguages () {
    return ajax('languages', 'get')
  },
  getProblemTagList () {
    return ajax('problem/tags', 'get')
  },
  getProblemList (offset, limit, searchParams) {
    let params = {
      paging: true,
      offset,
      limit
    }
    Object.keys(searchParams).forEach((element) => {
      if (searchParams[element]) {
        params[element] = searchParams[element]
      }
    })
    return ajax('problem', 'get', {
      params: params
    })
  },
  pickone () {
    return ajax('pickone', 'get')
  },
  getProblem (problemID) {
    return ajax('problem', 'get', {
      params: {
        problem_id: problemID
      }
    })
  },
  getContestList (offset, limit, searchParams) {
    let params = {
      offset,
      limit
    }
    if (searchParams !== undefined) {
      Object.keys(searchParams).forEach((element) => {
        if (searchParams[element]) {
          params[element] = searchParams[element]
        }
      })
    }
    return ajax('contests', 'get', {
      params
    })
  },
  getContest (id) {
    return ajax('contest', 'get', {
      params: {
        id
      }
    })
  },
  getContestAccess (contestID) {
    return ajax('contest/access', 'get', {
      params: {
        contest_id: contestID
      }
    })
  },
  checkContestPassword (contestID, password) {
    return ajax('contest/password', 'post', {
      data: {
        contest_id: contestID,
        password
      }
    })
  },
  // Exam access code from the printed sheet (ROADMAP ACT-6)
  checkContestAccessCode (contestID, code) {
    return ajax('contest/access_code', 'post', {
      data: {
        contest_id: contestID,
        code
      }
    })
  },
  // One of the 3 result codes of the exam sheet (ROADMAP ACT-6b)
  checkExamResultCode (contestID, code) {
    return ajax('contest/exam_code', 'post', {
      data: {
        contest_id: contestID,
        code
      }
    })
  },
  // Points (PTS-1/PTS-2): balances per group and the user's own history. params: offset, limit, group_id
  getPoints (params) {
    return ajax('points', 'get', {params})
  },
  // Hints of a practice problem: buyable test cases, prices, unlocked content
  getHints (problemID) {
    return ajax('points/hints', 'get', {params: {problem_id: problemID}})
  },
  // Buy one test case of a practice problem with the points of one group
  buyHint (problemID, groupID, inputName) {
    return ajax('points/hint', 'post', {data: {problem_id: problemID, group_id: groupID, input_name: inputName}})
  },
  // Clarifications (roadmap OPS-1). Polling: pass the server_time of the last call as since
  getClarifications (contestID, since) {
    return ajax('contest/clarifications', 'get', {
      params: {
        contest_id: contestID,
        since
      }
    })
  },
  // Students ask; nothing is public
  askClarification (contestID, question) {
    return ajax('contest/clarifications', 'post', {
      data: {
        contest_id: contestID,
        question
      }
    })
  },
  // Admins answer privately, to the student who asked
  answerClarification (contestID, id, answer) {
    return ajax('contest/clarification/answer', 'post', {
      data: {
        contest_id: contestID,
        id,
        answer
      }
    })
  },
  // Marks a question (admin) or an answer (student) as read
  markClarificationRead (contestID, id) {
    return ajax('contest/clarification/read', 'post', {
      data: {
        contest_id: contestID,
        id
      }
    })
  },
  // Announcements of an activity: read marks and the red dot count
  markAnnouncementRead (contestID, id) {
    return ajax('contest/announcement/read', 'post', {
      data: {
        contest_id: contestID,
        id
      }
    })
  },
  getAnnouncementUnread (contestID) {
    return ajax('contest/announcement/unread', 'get', {
      params: {
        contest_id: contestID
      }
    })
  },
  // The caller's own team in an activity, null when none (roadmap OPS-2)
  getMyTeam (contestID) {
    return ajax('team', 'get', {
      params: {
        contest_id: contestID
      }
    })
  },
  getContestAnnouncementList (contestId) {
    return ajax('contest/announcement', 'get', {
      params: {
        contest_id: contestId
      }
    })
  },
  getContestProblemList (contestId) {
    return ajax('contest/problem', 'get', {
      params: {
        contest_id: contestId
      }
    })
  },
  getContestProblem (problemID, contestID) {
    return ajax('contest/problem', 'get', {
      params: {
        contest_id: contestID,
        problem_id: problemID
      }
    })
  },
  submitCode (data) {
    return ajax('submission', 'post', {
      data
    })
  },
  getSubmissionList (offset, limit, params) {
    params.limit = limit
    params.offset = offset
    return ajax('submissions', 'get', {
      params
    })
  },
  getContestSubmissionList (offset, limit, params) {
    params.limit = limit
    params.offset = offset
    return ajax('contest_submissions', 'get', {
      params
    })
  },
  getSubmission (id) {
    return ajax('submission', 'get', {
      params: {
        id
      }
    })
  },
  submissionExists (problemID) {
    return ajax('submission_exists', 'get', {
      params: {
        problem_id: problemID
      }
    })
  },
  submissionRejudge (id) {
    return ajax('admin/submission/rejudge', 'get', {
      params: {
        id
      }
    })
  },
  updateSubmission (data) {
    return ajax('submission', 'put', {
      data
    })
  },
  getMyGroups () {
    return ajax('groups/mine', 'get')
  },
  // ranking of one group's students (the global ranking was removed, see .ai/tasks/0007-groups.md)
  getGroupRank (groupId, offset, limit, rule = 'ACM') {
    let params = {
      group_id: groupId,
      offset,
      limit,
      rule
    }
    return ajax('group/rank', 'get', {
      params
    })
  },
  getContestRank (params) {
    return ajax('contest_rank', 'get', {
      params
    })
  },
  getACMACInfo (params) {
    return ajax('admin/contest/acm_helper', 'get', {
      params
    })
  },
  updateACInfoCheckedStatus (data) {
    return ajax('admin/contest/acm_helper', 'put', {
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
// Error codes that the page explains in the user's language (roadmap OPS-3)
const SESSION_MESSAGES = {
  'session-busy': 'm.Session_busy_exam',
  'session-replaced': 'm.Session_closed_other_login'
}
let lastReplacedNotice = 0

function errorMessage (body) {
  const key = SESSION_MESSAGES[body.error]
  if (!key) {
    return body.data
  }
  // The "session closed" notice can come from several requests at once: show it once
  if (body.error === 'session-replaced') {
    if (Date.now() - lastReplacedNotice < 10000) {
      return ''
    }
    lastReplacedNotice = Date.now()
  }
  return Vue.prototype.$t(key)
}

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
        if (res.data.error === 'exam-code-required') {
          // Exam during the contest: ContestDetail asks for the result code named by index
          window.dispatchEvent(new window.CustomEvent('exam-code-required', {detail: {index: res.data.data.index}}))
          reject(res)
          return
        }
        const message = errorMessage(res.data)
        if (message) {
          Vue.prototype.$error(message)
        }
        reject(res)
        // 若后端返回为登录，则为session失效，应退出当前登录用户
        if (res.data.error === 'tfa-setup-required') {
          // Mandatory 2FA (OnlineJudge/account/tfa.py): send the user to set it up
          if (window.location.pathname !== '/setting/security') {
            window.location.href = '/setting/security'
          }
        } else if (res.data.error === 'session-replaced') {
          // Another login closed this session (OPS-3): ask to log in again
          store.dispatch('changeModalStatus', {'mode': 'login', 'visible': true})
        } else if (typeof res.data.data === 'string' && res.data.data.startsWith('Please login')) {
          // Also "Please login again with your two-factor code" (tfa-required)
          store.dispatch('changeModalStatus', {'mode': 'login', 'visible': true})
        }
      } else {
        resolve(res)
        // if (method !== 'get') {
        //   Vue.prototype.$success('Succeeded')
        // }
      }
    }, res => {
      // API请求异常，一般为Server error 或 network error
      reject(res)
      Vue.prototype.$error(res.data.data)
    })
  })
}
