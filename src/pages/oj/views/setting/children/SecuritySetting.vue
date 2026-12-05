<template>
  <div class="setting-main">
    <p class="section-title">{{$t('m.Sessions')}}</p>
    <div class="flex-container setting-content">
      <template v-for="session in sessions">
        <Card :padding="20" class="flex-child">
          <span slot="title" style="line-height: 20px">{{session.ip}}</span>
          <div slot="extra">
            <Tag v-if="session.current_session" color="green">Current</Tag>
            <Button v-else
                    type="warning"
                    size="small"
                    @click="deleteSession(session.session_key)">Revoke
            </Button>
          </div>
          <Form :label-width="100">
            <FormItem label="OS :" class="item">
              {{session.user_agent | platform}}
            </FormItem>
            <FormItem label="Browser :" class="item">
              {{session.user_agent | browser}}
            </FormItem>
            <FormItem label="Last Activity :" class="item">
              {{session.last_activity | localtime }}
            </FormItem>
          </Form>
        </Card>
      </template>
    </div>

    <p class="section-title">{{$t('m.Two_Factor_Authentication')}}</p>
    <div class="mini-container setting-content">
      <Form>
        <!-- 2FA is mandatory for every profile (OnlineJudge/account/tfa.py), so it cannot be turned off here -->
        <Alert v-if="recoveryCodes.length"
               type="warning"
               class="notice">
          <b>{{$t('m.TFA_Recovery_Codes')}}</b>
          <p>{{$t('m.TFA_Recovery_Codes_Notice')}}</p>
          <pre class="recovery-codes">{{recoveryCodes.join('\n')}}</pre>
        </Alert>
        <Alert v-if="TFAOpened"
               type="success"
               class="notice"
               showIcon>{{$t('m.TFA_Enabled')}}
        </Alert>
        <template v-else>
          <Alert type="warning" class="notice" showIcon>{{$t('m.TFA_Mandatory')}}</Alert>
          <FormItem>
            <div class="oj-relative">
              <img :src="qrcodeSrc" id="qr-img">
              <Spin size="large" fix v-if="loadingQRcode"></Spin>
            </div>
          </FormItem>
          <p v-if="secret">{{$t('m.TFA_Scan_Or_Enter')}} <code class="tfa-secret">{{secret}}</code></p>
          <template v-if="!loadingQRcode">
            <FormItem style="width: 250px">
              <Input v-model="formTwoFactor.code" :placeholder="$t('m.TFA_Enter_App_Code')"/>
            </FormItem>
            <Button type="primary"
                    :loading="loadingBtn"
                    @click="openTFA">{{$t('m.TFA_Enable')}}
            </Button>
          </template>
        </template>
      </Form>
    </div>
  </div>
</template>

<script>
  import api from '@oj/api'
  import {mapGetters, mapActions} from 'vuex'
  import browserDetector from 'browser-detect'

  const browsers = {}
  const loadBrowser = (userAgent) => {
    let browser = {}
    if (userAgent in Object.keys(browsers)) {
      browser = browsers[userAgent]
    } else {
      browser = browserDetector(userAgent)
      browsers[userAgent] = browser
    }
    return browser
  }

  export default {
    data () {
      return {
        qrcodeSrc: '',
        secret: '',
        recoveryCodes: [],
        loadingQRcode: false,
        loadingBtn: false,
        formTwoFactor: {
          code: ''
        },
        sessions: []
      }
    },
    mounted () {
      this.getSessions()
      if (!this.TFAOpened) {
        this.getAuthImg()
      }
    },
    methods: {
      ...mapActions(['getProfile']),
      getAuthImg () {
        this.loadingQRcode = true
        api.twoFactorAuth('get').then(res => {
          this.loadingQRcode = false
          this.qrcodeSrc = res.data.data.qrcode
          this.secret = res.data.data.secret
        }, _ => {
          this.loadingQRcode = false
        })
      },
      getSessions () {
        api.getSessions().then(res => {
          let data = res.data.data
          // 将当前session放到第一个
          let sessions = data.filter(session => {
            return session.current_session
          })
          data.forEach(session => {
            if (!session.current_session) {
              sessions.push(session)
            }
          })
          this.sessions = sessions
        })
      },
      deleteSession (sessionKey) {
        this.$Modal.confirm({
          title: 'Confirm',
          content: 'Are you sure to revoke the session?',
          onOk: () => {
            api.deleteSession(sessionKey).then(res => {
              this.getSessions()
            }, _ => {
            })
          }
        })
      },
      openTFA () {
        this.loadingBtn = true
        api.twoFactorAuth('post', this.formTwoFactor).then(res => {
          this.loadingBtn = false
          this.formTwoFactor.code = ''
          // Shown once: the backend only keeps their hashes
          this.recoveryCodes = res.data.data.recovery_codes || []
          this.getProfile()
        }, _ => {
          this.formTwoFactor.code = ''
          this.loadingBtn = false
        })
      }
    },
    computed: {
      ...mapGetters(['user']),
      TFAOpened () {
        return this.user && this.user.two_factor_auth
      }
    },
    filters: {
      browser (value) {
        let b = loadBrowser(value)
        if (b.name && b.version) {
          return b.name + ' ' + b.version
        } else {
          return 'Unknown'
        }
      },
      platform (value) {
        let b = loadBrowser(value)
        return b.os ? b.os : 'Unknown'
      }
    }
  }
</script>

<style lang="less" scoped>
  .notice {
    font-size: 16px;
    margin-bottom: 20px;
    display: inline-block;
  }

  .recovery-codes {
    font-family: monospace;
    font-size: 16px;
    line-height: 1.6;
    margin-top: 8px;
  }

  .tfa-secret {
    font-family: monospace;
    font-size: 15px;
    word-break: break-all;
  }

  .oj-relative {
    width: 150px;
    #qr-img {
      width: 300px;
      margin: -10px 0 -30px -20px;
    }
  }

  .flex-container {
    flex-flow: row wrap;
    justify-content: flex-start;
    .flex-child {
      flex: 1 0;
      max-width: 350px;
      margin-right: 30px;
      margin-bottom: 30px;
      .item {
        margin-bottom: 0;
      }
    }
  }
</style>
