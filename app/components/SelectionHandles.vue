<template>
  <i v-for="pos in ['-left-1 -top-1', '-right-1 -top-1', '-left-1 -bottom-1', '-right-1 -bottom-1']" :key="pos" class="absolute z-10 size-2 border border-accent bg-panel" :class="pos" aria-hidden="true" />
</template>
