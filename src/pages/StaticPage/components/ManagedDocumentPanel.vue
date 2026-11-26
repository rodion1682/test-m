<script setup>
defineProps({
  html: { type: String, required: true },
  outline: { type: Array, required: true },
})
</script>

<template>
  <div class="document-grid" :class="{ 'has-outline': outline.length }">
    <nav
      v-if="outline.length"
      class="document-outline"
      :aria-label="$t('static_page_contents')"
    >
      <p aria-hidden="true">{{ $t('static_page_contents') }}</p>
      <ol>
        <li v-for="section in outline" :key="section.id">
          <a :href="'#' + encodeURIComponent(section.id)">{{
            section.title
          }}</a>
        </li>
      </ol>
    </nav>
    <article class="managed-article" v-html="html" />
  </div>
</template>

<style scoped>
.document-grid {
  display: grid;
  align-items: start;
  gap: 20px;
}

.document-outline,
.managed-article {
  min-width: 0;
  padding: 20px;
  border: 1px solid rgb(255 255 255 / 7%);
  border-radius: 22px;
  background: var(--bh-panel);
  color: var(--bh-link);
}

.document-outline p {
  margin-bottom: 8px;
  padding-inline: 8px;
  color: var(--bh-subtle);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.document-outline ol {
  display: grid;
  gap: 4px;
}

.document-outline a {
  display: flex;
  min-height: 42px;
  padding: 8px;
  align-items: center;
  border-radius: 10px;
  font-size: 14px;
}

.document-outline a:hover {
  background: rgb(255 255 255 / 6%);
  color: var(--bh-text);
}

.managed-article {
  border-radius: 26px;
  color: var(--bh-muted);
  font-size: 16px;
  line-height: 1.75;
}

.managed-article > :deep(p:first-child) {
  color: var(--bh-link);
}

.managed-article :deep(:is(h1, h2, h3, h4, h5, h6)) {
  margin-block: 24px 10px;
  color: var(--bh-text);
  font-size: 22px;
  font-weight: 600;
  line-height: 1.55;
}

.managed-article :deep(:is(h3, h4, h5, h6)) {
  font-size: 18px;
}

.managed-article :deep([id]),
.managed-article :deep(a[name]) {
  scroll-margin-top: 110px;
}

.managed-article
  :deep(
    :is(p, ul, ol, blockquote, pre, table)
      + :is(p, ul, ol, blockquote, pre, table)
  ) {
  margin-top: 12px;
}

.managed-article :deep(ul) {
  list-style: disc;
  padding-inline-start: 24px;
}
.managed-article :deep(ol) {
  list-style: decimal;
  padding-inline-start: 24px;
}
.managed-article :deep(a[href]) {
  color: var(--bh-accent);
  text-decoration: underline;
}
.managed-article :deep(pre) {
  overflow: auto;
}
.managed-article :deep(img) {
  max-width: 100%;
  height: auto;
}
.managed-article :deep(table) {
  display: block;
  max-width: 100%;
  overflow: auto;
}
.managed-article :deep(blockquote) {
  padding-inline-start: 12px;
  border-inline-start: 2px solid var(--bh-accent);
}

.managed-article :deep(> :first-child) {
  margin-top: 0;
}

@media (min-width: 960px) {
  .document-grid.has-outline {
    grid-template-columns: minmax(0, 342fr) minmax(0, 954fr);
    gap: 32px;
  }

  .document-outline {
    position: sticky;
    top: 110px;
    max-height: calc(100dvh - 130px);
    overflow: auto;
  }

  .document-outline a {
    min-height: 38px;
  }

  .managed-article {
    padding: 34px 40px;
  }

  .managed-article > :deep(p:first-child) {
    font-size: 17px;
  }
}
</style>
