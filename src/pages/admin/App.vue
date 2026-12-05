<template>
  <div id="app">
    <router-view></router-view>
    <ThemeToggle />
  </div>
</template>

<script>
  import ThemeToggle from '~/ThemeToggle.vue'

  export default {
    name: 'app',
    components: {
      ThemeToggle
    }
  }
</script>

<style lang="less">
  body {
    margin: 0;
    padding: 0;
    font-family: "Helvetica Neue",Helvetica,"PingFang SC","Hiragino Sans GB","Microsoft YaHei","微软雅黑",Arial,sans-serif;
    font-size: 14px;
    -webkit-font-smoothing: antialiased;
  }

  // The page scrolls inside views/Home.vue (.container, height 100%). Nothing
  // else may be rendered next to <router-view> here, or #app overflows and the
  // browser adds a second scrollbar.
  #app {
    position: absolute;
    top: 0;
    bottom: 0;
    width: 100%;
  }
</style>
