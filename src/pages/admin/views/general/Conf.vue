<template>
  <div class="view">
    <Panel :title="$t('m.SMTP_Config')">
      <el-form label-position="left" label-width="70px" :model="smtp">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item :label="$t('m.Server')" required>
              <el-input v-model="smtp.server" placeholder="SMTP Server Address"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('m.Port')" required>
              <el-input type="number" v-model="smtp.port" placeholder="SMTP Server Port"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('m.Email')" required>
              <el-input v-model="smtp.email" placeholder="Account Used To Send Email"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="$t('m.Password')" label-width="90px" required>
              <el-input v-model="smtp.password" type="password" placeholder="SMTP Server Password"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="TLS">
              <el-switch
                v-model="smtp.tls">
              </el-switch>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <el-button type="primary" @click="saveSMTPConfig">Save</el-button>
      <el-button type="warning" @click="testSMTPConfig"
                 v-if="saved" :loading="loadingBtnTest">Send Test Email</el-button>
    </Panel>

    <Panel :title="$t('m.Website_Config')">
      <el-form label-position="left" label-width="100px" ref="form" :model="websiteConfig">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item :label="$t('m.Base_Url')" required>
              <el-input v-model="websiteConfig.website_base_url" placeholder="Website Base Url"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Name')" required>
              <el-input v-model="websiteConfig.website_name" placeholder="Website Name"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item :label="$t('m.Shortcut')" required>
              <el-input v-model="websiteConfig.website_name_shortcut" placeholder="Website Name Shortcut"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item :label="$t('m.Footer')" required>
              <el-input type="textarea" :autosize="{ minRows: 2, maxRows: 4}" v-model="websiteConfig.website_footer"
                        placeholder="Website Footer HTML"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-col :span="12">
              <el-form-item :label="$t('m.Allow_Register')" label-width="200px">
                <el-switch
                  v-model="websiteConfig.allow_register"
                  active-color="#13ce66"
                  inactive-color="#ff4949">
                </el-switch>
              </el-form-item>
            </el-col>
            <!-- "Submission list show all" removed: users only ever see their own
                 submissions (OnlineJudge/account/access.py); the backend ignores the option -->

          </el-col>
        </el-row>
      </el-form>
      <save @click.native="saveWebsiteConfig"></save>
    </Panel>

    <!-- Branding (task 0012): logos for both themes, favicon, and the "Powered by" line -->
    <Panel :title="$t('m.Branding')">
      <p class="brand-hint">{{ $t('m.Branding_hint') }}</p>
      <el-row :gutter="20">
        <el-col :span="8" v-for="item in brandItems" :key="item.kind">
          <div class="brand-box">
            <div class="brand-title">{{ $t(item.label) }}</div>
            <p class="brand-hint">{{ $t(item.hint) }}</p>
            <div class="brand-preview">
              <img v-if="websiteConfig[item.option]" :src="websiteConfig[item.option]" :alt="item.kind"/>
              <span v-else class="brand-none">{{ $t('m.No_image_uploaded') }}</span>
            </div>
            <el-upload action="" :auto-upload="false" :show-file-list="false"
                       accept="image/png,image/jpeg,image/webp"
                       :on-change="file => uploadBrand(item, file.raw)">
              <el-button size="small" type="primary" icon="el-icon-fa-upload">{{ $t('m.Upload_image') }}</el-button>
            </el-upload>
            <el-button v-if="websiteConfig[item.option]" size="small" @click="removeBrand(item)">
              {{ $t('m.Remove_image') }}
            </el-button>
          </div>
        </el-col>
      </el-row>
      <el-form label-position="left" label-width="auto" :model="websiteConfig" class="brand-switch">
        <el-form-item :label="$t('m.Powered_by_line')">
          <el-switch v-model="websiteConfig.brand_show_powered_by"></el-switch>
        </el-form-item>
      </el-form>
      <save @click.native="saveWebsiteConfig"></save>
    </Panel>
  </div>
</template>

<script>
  import api from '../../api.js'

  export default {
    name: 'Conf',
    data () {
      return {
        init: false,
        saved: false,
        loadingBtnTest: false,
        smtp: {
          server: 'smtp.example.com',
          port: 25,
          password: '',
          email: 'email@example.com',
          tls: true
        },
        websiteConfig: {},
        brandItems: [
          {kind: 'logo_light', option: 'brand_logo_light', label: 'm.Logo_light', hint: 'm.Logo_hint'},
          {kind: 'logo_dark', option: 'brand_logo_dark', label: 'm.Logo_dark', hint: 'm.Logo_hint'},
          {kind: 'favicon', option: 'brand_favicon', label: 'm.Favicon', hint: 'm.Favicon_hint'}
        ]
      }
    },
    mounted () {
      api.getSMTPConfig().then(res => {
        if (res.data.data) {
          this.smtp = res.data.data
        } else {
          this.init = true
          this.$warning('Please setup SMTP config at first')
        }
      })
      api.getWebsiteConfig().then(res => {
        this.websiteConfig = res.data.data
      }).catch(() => {
      })
    },
    methods: {
      saveSMTPConfig () {
        if (!this.init) {
          api.editSMTPConfig(this.smtp).then(() => {
            this.saved = true
          }, () => {
          })
        } else {
          api.createSMTPConfig(this.smtp).then(() => {
            this.saved = true
          }, () => {
          })
        }
      },
      testSMTPConfig () {
        this.$prompt('Please input your email', '', {
          inputPattern: /[\w!#$%&'*+/=?^_`{|}~-]+(?:\.[\w!#$%&'*+/=?^_`{|}~-]+)*@(?:[\w](?:[\w-]*[\w])?\.)+[\w](?:[\w-]*[\w])?/,
          inputErrorMessage: 'Error email format'
        }).then(({value}) => {
          this.loadingBtnTest = true
          api.testSMTPConfig(value).then(() => {
            this.loadingBtnTest = false
          }, () => {
            this.loadingBtnTest = false
          })
        }).catch(() => {
        })
      },
      saveWebsiteConfig () {
        api.editWebsiteConfig(this.websiteConfig).then(() => {
        }).catch(() => {
        })
      },
      uploadBrand (item, file) {
        api.uploadBranding(item.kind, file).then(res => {
          this.$set(this.websiteConfig, item.option, res.data.data.path)
          this.$success(this.$t('m.Branding_uploaded'))
        }).catch(() => {
        })
      },
      removeBrand (item) {
        api.deleteBranding(item.kind).then(() => {
          this.$set(this.websiteConfig, item.option, '')
          this.$success(this.$t('m.Branding_removed'))
        }).catch(() => {
        })
      }
    }
  }
</script>

<style lang="less" scoped>
  .brand-hint {
    color: #7a7a7a;
    font-size: 13px;
  }

  .brand-box {
    border: 1px solid #e4e7ed;
    border-radius: 4px;
    padding: 12px;
    margin-bottom: 16px;
  }

  .brand-title {
    font-weight: 600;
    margin-bottom: 6px;
  }

  .brand-preview {
    height: 90px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 10px 0;
    background: repeating-conic-gradient(#f4f4f4 0% 25%, #ffffff 0% 50%) 50% / 16px 16px;
    border-radius: 4px;
    overflow: hidden;

    img {
      max-height: 80px;
      max-width: 100%;
      object-fit: contain;
    }
  }

  .brand-none {
    color: #909399;
    font-size: 13px;
  }

  .brand-switch {
    margin-top: 8px;
  }
</style>

