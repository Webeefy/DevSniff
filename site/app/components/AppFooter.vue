<template>
  <footer class="wrap">
    <AppBrand small /><a class="nav-link" href="/privacy/">Privacy policy</a>
  </footer>
</template>
<style scoped lang="scss">
footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-block: 28px;
  font: 600 14px var(--mono);
}
@media (max-width: 760px) {
  footer {
    font-size: 13px;
  }
}
</style>
