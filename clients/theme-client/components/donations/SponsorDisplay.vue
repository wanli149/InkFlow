<template>
  <div class="sponsor-display" :class="`layout-${layout}`">
    <div class="sponsor-header">
      <h3 class="sponsor-title">感谢赞助商</h3>
      <NuxtLink v-if="showBecomeLink" to="/sponsor" class="become-sponsor-link">
        成为赞助商
      </NuxtLink>
    </div>

    <div v-if="goldSponsors.length > 0" class="sponsor-tier gold">
      <div class="tier-label">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clip-rule="evenodd" />
        </svg>
        金牌赞助商
      </div>
      <div class="sponsors-grid">
        <a
          v-for="sponsor in goldSponsors"
          :key="sponsor.id"
          :href="sponsor.website"
          target="_blank"
          rel="noopener noreferrer"
          class="sponsor-item"
        >
          <img v-if="sponsor.logo" :src="sponsor.logo" :alt="sponsor.name" class="sponsor-logo" />
          <span v-else class="sponsor-name">{{ sponsor.name }}</span>
        </a>
      </div>
    </div>

    <div v-if="silverSponsors.length > 0" class="sponsor-tier silver">
      <div class="tier-label">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clip-rule="evenodd" />
        </svg>
        银牌赞助商
      </div>
      <div class="sponsors-grid">
        <a
          v-for="sponsor in silverSponsors"
          :key="sponsor.id"
          :href="sponsor.website"
          target="_blank"
          rel="noopener noreferrer"
          class="sponsor-item"
        >
          <img v-if="sponsor.logo" :src="sponsor.logo" :alt="sponsor.name" class="sponsor-logo" />
          <span v-else class="sponsor-name">{{ sponsor.name }}</span>
        </a>
      </div>
    </div>

    <div v-if="bronzeSponsors.length > 0" class="sponsor-tier bronze">
      <div class="tier-label">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path fill-rule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clip-rule="evenodd" />
        </svg>
        铜牌赞助商
      </div>
      <div class="sponsors-grid">
        <a
          v-for="sponsor in bronzeSponsors"
          :key="sponsor.id"
          :href="sponsor.website"
          target="_blank"
          rel="noopener noreferrer"
          class="sponsor-item"
        >
          <img v-if="sponsor.logo" :src="sponsor.logo" :alt="sponsor.name" class="sponsor-logo" />
          <span v-else class="sponsor-name">{{ sponsor.name }}</span>
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Sponsor {
  id: string
  name: string
  logo?: string
  website: string
  tier: 'gold' | 'silver' | 'bronze'
}

interface Props {
  sponsors: Sponsor[]
  layout?: 'grid' | 'list'
  showBecomeLink?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  layout: 'grid',
  showBecomeLink: true
})

const goldSponsors = computed(() => props.sponsors.filter(s => s.tier === 'gold'))
const silverSponsors = computed(() => props.sponsors.filter(s => s.tier === 'silver'))
const bronzeSponsors = computed(() => props.sponsors.filter(s => s.tier === 'bronze'))
</script>

<style scoped>
.sponsor-display {
  background: white;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.sponsor-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
}

.sponsor-title {
  font-size: 1.125rem;
  font-weight: 600;
  color: #111827;
  margin: 0;
}

.become-sponsor-link {
  font-size: 0.875rem;
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
}

.become-sponsor-link:hover {
  text-decoration: underline;
}

.sponsor-tier {
  margin-bottom: 1.5rem;
}

.sponsor-tier:last-child {
  margin-bottom: 0;
}

.tier-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  font-weight: 600;
  margin-bottom: 0.75rem;
}

.tier-label svg {
  width: 1.25rem;
  height: 1.25rem;
}

.sponsor-tier.gold .tier-label {
  color: #f59e0b;
}

.sponsor-tier.silver .tier-label {
  color: #9ca3af;
}

.sponsor-tier.bronze .tier-label {
  color: #d97706;
}

.sponsors-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 1rem;
}

.layout-list .sponsors-grid {
  grid-template-columns: 1fr;
}

.sponsor-item {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 0.75rem;
  text-decoration: none;
  transition: all 0.3s ease;
}

.sponsor-item:hover {
  border-color: #667eea;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.1);
}

.sponsor-logo {
  max-width: 100%;
  max-height: 60px;
  object-fit: contain;
}

.sponsor-name {
  font-weight: 600;
  color: #374151;
  text-align: center;
}
</style>
