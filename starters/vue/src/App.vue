<script setup>
import { ref } from "vue";

const count = ref(0);
</script>

<template>
  <main class="container">
    <h1>Vue 3 Starter</h1>
    <p>Edit <code>src/App.vue</code> to see live updates.</p>
    <button @click="count++">Count is: {{ count }}</button>
  </main>
</template>

<style scoped>
.container {
  min-height: 100vh;
  display: grid;
  place-content: center;
  text-align: center;
  font-family: system-ui, sans-serif;
}

button {
  margin: 1rem auto 0;
  padding: 0.6rem 1.2rem;
  border-radius: 0.5rem;
  border: none;
  background: #42b883;
  color: #09090b;
  font-weight: 600;
  cursor: pointer;
}
</style>
