<template>
  <el-menu class="vertical_menu"
           :router="true" :default-active="currentPath">
    <div class="logo">
      <!-- The logo uploaded in System Config > Branding (task 0012), else the default rocket -->
      <img v-if="logo" :src="logo" :alt="website.website_name" class="brand-logo"/>
      <img v-else src="../../../assets/logo.svg" alt="oj admin"/>
      <div v-if="website.website_name" class="brand-name">{{website.website_name}}</div>
    </div>
    <el-menu-item index="/"><i class="el-icon-fa-dashboard"></i>{{$t('m.Dashboard')}}</el-menu-item>
    <el-submenu v-if="isSuperAdmin" index="general">
      <template slot="title"><i class="el-icon-menu"></i>{{$t('m.General')}}</template>
      <el-menu-item index="/user">{{$t('m.User')}}</el-menu-item>
      <el-menu-item index="/announcement">{{$t('m.Announcement')}}</el-menu-item>
      <el-menu-item index="/conf">{{$t('m.System_Config')}}</el-menu-item>
      <el-menu-item index="/judge-server">{{$t('m.Judge_Server')}}</el-menu-item>
      <el-menu-item index="/prune-test-case">{{$t('m.Prune_Test_Case')}}</el-menu-item>
      <el-menu-item index="/audit">{{$t('m.Audit_Log')}}</el-menu-item>
    </el-submenu>
    <el-submenu index="problem" v-if="hasProblemPermission">
      <template slot="title"><i class="el-icon-fa-bars"></i>{{$t('m.Problem')}}</template>
      <el-menu-item index="/problems">{{$t('m.Problem_List')}}</el-menu-item>
      <el-menu-item index="/problem/create">{{$t('m.Create_Problem')}}</el-menu-item>
      <el-menu-item index="/problem/batch_ops">{{$t('m.Export_Import_Problem')}}</el-menu-item>
      <el-menu-item index="/group">{{$t('m.Groups')}}</el-menu-item>
    </el-submenu>
    <el-submenu index="contest">
      <template slot="title"><i class="el-icon-fa-trophy"></i>{{$t('m.Contest')}}</template>
      <el-menu-item index="/contest">{{$t('m.Contest_List')}}</el-menu-item>
      <el-menu-item index="/contest/create">{{$t('m.Create_Contest')}}</el-menu-item>
    </el-submenu>
  </el-menu>
</template>

<script>
  import {mapGetters} from 'vuex'
  import api from '../api'
  import { logoFor, applyFavicon } from '@/utils/branding'

  export default {
    name: 'SideMenu',
    data () {
      return {
        currentPath: '',
        website: {}
      }
    },
    mounted () {
      this.currentPath = this.$route.path
      api.getPublicWebsite().then(res => {
        this.website = res.data.data
        applyFavicon(this.website.brand_favicon)
        if (this.website.website_name_shortcut) {
          document.title = this.website.website_name_shortcut + ' | Admin'
        }
      }).catch(() => {
      })
    },
    computed: {
      ...mapGetters(['user', 'isSuperAdmin', 'hasProblemPermission', 'theme']),
      logo () {
        return logoFor(this.website, this.theme)
      }
    }
  }
</script>

<style scoped lang="less">
  .vertical_menu {
    overflow: auto;
    width: 270px;
    height: 100%;
    position: fixed !important;
    z-index: 100;
    top: 0;
    bottom: 0;
    left: 0;
    .logo {
      margin: 20px 0;
      text-align: center;
      img {
        background-color: #fff;
        border-radius: 50%;
        border: 3px solid #fff;
        width: 75px;
        height: 75px;
      }
      // An uploaded logo is a wide image: no circle, width follows the logo
      img.brand-logo {
        background: none;
        border: none;
        border-radius: 0;
        width: auto;
        height: auto;
        max-width: 180px;
        max-height: 75px;
        object-fit: contain;
      }
      .brand-name {
        margin-top: 8px;
        color: var(--text-primary);
        font-size: 14px;
      }
    }
  }
</style>
