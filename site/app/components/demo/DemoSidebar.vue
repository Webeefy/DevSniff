<template>
  <div class="tabs" aria-hidden="true">
    <span><b>F</b>Forma</span>
    <span><b>O</b>Objects</span>
    <span><b>J</b>Journal</span>
    <span><b>▟</b>Metric</span>
  </div>
</template>
<style scoped lang="scss">
.tabs {
  user-select: none;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 550;
}
.tabs span {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 11px 12px;
  margin-bottom: 4px;
  border-radius: 10px;
}
.tabs span:first-child {
  background: light-dark(#fffffff0, #47504e);
  box-shadow: 0 1px 3px #0001;
}
.tabs b {
  display: grid;
  place-items: center;
  background: #262421;
  color: white;
  border-radius: 5px;
  width: 20px;
  height: 20px;
  font:
    bold 15px Arial,
    sans-serif;
}
.tabs span:nth-child(2) b {
  background: #af502e;
  border-radius: 50%;
}
.tabs span:nth-child(3) b {
  background: #e9dfc8;
  color: #383a2d;
  font:
    bold 18px Georgia,
    serif;
}
.tabs span:nth-child(4) b {
  background: #465dd1;
}
@media (max-width: 850px) {
  .tabs {
    padding-inline: 6px;
  }
  .tabs span {
    padding-inline: 6px;
    gap: 5px;
  }
}
@media (max-width: 700px) {
  .tabs {
    display: flex;
    order: -1;
    justify-content: space-between;
    font-size: 12px;
    padding: 0;
  }
  .tabs span {
    padding: 7px 5px;
  }
  .tabs b,
  .tabs span:nth-child(3) b {
    width: 15px;
    height: 15px;
    font-size: 11px;
  }
}
@media (max-width: 392px) {
  .tabs b,
  .tabs span:nth-child(3) b {
    display: none;
  }
}
</style>
