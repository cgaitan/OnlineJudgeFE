<template>
  <button class="theme-toggle" type="button" :title="isDarkTheme ? 'Light mode' : 'Dark mode'" @click="toggleTheme">
    <i :class="isDarkTheme ? 'fa fa-moon-o' : 'fa fa-sun-o'"></i>
  </button>
</template>

<script>
  // Shared by the oj and admin apps (alias `~` = src/components).
  import { mapGetters, mapActions } from 'vuex'
  // Font Awesome 4 is bundled here so the icon renders in both apps.
  import 'font-awesome/css/font-awesome.css'

  export default {
    name: 'ThemeToggle',
    computed: {
      ...mapGetters(['isDarkTheme'])
    },
    methods: {
      ...mapActions(['toggleTheme'])
    }
  }
</script>

<style lang="less">
  // Floating button: both apps have fixed top bars that would cover an
  // element placed in the normal flow.
  .theme-toggle {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 1000;
    width: 40px;
    height: 40px;
    padding: 0;
    border-radius: 50%;
    border: 1px solid var(--border-color);
    background-color: var(--bg-secondary);
    box-shadow: 0 1px 6px var(--shadow-dark);
    cursor: pointer;
    outline: none;
    font-size: 20px;
    line-height: 38px;
    text-align: center;
    transition: transform 0.2s ease;

    &:hover {
      transform: scale(1.1);
    }

    .fa-sun-o {
      color: #fbb034;
    }

    .fa-moon-o {
      color: #c5c5c5;
    }
  }
</style>
