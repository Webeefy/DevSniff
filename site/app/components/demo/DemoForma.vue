<template>
  <div class="forma" aria-hidden="true">
    <div><strong>Forma®</strong><span>Work &nbsp; Studio &nbsp; Contact</span></div>
    <img draggable="false" src="/forma.webp" width="960" height="960" alt="" />
    <div><span>01 / 04</span><span>Alba — Table lamp</span></div>
  </div>
</template>
<style scoped lang="scss">
.forma {
  user-select: none;
  width: calc(100% - 366px);
  min-width: 276px;
  padding: 20px 0 20px 28px;
  color: #282622;
  font:
    500 13px/1.2 Arial,
    sans-serif;
  div {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  strong {
    font-size: 36px;
    letter-spacing: -0.08em;
  }
  img {
    display: block;
    width: 100%;
    height: 330px;
    object-fit: cover;
    margin: 18px 0 13px;
  }
}
@media (min-width: 701px) {
  .centered {
    translate: calc(50cqw - 50% - 14px);
  }
}
@media (prefers-reduced-motion: no-preference) {
  .forma {
    transition: translate 220ms ease-out;
  }
}
@media (max-width: 980px) {
  .forma div:first-child span {
    display: none;
  }
}
@media (max-width: 700px) {
  .forma {
    width: 100%;
    padding: 12px 18px;
  }
  .forma img {
    height: 165px;
    object-position: 50% 24%;
    @media (prefers-reduced-motion: no-preference) {
      transition: height 220ms ease-out;
    }
  }
  .centered img {
    height: 400px;
  }
}
</style>
