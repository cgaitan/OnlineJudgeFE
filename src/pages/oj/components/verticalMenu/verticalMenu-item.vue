<template>
  <li @click.stop="handleClick" :class="{disabled: disabled, active: active}">
    <slot></slot>
  </li>
</template>

<script>
  import Emitter from '../mixins/emitter'

  export default {
    name: 'VerticalMenu-item',
    mixins: [Emitter],
    props: {
      route: {
        type: [String, Object]
      },
      disabled: {
        type: Boolean,
        default: false
      },
      // The section being shown (highlighted until another one is opened)
      active: {
        type: Boolean,
        default: false
      }
    },
    methods: {
      handleClick () {
        if (this.route) {
          this.dispatch('VerticalMenu', 'on-click', this.route)
        }
      }
    }
  }
</script>

<style scoped lang="less">
  .disabled {
    /*background-color: #ccc;*/
    opacity: 1;
    /*cursor: not-allowed;*/
    pointer-events: none;
    color: var(--text-disabled);
    &:hover {
      border-left: none;
      color: var(--text-disabled);
      background: var(--bg-secondary);
    }
  }

  .active {
    background: var(--bg-tertiary);
    border-left: 2px solid var(--blue-primary);
    color: var(--blue-primary);
    font-weight: bold;
  }

  li {
    border-bottom: 1px dashed var(--border-color);
    color: var(--text-primary);
    display: block;
    text-align: left;
    padding: 15px 20px;
    &:hover {
      background: var(--bg-tertiary);
      border-left: 2px solid var(--blue-hover);
      color: var(--blue-primary);
    }
    & > .ivu-icon {
      font-size: 16px;
      margin-right: 8px;
    }
    &:last-child {
      border-bottom: none;
    }
  }
</style>
