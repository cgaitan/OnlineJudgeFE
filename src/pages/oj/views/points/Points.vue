<template>
  <Row type="flex" justify="space-around">
    <Col :span="22">
    <Panel :padding="10">
      <div slot="title">{{$t('m.My_Points')}}</div>
      <div class="groups">
        <p v-for="group in groups" :key="group.id" class="group-balance">
          {{ group.name }} <span class="term">({{ group.term }})</span>:
          <strong>{{ group.balance }}</strong> {{$t('m.Points_Unit')}}
        </p>
        <p v-if="!loading && !groups.length" class="empty">{{$t('m.Points_No_Groups')}}</p>
      </div>
      <div class="filter">
        <Select v-model="groupId" clearable :placeholder="$t('m.Points_All_Groups')" style="width: 260px"
                @on-change="load">
          <Option v-for="group in groups" :key="group.id" :value="group.id">{{ group.name }}</Option>
        </Select>
      </div>
      <Table :data="rows" :columns="columns" :loading="loading" size="large"></Table>
      <p v-if="!loading && !rows.length" class="empty">{{$t('m.Points_Empty')}}</p>
    </Panel>
    </Col>
  </Row>
</template>

<script>
  import api from '@oj/api'
  import time from '@/utils/time'

  export default {
    name: 'points',
    data () {
      return {
        loading: false,
        groupId: null,
        groups: [],
        rows: [],
        columns: [
          {
            title: this.$i18n.t('m.Points_Date'),
            align: 'center',
            width: 180,
            render: (h, params) => {
              return h('span', {}, time.utcToLocal(params.row.create_time))
            }
          },
          {
            title: this.$i18n.t('m.Points_Group'),
            align: 'center',
            render: (h, params) => {
              let group = this.groups.find(g => g.id === params.row.group_id)
              return h('span', {}, group ? group.name : '-')
            }
          },
          {
            title: this.$i18n.t('m.Points_Amount'),
            key: 'amount',
            align: 'center',
            width: 110
          },
          {
            title: this.$i18n.t('m.Points_Reason'),
            align: 'center',
            render: (h, params) => {
              return h('span', {}, this.reasonLabel(params.row.reason))
            }
          },
          {
            title: this.$i18n.t('m.Points_Problem'),
            align: 'center',
            width: 120,
            render: (h, params) => {
              return h('span', {}, params.row.problem_id ? '#' + params.row.problem_id : '-')
            }
          },
          {
            title: this.$i18n.t('m.Points_Note'),
            align: 'center',
            render: (h, params) => {
              return h('span', {}, params.row.note || '')
            }
          }
        ]
      }
    },
    mounted () {
      this.load()
    },
    methods: {
      reasonLabel (reason) {
        let labels = {
          first_accepted: this.$i18n.t('m.Points_Reason_first_accepted'),
          test_case_unlock: this.$i18n.t('m.Points_Reason_test_case_unlock'),
          redemption: this.$i18n.t('m.Points_Reason_redemption')
        }
        return labels[reason] || reason
      },
      load () {
        this.loading = true
        let params = {offset: 0, limit: 100}
        if (this.groupId) params.group_id = this.groupId
        api.getPoints(params).then(res => {
          this.loading = false
          this.groups = res.data.data.groups
          this.rows = res.data.data.results
        }).catch(() => {
          this.loading = false
        })
      }
    }
  }
</script>

<style scoped lang="less">
  .group-balance {
    margin-bottom: 4px;
  }
  .term {
    color: var(--text-secondary, #888);
  }
  .filter {
    margin: 12px 0;
  }
  .empty {
    text-align: center;
    margin: 20px 0;
  }
</style>
