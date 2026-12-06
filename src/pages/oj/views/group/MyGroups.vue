<template>
  <Row type="flex" justify="space-around">
    <Col :span="22">
    <Panel :padding="10">
      <div slot="title">{{$t('m.My_Groups')}}</div>
      <Table :data="groups" :columns="columns" :loading="loading" size="large"></Table>
      <p v-if="!loading && !groups.length" class="empty">{{$t('m.My_Groups_Empty')}}</p>
    </Panel>
    </Col>
  </Row>
</template>

<script>
  import api from '@oj/api'

  export default {
    name: 'my-groups',
    data () {
      return {
        loading: false,
        groups: [],
        columns: [
          {
            title: this.$i18n.t('m.My_Groups_Name'),
            key: 'name',
            align: 'center'
          },
          {
            title: this.$i18n.t('m.My_Groups_Term'),
            key: 'term',
            align: 'center',
            width: 140
          },
          {
            title: this.$i18n.t('m.My_Groups_Role'),
            align: 'center',
            width: 160,
            render: (h, params) => {
              let isProfessor = params.row.role === 'professor'
              return h('span', {}, isProfessor ? this.$i18n.t('m.Role_Professor') : this.$i18n.t('m.Role_Student'))
            }
          },
          {
            title: this.$i18n.t('m.My_Groups_Professors'),
            align: 'center',
            render: (h, params) => {
              return h('span', {}, params.row.professors.join(', '))
            }
          }
        ]
      }
    },
    mounted () {
      this.loading = true
      api.getMyGroups().then(res => {
        this.loading = false
        this.groups = res.data.data
      }).catch(() => {
        this.loading = false
      })
    }
  }
</script>

<style scoped lang="less">
  .empty {
    text-align: center;
    margin: 20px 0;
  }
</style>
