<template>
  <div id="header">
    <Menu theme="light" mode="horizontal" @on-select="handleRoute" :active-name="activeMenu" class="oj-menu">
      <div class="logo">
        <!-- Logo of the active theme when the admin uploaded one (task 0012), else the name -->
        <img v-if="logo" :src="logo" :alt="website.website_name" class="brand-logo"/>
        <span v-else>{{website.website_name}}</span>
      </div>
      <Menu-item name="/">
        <Icon type="home"></Icon>
        {{$t('m.Home')}}
      </Menu-item>
      <Menu-item name="/problem">
        <Icon type="ios-keypad"></Icon>
        {{$t('m.NavProblems')}}
      </Menu-item>
      <Menu-item name="/contest">
        <Icon type="trophy"></Icon>
        {{$t('m.Activities')}}
      </Menu-item>
      <Menu-item name="/status">
        <Icon type="ios-pulse-strong"></Icon>
        {{$t('m.NavStatus')}}
      </Menu-item>
      <Menu-item name="/groups">
        <Icon type="ios-people"></Icon>
        {{$t('m.My_Groups')}}
      </Menu-item>
      <Submenu name="rank">
        <template slot="title">
          <Icon type="podium"></Icon>
          {{$t('m.Rank')}}
        </template>
        <Menu-item name="/acm-rank">
          {{$t('m.ACM_Rank')}}
        </Menu-item>
        <Menu-item name="/oi-rank">
          {{$t('m.OI_Rank')}}
        </Menu-item>
      </Submenu>
      <Submenu name="about">
        <template slot="title">
          <Icon type="information-circled"></Icon>
          {{$t('m.About')}}
        </template>
        <Menu-item name="/about">
          {{$t('m.Judger')}}
        </Menu-item>
        <Menu-item name="/FAQ">
          {{$t('m.FAQ')}}
        </Menu-item>
      </Submenu>
      <div class="user-area">
        <Dropdown class="lang-menu" @on-click="changeLanguage" placement="bottom" trigger="click">
          <Button type="text" class="lang-menu-title">{{ currentLangShort }}
            <Icon type="arrow-down-b"></Icon>
          </Button>
          <Dropdown-menu slot="list">
            <Dropdown-item v-for="lang in langOptions"
                           :key="lang.value"
                           :name="lang.value"
                           :disabled="lang.value === $i18n.locale">{{ lang.short }}</Dropdown-item>
          </Dropdown-menu>
        </Dropdown>
        <template v-if="!isAuthenticated">
          <div class="btn-menu">
            <Button type="ghost"
                    ref="loginBtn"
                    shape="circle"
                    @click="handleBtnClick('login')">{{$t('m.Login')}}
            </Button>
            <Button v-if="website.allow_register"
                    type="ghost"
                    shape="circle"
                    @click="handleBtnClick('register')"
                    style="margin-left: 5px;">{{$t('m.Register')}}
            </Button>
          </div>
        </template>
        <template v-else>
          <Dropdown class="drop-menu" @on-click="handleRoute" placement="bottom" trigger="click">
            <Button type="text" class="drop-menu-title">{{ user.username }}
              <Icon type="arrow-down-b"></Icon>
            </Button>
            <Dropdown-menu slot="list">
              <Dropdown-item name="/user-home">{{$t('m.MyHome')}}</Dropdown-item>
              <Dropdown-item name="/status?myself=1">{{$t('m.MySubmissions')}}</Dropdown-item>
              <Dropdown-item name="/points">{{$t('m.Points_Menu', {balance: pointsBalance})}}</Dropdown-item>
              <Dropdown-item name="/setting/profile">{{$t('m.Settings')}}</Dropdown-item>
              <Dropdown-item v-if="isAdminRole" name="/admin">{{$t('m.Management')}}</Dropdown-item>
              <Dropdown-item divided name="/logout">{{$t('m.Logout')}}</Dropdown-item>
            </Dropdown-menu>
          </Dropdown>
        </template>
      </div>
    </Menu>
    <Modal v-model="modalVisible" :width="400">
      <div slot="header" class="modal-title">{{$t('m.Welcome_to')}} {{website.website_name_shortcut}}</div>
      <component :is="modalStatus.mode" v-if="modalVisible"></component>
      <div slot="footer" style="display: none"></div>
    </Modal>
  </div>
</template>

<script>
  import { mapGetters, mapActions } from 'vuex'
  import login from '@oj/views/user/Login'
  import register from '@oj/views/user/Register'
  import api from '@oj/api'
  import { types } from '@/store'
  import { languages, setLocale } from '@/i18n'
  import { logoFor } from '@/utils/branding'

  // Languages offered by the quick switcher, with the short label shown in the bar.
  const SHORT_LANG = {
    'en-US': 'en',
    'es-ES': 'es',
    'zh-CN': 'cn'
  }

  export default {
    components: {
      login,
      register
    },
    data () {
      return {
        pointsBalance: 0
      }
    },
    watch: {
      isAuthenticated (value) {
        if (value) this.loadPoints()
      },
      // The balance changes when a problem is solved: refresh it on each navigation
      '$route' () {
        if (this.isAuthenticated) this.loadPoints()
      }
    },
    mounted () {
      this.getProfile()
      if (this.isAuthenticated) this.loadPoints()
    },
    methods: {
      ...mapActions(['getProfile', 'changeModalStatus']),
      handleRoute (route) {
        if (route && route.indexOf('admin') < 0) {
          this.$router.push(route)
        } else {
          window.open('/admin/')
        }
      },
      changeLanguage (value) {
        if (!SHORT_LANG[value] || value === this.$i18n.locale) return
        setLocale(value)
        if (this.isAuthenticated) {
          api.updateProfile({language: value}).then(res => {
            this.$store.commit(types.CHANGE_PROFILE, {profile: res.data.data})
          })
        }
      },
      loadPoints () {
        // Total over the groups where the user is a student (each group has its own points)
        api.getPoints({limit: 1}).then(res => {
          this.pointsBalance = res.data.data.groups.reduce((sum, group) => sum + group.balance, 0)
        }).catch(() => {})
      },
      handleBtnClick (mode) {
        this.changeModalStatus({
          visible: true,
          mode: mode
        })
      }
    },
    computed: {
      ...mapGetters(['website', 'modalStatus', 'user', 'isAuthenticated', 'isAdminRole', 'theme']),
      logo () {
        return logoFor(this.website, this.theme)
      },
      // 跟随路由变化
      activeMenu () {
        return '/' + this.$route.path.split('/')[1]
      },
      langOptions () {
        return languages
          .filter(lang => SHORT_LANG[lang.value])
          .map(lang => ({value: lang.value, short: SHORT_LANG[lang.value]}))
      },
      currentLangShort () {
        return SHORT_LANG[this.$i18n.locale] || SHORT_LANG['en-US']
      },
      modalVisible: {
        get () {
          return this.modalStatus.visible
        },
        set (value) {
          this.changeModalStatus({visible: value})
        }
      }
    }
  }
</script>

<style lang="less" scoped>
  #header {
    min-width: 300px;
    position: fixed;
    top: 0;
    left: 0;
    height: auto;
    width: 100%;
    z-index: 1000;
    background-color: var(--bg-primary);
    box-shadow: 0 1px 5px 0 var(--shadow-light);
    transition: all 0.3s ease;
    
    .oj-menu {
      background: var(--bg-secondary);
    }

    .logo {
      margin-left: 2%;
      margin-right: 2%;
      color: var(--text-primary);
      font-size: 20px;
      float: left;
      line-height: 60px;
    }

    .brand-logo {
      display: block;
      height: 44px;
      max-width: 240px;
      margin-top: 8px;
      object-fit: contain;
    }

    .user-area {
      position: absolute;
      top: 0;
      right: 10px;
      height: 60px;
      display: flex;
      align-items: center;
    }

    .lang-menu {
      margin-right: 20px;

      &-title {
        font-size: 16px;
        color: var(--text-primary);
      }
    }

    .drop-menu {
      &-title {
        font-size: 18px;
      }
    }

    .btn-menu {
      font-size: 16px;
    }
  }

  .modal {
    &-title {
      font-size: 18px;
      font-weight: 600;
    }
  }
</style>
