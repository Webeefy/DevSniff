<template>
  <header class="wrap">
    <AppBrand />
    <ThemeToggle />
  </header>
</template>
<style scoped lang="scss">
header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: 28px;
}
@media (max-width: 760px) {
  header {
    padding-block: 18px;
  }
}
@media (min-width: 761px) and (max-height: 840px) {
  header {
    padding-block: 20px;
  }
}
</style>
