<template>
  <div class="hints" v-if="loaded">
    <p class="title">{{$t('m.Hints_Title')}}</p>
    <Card dis-hover>
      <p v-if="lockedByExam" class="notice">{{$t('m.Hints_Locked_Exam')}}</p>
      <p v-else-if="!cases.length" class="notice">{{$t('m.Hints_Empty')}}</p>
      <p v-else-if="!groups.length" class="notice">{{$t('m.Hints_No_Group')}}</p>
      <template v-else>
        <div class="pay-with">
          <span>{{$t('m.Hints_Pay_With')}}</span>
          <Select v-model="groupId" style="width: 260px">
            <Option v-for="group in groups" :key="group.id" :value="group.id">
              {{ group.name }} ({{ group.balance }} {{$t('m.Points_Unit')}})
            </Option>
          </Select>
        </div>
        <div v-for="item in cases" :key="item.input_name" class="case">
          <div class="case-head">
            <span>{{ item.input_name }}</span>
            <span class="price">{{ item.price }} {{$t('m.Points_Unit')}}</span>
            <Button v-if="!item.unlocked" size="small" type="primary" :loading="buying === item.input_name"
                    @click="buy(item)">{{$t('m.Hints_Buy')}}</Button>
            <span v-else class="bought">{{$t('m.Hints_Bought')}}</span>
          </div>
          <div v-if="item.unlocked" class="case-body">
            <p class="sub">{{$t('m.Hints_Input')}}</p>
            <pre>{{ item.input }}</pre>
            <p class="sub">{{$t('m.Hints_Output')}}</p>
            <pre>{{ item.output }}</pre>
            <p v-if="item.truncated" class="notice">{{$t('m.Hints_Truncated')}}</p>
          </div>
        </div>
      </template>
    </Card>
  </div>
</template>

<script>
  import api from '@oj/api'

  export default {
    name: 'hints',
    props: {
      problemId: {
        type: Number,
        required: true
      }
    },
    data () {
      return {
        loaded: false,
        lockedByExam: false,
        cases: [],
        groups: [],
        groupId: null,
        buying: ''
      }
    },
    watch: {
      problemId () {
        this.load()
      }
    },
    mounted () {
      this.load()
    },
    methods: {
      load () {
        api.getHints(this.problemId).then(res => {
          let data = res.data.data
          this.cases = data.cases
          this.groups = data.groups
          this.lockedByExam = data.locked_by_exam
          if (!this.groups.find(g => g.id === this.groupId)) {
            this.groupId = this.groups.length ? this.groups[0].id : null
          }
          this.loaded = true
        }).catch(() => {
          this.loaded = true
        })
      },
      buy (item) {
        if (!this.groupId) return
        this.buying = item.input_name
        api.buyHint(this.problemId, this.groupId, item.input_name).then(() => {
          this.buying = ''
          this.load()
        }).catch(() => {
          this.buying = ''
        })
      }
    }
  }
</script>

<style scoped lang="less">
  .pay-with {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }
  .case {
    border-top: 1px solid var(--border-color, #e5e5e5);
    padding: 10px 0;
  }
  .case-head {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .price {
    color: var(--text-secondary, #888);
  }
  .bought {
    color: #19be6b;
  }
  .case-body pre {
    white-space: pre-wrap;
    max-height: 200px;
    overflow: auto;
  }
  .sub {
    margin: 6px 0 2px;
    font-weight: bold;
  }
  .notice {
    color: var(--text-secondary, #888);
  }
</style>
