<template>
  <div class="forma" aria-hidden="true">
    <div><strong>Forma®</strong><span>Work &nbsp; Studio &nbsp; Contact</span></div>
    <img draggable="false" src="./forma.webp" width="960" height="960" alt="" />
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
    --photo-height: clamp(220px, 50svh - 130px, 330px);
    height: var(--photo-height);
    object-fit: cover;

    // Keep the top of the shade in view as the frame gets shorter.
    object-position: 50% min(0px, 50% + (330px - var(--photo-height)) / 2);
    margin: 18px 0 13px;
  }
}
@media (max-width: 980px) {
  .forma {
    min-width: 0;
    padding-left: 20px;
  }
  .forma div:first-child span {
    display: none;
  }
}
@media (max-width: 700px) {
  .forma {
    width: 100%;
    height: 100%;
    padding: 12px 16px 16px;
    display: grid;
    grid-template-columns: auto 1fr;
    grid-template-rows: auto minmax(0, 1fr);
    row-gap: 12px;
  }
  .forma strong {
    font-size: 30px;
  }
  .forma div:last-child {
    grid-area: 1 / 2;
    justify-content: flex-end;
    font-size: 12px;
    span:first-child {
      display: none;
    }
  }
  .forma img {
    grid-column: 1 / -1;

    // Crop the empty space above the shade on narrow screens.
    --crop: clamp(0px, 480px - 100vw, 36px);
    height: calc(100% + var(--crop));
    margin: calc(-1 * var(--crop)) 0 0;
    clip-path: inset(var(--crop) 0 0);
    object-position: 50% 24%;
  }
}
</style>
