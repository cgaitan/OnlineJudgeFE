<template>
  <el-form :model="ruleForm2" :rules="rules2" ref="ruleForm2" label-position="left" label-width="0px"
           class="demo-ruleForm login-container">
    <h3 class="title">{{$t('m.Welcome_to_Login')}}</h3>
    <el-form-item prop="account">
      <el-input type="text" v-model="ruleForm2.account" auto-complete="off" :placeholder="$t('m.username')" @keyup.enter.native="handleLogin"></el-input>
    </el-form-item>
    <el-form-item prop="password">
      <el-input type="password" v-model="ruleForm2.password" auto-complete="off" :placeholder="$t('m.password')" @keyup.enter.native="handleLogin"></el-input>
    </el-form-item>
    <!-- Shown when the backend answers "tfa_required": 2FA is mandatory for the admin panel -->
    <el-form-item v-if="tfaRequired">
      <el-input type="text" v-model="ruleForm2.tfaCode" auto-complete="off" :placeholder="$t('m.TFA_Code')" @keyup.enter.native="handleLogin"></el-input>
    </el-form-item>
    <el-form-item style="width:100%;">
      <el-button type="primary" style="width:100%;" @click.native.prevent="handleLogin" :loading="logining">{{$t('m.GO')}}
      </el-button>
    </el-form-item>
  </el-form>
</template>

<script>
  import api from '../../api'

  export default {
    data () {
      return {
        logining: false,
        tfaRequired: false,
        ruleForm2: {
          account: '',
          password: '',
          tfaCode: ''
        },
        rules2: {
          account: [
            {required: true, trigger: 'blur'}
          ],
          password: [
            {required: true, trigger: 'blur'}
          ]
        },
        checked: true
      }
    },
    methods: {
      handleLogin (ev) {
        this.$refs.ruleForm2.validate((valid) => {
          if (valid) {
            this.logining = true
            api.login(this.ruleForm2.account, this.ruleForm2.password, this.ruleForm2.tfaCode).then(data => {
              this.logining = false
              this.$router.push({name: 'dashboard'})
            }, err => {
              this.logining = false
              if (err && err.data && err.data.data === 'tfa_required') {
                this.tfaRequired = true
              }
            })
          } else {
            this.$error('Please check the error fields')
          }
        })
      }
    }
  }
</script>

<style lang="less" scoped>
  .login-container {
    /*box-shadow: 0 0px 8px 0 rgba(0, 0, 0, 0.06), 0 1px 0px 0 rgba(0, 0, 0, 0.02);*/
    -webkit-border-radius: 5px;
    border-radius: 5px;
    -moz-border-radius: 5px;
    background-clip: padding-box;
    margin: 180px auto;
    width: 350px;
    padding: 35px 35px 15px 35px;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    box-shadow: 0 0 25px var(--shadow-dark);
    .title {
      margin: 0px auto 40px auto;
      text-align: center;
      color: var(--text-primary);
    }
    .remember {
      margin: 0px 0px 35px 0px;
    }
  }
</style>
